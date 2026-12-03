from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch
from .models import User


class AuthSecurityTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.student = User.objects.create_user(
            email='student@hamotechlms.in',
            full_name='Test Student',
            password='StudentPassword@123',
            role='STUDENT',
        )
        self.trainer = User.objects.create_user(
            email='trainer@hamotechlms.in',
            full_name='Test Trainer',
            password='TrainerPassword@123',
            role='TRAINER',
        )

    def test_register_forces_student_role_even_if_admin_sent(self):
        res = self.client.post('/api/v1/auth/register/', {
            'full_name': 'Malicious User',
            'email': 'attacker@example.com',
            'password': 'Password@123',
            'role': 'ADMIN',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertEqual(data['user']['role'], 'STUDENT')
        self.assertIn('token', data)

    def test_unified_login_and_bearer_token_me(self):
        login_res = self.client.post('/api/v1/auth/login/', {
            'email': 'trainer@hamotechlms.in',
            'password': 'TrainerPassword@123',
        }, format='json')
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.json()['token']
        self.assertEqual(login_res.json()['user']['role'], 'TRAINER')

        # Verify Bearer token on /me/
        anon_client = APIClient()
        self.assertEqual(anon_client.get('/api/v1/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)

        anon_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me_res = anon_client.get('/api/v1/auth/me/')
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.json()['email'], 'trainer@hamotechlms.in')

    def test_configured_admin_login_creates_and_authenticates_admin(self):
        with patch('accounts.admin_config.get_admin_env_config', return_value=('admin@hamotechlms.in', 'Hamotech Admin', 'SecureTestPass@2026')):
            res = self.client.post('/api/v1/auth/login/', {
                'email': 'admin@hamotechlms.in',
                'password': 'SecureTestPass@2026',
            }, format='json')
            self.assertEqual(res.status_code, status.HTTP_200_OK)
            data = res.json()
            self.assertEqual(data['user']['email'], 'admin@hamotechlms.in')
            self.assertEqual(data['user']['role'], 'ADMIN')
            self.assertIn('token', data)

            # Wrong password must fail
            bad_res = self.client.post('/api/v1/auth/login/', {
                'email': 'admin@hamotechlms.in',
                'password': 'WrongPassword',
            }, format='json')
            self.assertEqual(bad_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_works_even_with_csrf_checks_and_session_cookie(self):
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.cookies['sessionid'] = 'stale-session-cookie-value'
        res = csrf_client.post('/api/v1/auth/login/', {
            'email': 'trainer@hamotechlms.in',
            'password': 'TrainerPassword@123',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('token', res.json())

    def test_register_saves_gender_and_education_and_visible_to_admin(self):
        admin_user = User.objects.create_user(
            email='admin_check@hamotechlms.in',
            full_name='Portal Admin',
            password='AdminPassword@123',
            role='ADMIN',
        )
        reg_res = self.client.post('/api/v1/auth/register/', {
            'full_name': 'Anjali Reddy',
            'email': 'anjali.new@example.com',
            'phone': '+91 9876501234',
            'gender': 'Female',
            'education_level': 'B.Tech / B.E.',
            'password': 'Password@123',
        }, format='json')
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        reg_data = reg_res.json()['user']
        self.assertEqual(reg_data['gender'], 'Female')
        self.assertEqual(reg_data['education_level'], 'B.Tech / B.E.')

        admin_client = APIClient()
        admin_client.force_authenticate(user=admin_user)
        students_res = admin_client.get('/api/v1/operations/admin/students/')
        self.assertEqual(students_res.status_code, status.HTTP_200_OK)
        students = students_res.json()['students']
        matched = [s for s in students if s['email'] == 'anjali.new@example.com']
        self.assertEqual(len(matched), 1)
        self.assertEqual(matched[0]['gender'], 'Female')
        self.assertEqual(matched[0]['education_level'], 'B.Tech / B.E.')
        self.assertEqual(matched[0]['progress_percentage'], 0)
