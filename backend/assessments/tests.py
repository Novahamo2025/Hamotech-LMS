from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from courses.models import Course, Module, Topic

User = get_user_model()


class ModuleQuizWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.trainer = User.objects.create_user(
            email="trainer_quiz@hamotech.com",
            password="Password@123",
            full_name="Trainer Quiz",
            role="TRAINER",
        )
        self.student = User.objects.create_user(
            email="student_quiz@hamotech.com",
            password="Password@123",
            full_name="Student Quiz",
            role="STUDENT",
        )
        self.course = Course.objects.create(
            title="Python Test Track",
            slug="python-test-track",
            description="Test",
            assigned_instructor=self.trainer,
        )
        self.module = Module.objects.create(
            course=self.course,
            sequence_number=1,
            name="Module 1 · Basics",
            pass_mark=70,
        )
        self.topic = Topic.objects.create(
            module=self.module,
            order_number=1,
            name="Creating and Assigning Variables",
            content_status="published",
        )

    def test_trainer_uploads_quiz_and_student_submits(self):
        self.client.force_authenticate(user=self.trainer)
        payload = {
            "title": "Module 1 Variables Quiz",
            "questions": [
                {
                    "question_text": "Which assigns 10 to x?",
                    "code_snippet": "",
                    "options": ["x = 10", "10 = x", "let x = 10", "var x 10"],
                    "correct_index": 0,
                    "explanation": "Use x = 10 in Python.",
                },
                {
                    "question_text": "What is printed?",
                    "code_snippet": "a = 2\nb = 3\nprint(a + b)",
                    "options": ["23", "5", "Error", "None"],
                    "correct_index": 1,
                    "explanation": "2 + 3 equals 5.",
                },
            ],
        }
        res_up = self.client.post(
            f"/api/v1/operations/instructor/modules/{self.module.id}/quiz/",
            data=payload,
            format="json",
        )
        self.assertEqual(res_up.status_code, 200)
        self.assertEqual(res_up.json()["total_questions"], 2)

        # Student fetches module quiz (correct_index must not be exposed before submit)
        self.client.force_authenticate(user=self.student)
        res_get = self.client.get(f"/api/assessments/modules/{self.module.id}/quiz/")
        self.assertEqual(res_get.status_code, 200)
        q_list = res_get.json()["questions"]
        self.assertEqual(len(q_list), 2)
        self.assertNotIn("correct_index", q_list[0])

        # Student submits answers (including 0-indexed option 0!)
        answers = {str(q_list[0]["id"]): 0, str(q_list[1]["id"]): 1}
        res_sub = self.client.post(
            f"/api/assessments/modules/{self.module.id}/quiz/submit/",
            data={"answers": answers},
            format="json",
        )
        self.assertEqual(res_sub.status_code, 200)
        sub_data = res_sub.json()
        self.assertEqual(sub_data["score"], 100)
        self.assertEqual(sub_data["correct_count"], 2)
        self.assertTrue(sub_data["is_passed"])
        self.assertEqual(len(sub_data["review"]), 2)

