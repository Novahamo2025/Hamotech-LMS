from rest_framework import status, views
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.utils import timezone
import datetime
import random
from .models import User, OTPVerification
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    OTPRequestSerializer, OTPVerifySerializer
)

class RegisterView(views.APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Log in the user in the session
            login(request, user)
            return Response({
                "message": "Registration successful",
                "user": UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(views.APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        user = authenticate(request, email=email, password=password)
        if user is not None:
            if not user.is_active:
                return Response({"detail": "User account is disabled."}, status=status.HTTP_403_FORBIDDEN)
            login(request, user)
            return Response({
                "message": "Login successful",
                "user": UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        return Response({"detail": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)

class LogoutView(views.APIView):
    def post(self, request):
        logout(request)
        return Response({"message": "Successfully logged out."})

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

class CurrentUserView(views.APIView):
    def get(self, request):
        # If user is authenticated, return user, otherwise return default student for demo or 401
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        
        # Check if student header or fallback exists
        email = request.query_params.get('email')
        if email:
            user = User.objects.filter(email=email).first()
            if user:
                return Response(UserSerializer(user).data)

        # Fallback to demo student Ravi Kumar if unauthenticated
        demo_student = User.objects.filter(role='STUDENT').first()
        if demo_student:
            return Response(UserSerializer(demo_student).data)

        return Response({"detail": "Not authenticated"}, status=status.HTTP_401_UNAUTHORIZED)

    def put(self, request):
        user = request.user if request.user.is_authenticated else User.objects.filter(role='STUDENT').first()
        if not user:
            return Response({"detail": "Not authenticated"}, status=status.HTTP_401_UNAUTHORIZED)
        
        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
