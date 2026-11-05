from django.urls import path
from .views import (
    RegisterView, LoginView, LogoutView,
    ForgotPasswordView, VerifyOTPView, CurrentUserView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
]
