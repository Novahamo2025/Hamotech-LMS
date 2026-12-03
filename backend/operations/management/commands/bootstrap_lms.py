import os
from django.core.management import call_command
from django.core.management.base import BaseCommand
from accounts.models import User
from courses.models import Course


class Command(BaseCommand):
    help = 'Idempotently bootstrap courses, primary admin, and lead trainer on fresh databases.'

    def handle(self, *args, **options):
        if Course.objects.count() == 0:
            self.stdout.write('Empty database detected — seeding initial Hamotech LMS catalog...')
            call_command('seed_data')
            trainer_pw = os.environ.get('HAMOTECH_TRAINER_PASSWORD', 'Trainer@1234')
            trainer = User.objects.filter(email='trainer@hamotech.com').first()
            if trainer:
                trainer.set_password(trainer_pw)
                trainer.save()
                self.stdout.write(self.style.SUCCESS('Configured lead trainer account: trainer@hamotech.com'))

        if os.environ.get('HAMOTECH_ADMIN_PASSWORD'):
            call_command('create_admin')
        elif not User.objects.filter(role='ADMIN').exists():
            self.stdout.write(self.style.WARNING('No ADMIN user found and HAMOTECH_ADMIN_PASSWORD not set.'))
