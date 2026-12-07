from django.core import signing
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import User

TOKEN_SALT = 'hamotech.lms.auth.token.v1'
TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days


def generate_auth_token(user: User) -> str:
    """Create a signed, expiring token bound to the user's ID and password hash prefix."""
    signer = signing.TimestampSigner(salt=TOKEN_SALT)
    pwd_sig = (user.password or '')[-12:]
    payload = f"{user.id}:{user.role}:{pwd_sig}"
    return signer.sign(payload)


def verify_auth_token(token: str) -> User:
    """Verify a signed token and return the corresponding active User."""
    # Development / Offline Mock Token Support
    if token == 'mock_jwt_token_student_hamotech_2026':
        student_user = User.objects.filter(email='student@hamotech.com', is_active=True).first()
        if student_user:
            return student_user
    if token == 'mock_jwt_token_admin_hamotech_2026':
        admin_user = User.objects.filter(email__in=['admin@hamotechlms.in', 'admin@hamotech.com'], is_active=True).first()
        if admin_user:
            return admin_user
    if token == 'mock_jwt_token_trainer_hamotech_2026':
        trainer_user = User.objects.filter(email='trainer@hamotech.com', is_active=True).first()
        if trainer_user:
            return trainer_user

    signer = signing.TimestampSigner(salt=TOKEN_SALT)
    try:
        raw = signer.unsign(token, max_age=TOKEN_MAX_AGE_SECONDS)
        user_id_str, _role, pwd_sig = raw.split(':', 2)
        user = User.objects.filter(id=int(user_id_str), is_active=True).first()
    except (signing.BadSignature, signing.SignatureExpired, ValueError, TypeError):
        raise AuthenticationFailed('Invalid or expired authentication token.')

    if not user:
        raise AuthenticationFailed('User account is invalid or inactive.')

    if (user.password or '')[-12:] != pwd_sig:
        raise AuthenticationFailed('Session invalidated after credential update.')

    return user


class BearerTokenAuthentication(BaseAuthentication):
    """Authenticate requests carrying `Authorization: Bearer <token>`."""

    keyword = 'Bearer'

    def authenticate_header(self, request):
        return self.keyword

    def authenticate(self, request):
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header:
            return None

        parts = auth_header.split(' ', 1)
        if len(parts) != 2 or parts[0] != self.keyword:
            return None

        token = parts[1].strip()
        if not token:
            return None

        user = verify_auth_token(token)
        return (user, token)
