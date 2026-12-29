from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from accounts.models import User
from courses.models import Course, Module, Topic
from learning.models import PracticeExercise, GameChallenge, ModuleProgress, TopicProgress
from assessments.models import MockExam, MockAttempt
from projects.models import LiveProject, ProjectSubmission

class HamotechLMSAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        # Seed test student
        self.student = User.objects.create_user(
            email="ravi@email.com",
            full_name="Ravi Kumar",
            password="password123",
            role="STUDENT"
        )
        # Login or authenticate
        self.client.force_authenticate(user=self.student)

        # Create Course
        self.course = Course.objects.create(
            title="Python Programming",
            slug="python-programming",
            description="Master Python step-by-step",
            pass_score_default=70
        )

        from courses.models import CourseEnrollment
        CourseEnrollment.objects.create(student=self.student, course=self.course, status='active')

        # Create Modules
        self.m1 = Module.objects.create(course=self.course, sequence_number=1, name="Basics", pass_mark=70)
        self.m2 = Module.objects.create(course=self.course, sequence_number=2, name="Control flow", pass_mark=70)

        # Create Topics for Module 1
        self.t1 = Topic.objects.create(module=self.m1, order_number=1, name="Variables and data types")
        self.t2 = Topic.objects.create(module=self.m1, order_number=2, name="Input and output")

        # Create Exercise for Topic 1.2
        self.exercise = PracticeExercise.objects.create(
            topic=self.t2,
            sequence_number=2,
            title="Program 2 · Add two marks",
            prompt="Read two marks and print sum",
            sample_input="40\n35",
            sample_output="75",
            hidden_tests=[{"input": "50\n50", "expected": "100"}]
        )

        # Create Mini-game
        self.game = GameChallenge.objects.create(
            topic=self.t2,
            title="Game: Predict output",
            question="What is printed?",
            code_snippet='x = "5"\nprint(x + x)',
            options=["A. 10", "B. 55", "C. Error"],
            correct_answer="B. 55",
            points=100
        )

        # Create Live Project
        self.project = LiveProject.objects.create(
            module=self.m1,
            title="Student Result Report",
            use_case="Marks analyzer",
            rubric={"correct_output": 40, "code_clarity": 30, "handles_bad_input": 30}
        )

        # Create Mock Exam
        self.mock_exam = MockExam.objects.create(
            module=self.m1,
            title="Module 1 mock exam",
            pass_score=70
        )

    def test_course_list_api(self):
        response = self.client.get('/api/courses/')
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.data), 1)

    def test_course_syllabus_landing_api(self):
        response = self.client.get(f'/api/courses/{self.course.id}/syllabus/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('course_objective', response.data)
        self.assertIn('modules', response.data)

    def test_code_sandbox_run_success(self):
        code = "a = int(input())\nb = int(input())\nprint(a + b)"
        response = self.client.post(f'/api/learning/exercises/{self.exercise.id}/run/', {
            'code': code,
            'input': "40\n35"
        })
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['stdout'].strip(), "75")

    def test_code_sandbox_submission_and_tests(self):
        code = "a = int(input())\nb = int(input())\nprint(a + b)"
        response = self.client.post(f'/api/learning/exercises/{self.exercise.id}/submit/', {
            'code': code
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['status'], 'passed')
        self.assertTrue(response.data['passed'])

    def test_mini_game_evaluation(self):
        response = self.client.post(f'/api/learning/games/{self.game.id}/attempt/', {
            'selected_answer': 'B. 55',
            'hints_used': 0
        })
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_correct'])
        self.assertEqual(response.data['score_awarded'], 100)

    def test_locked_module_state_logic(self):
        """Screen S27 test: Module 2 must show locked when Module 1 criteria not met."""
        response = self.client.get(f'/api/learning/modules/{self.m2.id}/locked-state/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_locked'])
        self.assertIn('requirements', response.data)
        self.assertIn('do_this_next', response.data)

    def test_sequential_unlock_triggers_only_on_mastery(self):
        """Module 2 unlocks only when score >= 70, project approved, and topics done."""
        # 1. Complete topics
        TopicProgress.objects.create(student=self.student, topic=self.t1, is_completed=True)
        TopicProgress.objects.create(student=self.student, topic=self.t2, is_completed=True)

        # 2. Approve project
        ProjectSubmission.objects.create(
            student=self.student,
            project=self.project,
            status='approved',
            score=85
        )

        # 3. Submit passing mock exam score (75/100)
        response = self.client.post(f'/api/assessments/mock-exams/{self.mock_exam.id}/submit/', {
            'score': 75
        })
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_passed'])
        self.assertTrue(response.data['next_module_unlocked'])

        # Check Module 2 is now unlocked!
        m2_prog = ModuleProgress.objects.filter(student=self.student, module=self.m2).first()
        self.assertIsNotNone(m2_prog)
        self.assertTrue(m2_prog.is_unlocked)

    def test_public_website_home_api(self):
        """Screen W1: Home page must return hero, trust metrics, and popular courses."""
        response = self.client.get('/api/operations/public/home/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('hero', response.data)
        self.assertIn('trust_stats', response.data)
        self.assertIn('popular_courses', response.data)

    def test_public_course_detail_api(self):
        """Screen W2: Course detail must return tools, fees, and syllabus modules summary."""
        response = self.client.get(f'/api/courses/{self.course.slug}/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['title'], self.course.title)
        self.assertIn('syllabus_summary', response.data)
        self.assertIn('tools_learned', response.data)

    def test_public_placements_api(self):
        """Screen W3: Placements must return placement rate, highest package, and alumni cards."""
        from operations.models import PlacementRecord
        PlacementRecord.objects.create(
            student_name="Test Student", company="Infosys", lpa_package="6.5 LPA", role="Developer"
        )
        response = self.client.get('/api/operations/public/placements/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('stats', response.data)
        self.assertIn('recently_placed', response.data)
        self.assertGreaterEqual(len(response.data['recently_placed']), 1)

    def test_public_contact_enquiry_api(self):
        """Screen W4: Contact form must save enquiry to DB and return confirmation."""
        payload = {
            'name': 'Pooja Sharma',
            'mobile': '9876543210',
            'course_interested': 'Full Stack Development',
            'message': 'Looking for morning batch'
        }
        response = self.client.post('/api/operations/public/contact/', payload, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertIn('enquiry_id', response.data)
        from operations.models import ContactEnquiry
        self.assertTrue(ContactEnquiry.objects.filter(mobile='9876543210').exists())

    def test_student_topic_tutorial_reader_multilingual_and_exercises(self):
        """Screen S07: Student fetches tutorial with multilingual content and 5 exercises."""
        from courses.models import LocalizedLesson, RealUseCase

        # Instructor creates localized lesson for Telugu
        LocalizedLesson.objects.create(
            topic=self.t1,
            language_code="te",
            title="వేరియబుల్స్ మరియు డేటా రకాలు",
            what_and_why="వేరియబుల్ అంటే మెమొరీలో విలువలను భద్రపరిచే బాక్స్.",
            syntax_sample="student_name = 'Ravi'\nmarks = 95\nprint(student_name)",
            line_by_line_explanation="లైన్ 1 పేరుని స్టోర్ చేస్తుంది\nలైన్ 2 మార్కులను స్టోర్ చేస్తుంది",
            common_mistakes="నంబర్లతో వేరియబుల్ పేరు ప్రారంభించరాదు"
        )
        RealUseCase.objects.create(
            topic=self.t1,
            feature_name="Hamotech Admissions Fee Calculator",
            project_context="Calculates fees balance",
            sample_code="total = 35000\npaid = 15000\nprint(total - paid)"
        )

        # 1. Fetch via /api/v1/courses/topics/<id>/tutorial/?lang=te
        response_te = self.client.get(f'/api/v1/courses/topics/{self.t1.id}/tutorial/?lang=te')
        self.assertEqual(response_te.status_code, 200)
        self.assertEqual(response_te.data['language'], 'te')
        self.assertIn("వేరియబుల్ అంటే మెమొరీలో", response_te.data['content']['simpleExplanation'])
        self.assertEqual(len(response_te.data['content']['lineByLineExplanation']), 2)
        self.assertIn("Hamotech Admissions Fee Calculator", response_te.data['content']['realWorldApplication'])
        self.assertEqual(len(response_te.data['exercises']), 5)

        # 2. Fetch via string ID /api/v1/topics/top_11/tutorial/?lang=en
        response_str = self.client.get('/api/v1/topics/top_11/tutorial/?lang=en')
        self.assertEqual(response_str.status_code, 200)
        self.assertEqual(response_str.data['id'], 'top_11')
        self.assertEqual(response_str.data['moduleTitle'], 'Module 1: Basics')
        self.assertIn('exercises', response_str.data)

        # 3. Update topic tutorial content via PUT
        update_payload = {
            "title": "Variables and Dynamic Data Types",
            "what_and_why": "Updated: Variables dynamically store references to values in memory.",
            "syntax_sample": "user_id = 42\nusername = 'admin'\nprint(f'{username}:{user_id}')",
            "real_use_case": {
                "feature_name": "Dynamic Session Config",
                "description": "Stores current logged-in user tokens and permissions in RAM."
            }
        }
        update_res = self.client.put(f'/api/v1/courses/topics/{self.t1.id}/tutorial/', data=update_payload, format='json')
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(update_res.data['content']['title'], "Variables and Dynamic Data Types")
        self.assertIn("Updated: Variables dynamically store", update_res.data['content']['simpleExplanation'])
        self.assertEqual(update_res.data['defaultCode'], update_payload['syntax_sample'])
        self.assertEqual(update_res.data['real_use_case']['feature_name'], "Dynamic Session Config")

    def test_multilingual_block_translation_and_caching(self):
        """Ensure is_poor_translation catches legacy glossary text and lesson endpoint caches translated blocks."""
        from unittest.mock import patch
        from courses.models import LocalizedLesson
        from courses.translation_service import is_poor_translation, translate_blocks

        self.assertTrue(is_poor_translation("Creating and Assigning மாறிகள் (Variables)", "ta"))
        self.assertTrue(is_poor_translation("Before learning Python, imagine a situation.", "ta"))
        self.assertFalse(is_poor_translation("மாறிகளை உருவாக்குதல் மற்றும் ஒதுக்குதல்", "ta"))
        self.assertTrue(is_poor_translation("Before learning Python, you are going to understand how variables work in this module.", "ms"))
        self.assertFalse(is_poor_translation("Cara mencipta pemboleh ubah dalam Python", "ms"))

        sample_blocks = [
            {"id": "h1", "type": "heading", "level": 1, "text": "Start Your Programming Journey"},
            {"id": "p1", "type": "paragraph", "text": "Variables store values in memory."},
            {"id": "c1", "type": "code", "language": "python", "title": "Interactive Python Example", "code": "x = 10\nprint(x)"},
            {"id": "pr1", "type": "practice", "title": "Practice", "prompt": "Print x", "starter_code": "x = 1", "solution_code": "print(1)"},
        ]
        self.t1.content_blocks = sample_blocks
        self.t1.lesson_title = "What is Python?"
        self.t1.save()

        # Legacy mixed glossary record should trigger clean regeneration
        LocalizedLesson.objects.update_or_create(
            topic=self.t1,
            language_code="ta",
            defaults={
                "title": "அறிமுகம் (Introduction) to மாறிகள் (Variables)",
                "what_and_why": "Old glossary text about மாறிகள் (Variables)",
            },
        )

        def fake_translate(text, target_lang="ta"):
            if not text:
                return text
            return f"[TA:{target_lang}] {text}"

        with patch("courses.translation_service.translate_text", side_effect=fake_translate), \
             patch("courses.translation_service.is_poor_translation", side_effect=lambda txt, lang: "(Variables)" in (txt or "") or "Old glossary" in (txt or "")):
            translated = translate_blocks(sample_blocks, "ta")
            self.assertEqual(translated[0]["text"], "[TA:ta] Start Your Programming Journey")
            self.assertEqual(translated[1]["text"], "[TA:ta] Variables store values in memory.")
            self.assertEqual(translated[2]["code"], "x = 10\nprint(x)")
            self.assertEqual(translated[3]["starter_code"], "x = 1")
            self.assertEqual(translated[3]["solution_code"], "print(1)")

            res = self.client.get(f"/api/v1/topics/{self.t1.id}/lesson/?lang=ta")
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.data["lesson_title"], "[TA:ta] What is Python?")
            self.assertEqual(res.data["content_blocks"][0]["text"], "[TA:ta] Start Your Programming Journey")
            self.assertEqual(res.data["content_blocks"][2]["code"], "x = 10\nprint(x)")

        cached = LocalizedLesson.objects.get(topic=self.t1, language_code="ta")
        self.assertTrue(isinstance(cached.content_blocks, list) and len(cached.content_blocks) == 4)

    def test_posted_module_content_rebuilds_lesson_blocks(self):
        """Ensure posting/ingesting module notes updates topic.content_blocks so students immediately see new content."""
        from unittest.mock import patch
        from courses.curriculum_parser import apply_module_content_dump

        self.t1.content_blocks = [{"id": "old", "type": "paragraph", "text": "Old stale placeholder"}]
        self.t1.save()

        with patch("courses.translation_service.translate_text", side_effect=lambda txt, lang="ta": f"[{lang}] {txt}"):
            apply_module_content_dump(
                module_id=self.m1.id,
                updates=[
                    {
                        "topic_id": self.t1.id,
                        "topic_name": self.t1.name,
                        "extracted_content": {
                            "summary": "Freshly uploaded module notes",
                            "what_and_why": "Start your programming journey with clear real-world examples.",
                            "syntax_sample": "print('Fresh content!')",
                        },
                    }
                ],
            )

            res_en = self.client.get(f"/api/v1/topics/{self.t1.id}/lesson/?lang=en")
            self.assertEqual(res_en.status_code, 200)
            blob = "\n".join((b.get("text") or b.get("code") or "") for b in res_en.data["content_blocks"])
            self.assertIn("Start your programming journey", blob)
            self.assertNotIn("Old stale placeholder", blob)

            # Updating via TopicTutorialReaderView.put without content_blocks also rebuilds blocks
            put_res = self.client.put(
                f"/api/v1/courses/topics/{self.t1.id}/tutorial/",
                data={"what_and_why": "Edited via tutorial reader modal."},
                format="json",
            )
            self.assertEqual(put_res.status_code, 200)
            res_after = self.client.get(f"/api/v1/topics/{self.t1.id}/lesson/?lang=en")
            blob2 = "\n".join((b.get("text") or "") for b in res_after.data["content_blocks"])
            self.assertIn("Edited via tutorial reader modal.", blob2)

    def test_is_poor_translation_and_course_modules_heals_mixed_english_titles(self):
        """Modules endpoint heals stale mixed-English titles so te/ta/ms render strictly in one language."""
        from courses.models import LocalizedLesson
        from courses.translation_service import is_poor_translation, strip_bilingual_english_glosses

        # Mixed-English and legacy glossary strings must be detected across te/ta/ms
        self.assertTrue(is_poor_translation("పరిచయం (Introduction) to వేరియబుల్స్ (Variables)", "te"))
        self.assertTrue(is_poor_translation("Creating and Assigning మాறிகள் (Variables)", "ta"))
        self.assertTrue(is_poor_translation("Basic Python தொடரியல் (Syntax) and indentation", "ta"))
        self.assertTrue(is_poor_translation("Creating and Assigning pembolehubah (Variables)", "ms"))
        self.assertTrue(is_poor_translation("Pengenalan to pembolehubah (Variables)", "ms"))
        self.assertTrue(is_poor_translation("Python Operators", "ms"))
        self.assertFalse(is_poor_translation("వేరియబుల్స్ పరిచయం", "te"))
        self.assertFalse(is_poor_translation("மாறிகள் அறிமுகம்", "ta"))
        self.assertFalse(is_poor_translation("Pengenalan kepada Pembolehubah", "ms"))

        self.assertEqual(strip_bilingual_english_glosses("స్ట్రింగ్ డేటా రకం (str)", "te"), "స్ట్రింగ్ డేటా రకం")
        self.assertEqual(strip_bilingual_english_glosses("Module 3 ·", "en"), "Module 3")

        # Update Module 2 & create Module 3 with stale mixed-English LocalizedLesson titles like production
        self.m2.name = "Module 2 · variables and Data Types"
        self.m2.save()
        t2_1 = Topic.objects.create(module=self.m2, name="Introduction to Variables", order_number=1)
        t2_2 = Topic.objects.create(module=self.m2, name="Creating and Assigning Variables", order_number=2)
        t2_5 = Topic.objects.create(module=self.m2, name="STRING DATA TYPE (str)", order_number=5)
        m3 = Module.objects.create(course=self.course, name="Module 3 ·", sequence_number=3)
        t3_1 = Topic.objects.create(module=m3, name="Python Operators", order_number=1)

        LocalizedLesson.objects.create(topic=t2_1, language_code="te", title="పరిచయం (Introduction) to వేరియబుల్స్ (Variables)", what_and_why="x")
        LocalizedLesson.objects.create(topic=t2_2, language_code="ta", title="Creating and Assigning மாறிகள் (Variables)", what_and_why="x")
        LocalizedLesson.objects.create(topic=t3_1, language_code="ms", title="Python Operators", what_and_why="x")

        res = self.client.get(f"/api/v1/courses/{self.course.id}/modules/")
        self.assertEqual(res.status_code, 200)
        mods = res.data["modules"]
        self.assertEqual(mods[1]["localized_names"]["te"], "మాడ్యూల్ 2 · వేరియబుల్స్ మరియు డేటా రకాలు")
        self.assertEqual(mods[2]["localized_names"]["te"], "మాడ్యూల్ 3")
        self.assertEqual(mods[2]["localized_names"]["ta"], "தொகுதி 3")
        self.assertEqual(mods[2]["localized_names"]["ms"], "Modul 3")

        m2_topics = {t["order"]: t["localized_titles"] for t in mods[1]["topics"]}
        self.assertEqual(m2_topics[1]["te"], "వేరియబుల్స్ పరిచయం")
        self.assertEqual(m2_topics[2]["ta"], "மாறிகளை உருவாக்குதல் மற்றும் ஒதுக்குதல்")
        self.assertEqual(m2_topics[5]["te"], "స్ట్రింగ్ డేటా రకం")
        self.assertNotIn("(str)", m2_topics[5]["te"])

        m3_topics = {t["order"]: t["localized_titles"] for t in mods[2]["topics"]}
        self.assertEqual(m3_topics[1]["te"], "పైథాన్ ఆపరేటర్లు")
        self.assertEqual(m3_topics[1]["ta"], "பைதான் செயல்பாட்டுக் குறிகள்")
        self.assertEqual(m3_topics[1]["ms"], "Operator Python")
