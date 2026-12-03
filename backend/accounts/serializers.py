from rest_framework import serializers
from .models import User, OTPVerification

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'role', 'phone', 'gender',
            'education_level', 'college', 'student_id_code',
            'preferred_language', 'streak_days', 'batch_rank',
            'avatar_url', 'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'streak_days', 'batch_rank']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    college = serializers.CharField(required=False, allow_blank=True, default='')
    gender = serializers.CharField(required=False, allow_blank=True, default='')
    education_level = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = User
        fields = [
            'full_name', 'email', 'password', 'phone', 'gender',
            'education_level', 'college', 'student_id_code', 'preferred_language'
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')
        # Public registration always creates a STUDENT account
        user = User.objects.create_user(password=password, role='STUDENT', **validated_data)
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class OTPRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

class OTPVerifySerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp_code = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=6, required=False)
