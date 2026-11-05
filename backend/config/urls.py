"""
URL configuration for Hamotech LMS backend.
Supports both /api/ and /api/v1/ routes for frontend compatibility.
"""
from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from .views import api_root_view

urlpatterns = [
    path('', api_root_view, name='api-root'),
    path('favicon.ico', lambda r: HttpResponse(status=204)),
    path('admin/', admin.site.urls),

    # Standard /api/ endpoints
    path('api/auth/', include('accounts.urls')),
    path('api/courses/', include('courses.urls')),
    path('api/learning/', include('learning.urls')),
    path('api/assessments/', include('assessments.urls')),
    path('api/projects/', include('projects.urls')),
    path('api/support/', include('support.urls')),
    path('api/operations/', include('operations.urls')),

    # /api/v1/ compatibility endpoints for React frontend services
    path('api/v1/auth/', include('accounts.urls')),
    path('api/v1/courses/', include('courses.urls')),
    path('api/v1/learning/', include('learning.urls')),
    path('api/v1/assessments/', include('assessments.urls')),
    path('api/v1/projects/', include('projects.urls')),
    path('api/v1/support/', include('support.urls')),
    path('api/v1/operations/', include('operations.urls')),
]
