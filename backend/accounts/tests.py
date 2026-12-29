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

    def test_change_password_requires_auth_and_valid_current_password(self):
        # Unauthenticated request must fail with 401
        unauth = self.client.post('/api/v1/auth/change-password/', {
            'email': 'student@hamotechlms.in',
            'new_password': 'HackedPassword@123',
        }, format='json')
        self.assertEqual(unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated student providing wrong current password -> 400
        self.client.force_authenticate(user=self.student)
        wrong_cur = self.client.post('/api/v1/auth/change-password/', {
            'current_password': 'WrongPassword',
            'new_password': 'NewStudentPassword@123',
        }, format='json')
        self.assertEqual(wrong_cur.status_code, status.HTTP_400_BAD_REQUEST)

        # Authenticated student with valid current password -> 200 and login works
        ok_res = self.client.post('/api/v1/auth/change-password/', {
            'current_password': 'StudentPassword@123',
            'new_password': 'NewStudentPassword@123',
        }, format='json')
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)

        self.client.force_authenticate(user=None)
        login_res = self.client.post('/api/v1/auth/login/', {
            'email': 'student@hamotechlms.in',
            'password': 'NewStudentPassword@123',
        }, format='json')
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)

    def test_forgot_password_and_reset_password_endpoint(self):
        forgot_res = self.client.post('/api/v1/auth/forgot-password/', {
            'email': 'student@hamotechlms.in',
        }, format='json')
        self.assertEqual(forgot_res.status_code, status.HTTP_200_OK)
        otp_code = forgot_res.json()['demo_otp']

        # Invalid token fails with 400
        bad_res = self.client.post('/api/v1/auth/reset-password/', {
            'token': '000000',
            'newPassword': 'ResetPassword@2026',
        }, format='json')
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid token resets password and allows login
        ok_res = self.client.post('/api/v1/auth/reset-password/', {
            'token': otp_code,
            'newPassword': 'ResetPassword@2026',
        }, format='json')
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)

        login_res = self.client.post('/api/v1/auth/login/', {
            'email': 'student@hamotechlms.in',
            'password': 'ResetPassword@2026',
        }, format='json')
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)

    def test_logout_allowed_only_between_4pm_and_10pm_ist(self):
        import datetime
        from zoneinfo import ZoneInfo
        from accounts.views import is_within_logout_window

        ist = ZoneInfo('Asia/Kolkata')
        self.assertFalse(is_within_logout_window(datetime.datetime(2026, 12, 29, 15, 59, tzinfo=ist)))
        self.assertTrue(is_within_logout_window(datetime.datetime(2026, 12, 29, 16, 0, tzinfo=ist)))
        self.assertTrue(is_within_logout_window(datetime.datetime(2026, 12, 29, 21, 50, tzinfo=ist)))
        self.assertTrue(is_within_logout_window(datetime.datetime(2026, 12, 29, 22, 0, tzinfo=ist)))
        self.assertFalse(is_within_logout_window(datetime.datetime(2026, 12, 29, 22, 1, tzinfo=ist)))

        with patch('accounts.views.is_within_logout_window', return_value=False):
            denied = self.client.post('/api/v1/auth/logout/')
            self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)
            self.assertFalse(denied.json()['allowed'])

        with patch('accounts.views.is_within_logout_window', return_value=True):
            allowed = self.client.post('/api/v1/auth/logout/')
            self.assertEqual(allowed.status_code, status.HTTP_200_OK)
            self.assertTrue(allowed.json()['allowed'])
