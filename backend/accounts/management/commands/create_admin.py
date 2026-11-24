import getpass
from django.core.management.base import BaseCommand, CommandError
from accounts.models import User
from accounts.admin_config import get_admin_env_config


class Command(BaseCommand):
    help = 'Create or update the primary LMS Admin user securely (defaults to admin@hamotechlms.in).'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, help='Admin email address')
        parser.add_argument('--name', type=str, help='Admin display name')
        parser.add_argument('--password', type=str, help='Admin password (optional; reads HAMOTECH_ADMIN_PASSWORD or prompts securely)')

    def handle(self, *args, **options):
        env_email, env_name, env_password = get_admin_env_config()
        email = (options.get('email') or env_email or 'admin@hamotechlms.in').strip()
        full_name = (options.get('name') or env_name or 'Hamotech Admin').strip()
        password = options.get('password') or env_password

        if not password:
            password = getpass.getpass(f'Enter password for {email}: ')
            confirm = getpass.getpass('Confirm password: ')
            if password != confirm:
                raise CommandError('Passwords do not match.')

        if len(password) < 8:
            raise CommandError('Admin password must be at least 8 characters long.')

        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            user = User.objects.create_superuser(
                email=email,
                full_name=full_name,
                password=password,
            )
            self.stdout.write(self.style.SUCCESS(f'Created LMS Admin account: {user.email}'))
        else:
            user.email = email
            user.full_name = full_name
            user.role = 'ADMIN'
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Updated LMS Admin credentials for: {user.email}'))
