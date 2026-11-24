import hmac
import os
from pathlib import Path
from django.conf import settings


def parse_env_file(env_path: Path) -> dict[str, str]:
    """Read key=value pairs from a .env file without extra dependencies."""
    values: dict[str, str] = {}
    if not env_path.exists():
        return values

    for raw_line in env_path.read_text(encoding='utf-8').splitlines():
        line = raw_line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, val = line.split('=', 1)
        key = key.strip()
        val = val.strip()
        if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
            val = val[1:-1]
        if key:
            values[key] = val
    return values


def load_backend_env() -> None:
    """Populate os.environ defaults from backend/.env if present."""
    env_path = Path(settings.BASE_DIR) / '.env' if hasattr(settings, 'BASE_DIR') else Path(__file__).resolve().parent.parent / '.env'
    for key, val in parse_env_file(env_path).items():
        os.environ.setdefault(key, val)


def get_admin_env_config() -> tuple[str, str, str]:
    """Return configured (email, full_name, password) from env or backend/.env."""
    env_path = Path(settings.BASE_DIR) / '.env'
    file_vals = parse_env_file(env_path)

    email = (file_vals.get('HAMOTECH_ADMIN_EMAIL') or os.environ.get('HAMOTECH_ADMIN_EMAIL') or 'admin@hamotechlms.in').strip()
    full_name = (file_vals.get('HAMOTECH_ADMIN_NAME') or os.environ.get('HAMOTECH_ADMIN_NAME') or 'Hamotech Admin').strip()
    password = file_vals.get('HAMOTECH_ADMIN_PASSWORD') or os.environ.get('HAMOTECH_ADMIN_PASSWORD') or ''
    return email, full_name, password


def authenticate_configured_admin(email: str, password: str):
    """
    If HAMOTECH_ADMIN_PASSWORD is configured in backend/.env and matches the submitted
    credentials for HAMOTECH_ADMIN_EMAIL, ensure the ADMIN user exists in DB with the
    hashed password and return it. Returns None otherwise.
    """
    from .models import User

    admin_email, admin_name, configured_password = get_admin_env_config()
    if not configured_password:
        return None
    if email.strip().lower() != admin_email.lower():
        return None
    if not hmac.compare_digest(password, configured_password):
        return None

    user = User.objects.filter(email__iexact=admin_email).first()
    if user is None:
        user = User.objects.create_superuser(
            email=admin_email,
            full_name=admin_name,
            password=configured_password,
        )
    else:
        changed = False
        if user.email != admin_email:
            user.email = admin_email
            changed = True
        if user.role != 'ADMIN':
            user.role = 'ADMIN'
            changed = True
        if not user.is_staff or not user.is_superuser:
            user.is_staff = True
            user.is_superuser = True
            changed = True
        if not user.check_password(configured_password):
            user.set_password(configured_password)
            changed = True
        if changed:
            user.save()
    return user
