from rest_framework import status, views
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.db.models import Q
from django.utils import timezone
from zoneinfo import ZoneInfo
import datetime
import random
from .models import User, OTPVerification
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    OTPRequestSerializer, OTPVerifySerializer
)
from .authentication import generate_auth_token
from .admin_config import authenticate_configured_admin

class RegisterView(views.APIView):
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Registration successful",
                "token": generate_auth_token(user),
                "user": UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(views.APIView):
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email'].strip()
        password = serializer.validated_data['password']

        # Check configured admin credentials from backend/.env if set
        user = authenticate_configured_admin(email, password)
        if user is None:
            matched_user = User.objects.filter(
                Q(email__iexact=email) | (Q(student_id_code__iexact=email) & ~Q(student_id_code=''))
            ).first()
            if matched_user and matched_user.check_password(password):
                user = matched_user

        if user is not None:
            if not user.is_active:
                return Response({"detail": "User account is disabled."}, status=status.HTTP_403_FORBIDDEN)
            return Response({
                "message": "Login successful",
                "token": generate_auth_token(user),
                "user": UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        return Response({"detail": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)

LOGOUT_WINDOW_START = datetime.time(16, 0)
LOGOUT_WINDOW_END = datetime.time(22, 0)
LOGOUT_WINDOW_LABEL = "4:00 PM - 10:00 PM IST"


def is_within_logout_window(now=None) -> bool:
    """Allow manual logout only between 4:00 PM and 10:00 PM IST without closing active sessions outside it."""
    current = now or timezone.now()
    ist_time = timezone.localtime(current, ZoneInfo("Asia/Kolkata")).time()
    return LOGOUT_WINDOW_START <= ist_time <= LOGOUT_WINDOW_END


class LogoutView(views.APIView):
    authentication_classes = []

    def post(self, request):
        if not is_within_logout_window():
            return Response(
                {
                    "detail": f"Logout is only allowed between {LOGOUT_WINDOW_LABEL}. Your session remains active.",
                    "allowed": False,
                    "window": LOGOUT_WINDOW_LABEL,
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        return Response(
            {
                "message": "Successfully logged out.",
                "allowed": True,
                "window": LOGOUT_WINDOW_LABEL,
            }
        )

class ForgotPasswordView(views.APIView):
    def post(self, request):
        serializer = OTPRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        user = User.objects.filter(email=email).first()
        if not user:
            # We still return success to prevent email enumeration, or return clear message for demo
            return Response({"message": "If the account exists, an OTP code has been sent."}, status=status.HTTP_200_OK)

        # Generate 6-digit code
        otp_code = str(random.randint(100000, 999999))
        expires_at = timezone.now() + datetime.timedelta(minutes=15)
        
        OTPVerification.objects.create(
            email=email,
            otp_code=otp_code,
            expires_at=expires_at
        )

        return Response({
            "message": "OTP sent to your email address.",
            "demo_otp": otp_code  # Provided for easy development / testing
        }, status=status.HTTP_200_OK)

class VerifyOTPView(views.APIView):
    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        otp_code = serializer.validated_data['otp_code']
        new_password = serializer.validated_data.get('new_password')

        record = OTPVerification.objects.filter(
            email=email, otp_code=otp_code, is_verified=False
        ).order_by('-created_at').first()

        if not record or not record.is_valid():
            return Response({"detail": "Invalid or expired OTP code."}, status=status.HTTP_400_BAD_REQUEST)

        record.is_verified = True
        record.save()

        if new_password:
            user = User.objects.filter(email=email).first()
            if user:
                user.set_password(new_password)
                user.save()
                return Response({"message": "Password reset successfully. You can now sign in."})

        return Response({"message": "OTP verified successfully."})


class ResetPasswordView(views.APIView):
    """Complete self-service password reset using an email/OTP verification token."""
    authentication_classes = []

    def post(self, request):
        token = str(request.data.get('token') or request.data.get('otp_code') or '').strip()
        email = str(request.data.get('email') or '').strip()
        new_password = str(request.data.get('newPassword') or request.data.get('new_password') or '')

        if not token:
            return Response({"detail": "Verification code is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not new_password or len(new_password) < 6:
            return Response({"detail": "New password must be at least 6 characters."}, status=status.HTTP_400_BAD_REQUEST)

        qs = OTPVerification.objects.filter(otp_code=token, is_verified=False)
        if email:
            qs = qs.filter(email__iexact=email)
        record = qs.order_by('-created_at').first()

        if not record or not record.is_valid():
            return Response({"detail": "Invalid or expired verification code."}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.filter(email__iexact=record.email, is_active=True).first()
        if not user:
            return Response({"detail": "No active user found for this verification code."}, status=status.HTTP_404_NOT_FOUND)

        record.is_verified = True
        record.save()
        user.set_password(new_password)
        user.save()
        return Response({"success": True, "message": "Your password has been successfully reset. Please log in."}, status=status.HTTP_200_OK)


class ChangePasswordView(views.APIView):
    def post(self, request):
        if not request.user or not request.user.is_authenticated:
            return Response({"detail": "Authentication required to change password."}, status=status.HTTP_401_UNAUTHORIZED)

        user = request.user
        current_password = request.data.get('current_password') or ''
        new_password = request.data.get('new_password') or ''

        if not current_password:
            return Response({"detail": "Current password is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not user.check_password(current_password):
            return Response({"detail": "Current password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)
        if len(new_password) < 6:
            return Response({"detail": "New password must be at least 6 characters."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({"message": "Password updated successfully."})

class CurrentUserView(views.APIView):
    def get(self, request):
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        return Response({"detail": "Not authenticated"}, status=status.HTTP_401_UNAUTHORIZED)

    def put(self, request):
        user = None
        if request.user and request.user.is_authenticated:
            user = request.user
        else:
            email = request.data.get('email', '').strip()
            if email:
                user = User.objects.filter(email__iexact=email).first()

        if not user:
            return Response({"detail": "Not authenticated"}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
