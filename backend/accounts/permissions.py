from rest_framework.permissions import BasePermission


class IsLMSAdmin(BasePermission):
    """Allow access only to authenticated users with ADMIN role or superuser privileges."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and (
                getattr(user, 'role', None) in ('ADMIN', 'LMS_ADMIN')
                or bool(getattr(user, 'is_superuser', False))
            )
        )


class IsTrainerOrAdmin(BasePermission):
    """Allow access to authenticated TRAINER or ADMIN users."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and getattr(user, 'role', None) in ('TRAINER', 'ADMIN')
        )
