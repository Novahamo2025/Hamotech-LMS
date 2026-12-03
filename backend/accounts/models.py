from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone
import datetime

class UserManager(BaseUserManager):
    def create_user(self, email, full_name, password=None, role='STUDENT', **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, full_name=full_name, role=role, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, full_name, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')
        return self.create_user(email, full_name, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = (
        ('STUDENT', 'Student'),
        ('TRAINER', 'Trainer'),
        ('ADMIN', 'Admin'),
    )

    LANGUAGE_CHOICES = (
        ('en', 'English'),
        ('te', 'Andhra Telugu'),
        ('ta', 'Chennai Tamil'),
    )

    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='STUDENT')
    phone = models.CharField(max_length=20, blank=True, default='')
    gender = models.CharField(max_length=20, blank=True, default='')
    education_level = models.CharField(max_length=120, blank=True, default='')
    college = models.CharField(max_length=200, blank=True, default='')
    student_id_code = models.CharField(max_length=50, blank=True, default='')
    specialization = models.CharField(max_length=200, blank=True, default='')
    experience = models.CharField(max_length=100, blank=True, default='')
    preferred_language = models.CharField(max_length=10, choices=LANGUAGE_CHOICES, default='en')
    streak_days = models.PositiveIntegerField(default=1)
    batch_rank = models.PositiveIntegerField(default=7)
    avatar_url = models.CharField(max_length=500, blank=True, default='')
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    def __str__(self):
        return f"{self.full_name} ({self.email}) - {self.role}"

class OTPVerification(models.Model):
    email = models.EmailField(db_index=True)
    otp_code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_verified = models.BooleanField(default=False)

    def is_valid(self):
        return not self.is_verified and timezone.now() <= self.expires_at

    def __str__(self):
        return f"OTP for {self.email}: {self.otp_code} (verified={self.is_verified})"
