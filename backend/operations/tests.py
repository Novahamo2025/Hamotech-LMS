from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from courses.models import Course, Module, Topic
from operations.models import ContactEnquiry, InstituteProfile, PlacementRecord


class PublicWebsiteAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Seed Institute Profile
        self.profile = InstituteProfile.objects.create(
            company_name="HAMOTECH IT Solutions",
            tagline="Software Training and Coaching Institute",
            hero_title="Learn. Build. Get hired.",
            hero_subtitle="Live classes, real projects, mentor support and placement training.",
            address="Plot 42, Silicon Towers, Hitech City, Hyderabad, 500081",
            phone="+91 98765 43210 / 040-23456789",
            email="admissions@hamotech.com",
            map_location_url="https://maps.google.com/?q=Hitech+City+Hyderabad",
            placement_rate="90%",
            highest_package="Rs. 12 LPA",
            companies_visited="50+",
            hiring_partners_list=["TCS", "Infosys", "Wipro", "Cognizant"]
        )

        # Seed Placement Record
        self.placement = PlacementRecord.objects.create(
            student_name="Ravi Kumar",
            company="Wipro",
            lpa_package="6.5 LPA",
            role="Python Developer",
            avatar_initials="RK"
        )

        # Seed Sample Course
        self.course = Course.objects.create(
            title="Full Stack Development",
            slug="full-stack-development",
            duration_text="6 months",
            description="HTML, CSS, JavaScript, Python, Django and databases with real projects.",
            fee_amount=35000.00,
            emi_available=True,
            is_live_plus_recorded=True,
            trainer_name="Mr. Arun Sharma",
            trainer_experience="10+ years experience",
            tools_learned=["Python", "Django", "HTML", "CSS", "JavaScript", "Git", "MySQL"],
            is_active=True
        )

        # Module
        self.m1 = Module.objects.create(
            course=self.course,
            name="Programming basics",
            sequence_number=1
        )
        for i in range(1, 7):
            Topic.objects.create(
                module=self.m1,
                name=f"Basics Topic {i}",
                order_number=i
            )

        # Seed Users for Admin & Trainer permission tests
        self.admin_user = User.objects.create_superuser(
            email="admin@hamotechlms.in",
            full_name="Hamotech Admin",
            password="SecureAdminTestPassword@2026"
        )
        self.trainer_user = User.objects.create_user(
            email="trainer@hamotechlms.in",
            full_name="Test Trainer",
            password="TrainerPassword@2026",
            role="TRAINER"
        )
        self.student_user = User.objects.create_user(
            email="student@hamotechlms.in",
            full_name="Test Student",
            password="StudentPassword@2026",
            role="STUDENT"
        )

    def test_public_home_endpoint(self):
        """Test GET /api/v1/operations/public/home/"""
        res = self.client.get('/api/v1/operations/public/home/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertEqual(data["brand"], "HAMOTECH IT Solutions")
        self.assertEqual(len(data["trust_stats_items"]), 4)
        self.assertTrue(any(c["slug"] == "full-stack-development" for c in data["popular_courses"]))

    def test_public_course_detail_endpoint(self):
        """Test GET /api/v1/courses/<slug>/"""
        res = self.client.get(f'/api/v1/courses/{self.course.slug}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertEqual(data["title"], "Full Stack Development")
        self.assertEqual(data["duration_text"], "6 months")
        self.assertTrue(data["is_live_plus_recorded"])
        self.assertEqual(len(data["syllabus_summary"]), 1)
        self.assertEqual(data["syllabus_summary"][0]["topic_count"], 6)

    def test_public_placements_endpoint(self):
        """Test GET /api/v1/operations/public/placements/"""
        res = self.client.get('/api/v1/operations/public/placements/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertEqual(data["stats"]["placement_rate"], "90%")
        self.assertEqual(data["stats"]["highest_package"], "Rs. 12 LPA")
        self.assertGreater(len(data["recently_placed"]), 0)
        self.assertGreater(len(data["hiring_partners"]), 0)

    def test_public_contact_info_endpoint(self):
        """Test GET /api/v1/operations/public/contact/"""
        res = self.client.get('/api/v1/operations/public/contact/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertIn("Hyderabad", data["address"])
        self.assertEqual(data["phone"], "+91 98765 43210 / 040-23456789")
        self.assertTrue(any(c["slug"] == "full-stack-development" for c in data["courses_options"]))

    def test_public_contact_submission_success(self):
        """Test POST /api/v1/operations/public/contact/ with valid payload"""
        payload = {
            "name": "Kiran Kumar",
            "mobile": "9876543210",
            "course_interested": "Full Stack Development",
            "message": "Looking for evening batch"
        }
        res = self.client.post('/api/v1/operations/public/contact/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.json()["status"], "success")
        self.assertTrue(ContactEnquiry.objects.filter(mobile="9876543210").exists())

    def test_public_contact_submission_invalid_mobile(self):
        """Test POST /api/v1/operations/public/contact/ with short mobile number"""
        payload = {
            "name": "Kiran Kumar",
            "mobile": "123",
            "course_interested": "Full Stack Development"
        }
        res = self.client.post('/api/v1/operations/public/contact/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("mobile", res.json())

    def test_admin_endpoints_reject_unauthenticated_and_students(self):
        """Ensure unauthenticated and student users cannot access admin endpoints"""
        res_anon = self.client.get('/api/v1/operations/admin/dashboard/')
        self.assertIn(res_anon.status_code, (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN))

        self.client.force_authenticate(user=self.student_user)
        res_student = self.client.get('/api/v1/operations/admin/dashboard/')
        self.assertEqual(res_student.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_dashboard_endpoint(self):
        """Test GET /api/v1/operations/admin/dashboard/ (Main Admin Overview)"""
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/v1/operations/admin/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        data = res.json()
        self.assertEqual(data["title"], "Hamotech LMS Admin Dashboard")
        self.assertEqual(data["metrics"]["students"], 1)
        self.assertIn("active_batches", data["metrics"])
        self.assertIn("fees_due", data["metrics"])
        self.assertIn("placed", data["metrics"])
        self.assertGreater(len(data["monthly_admissions"]), 0)

    def test_admin_students_list_and_create(self):
        """Test GET & POST /api/v1/operations/admin/students/"""
        self.client.force_authenticate(user=self.admin_user)
        # GET
        res = self.client.get('/api/v1/operations/admin/students/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        # POST
        payload = {
            "name": "Test Student",
            "email": "teststudent@email.com",
            "phone": "9876543210",
            "college": "Test College",
            "course": "Full Stack Development",
            "batch": "Morning"
        }
        create_res = self.client.post('/api/v1/operations/admin/students/', payload, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.json()["student"]["name"], "Test Student")

    def test_admin_trainers_list_and_create(self):
        """Test GET & POST /api/v1/operations/admin/trainers/"""
        self.client.force_authenticate(user=self.admin_user)
        # GET
        res = self.client.get('/api/v1/operations/admin/trainers/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        # POST
        payload = {
            "name": "Test Trainer",
            "email": "testtrainer@hamotech.com",
            "phone": "9123456789",
            "specialization": "Python & Django"
        }
        create_res = self.client.post('/api/v1/operations/admin/trainers/', payload, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.json()["trainer"]["name"], "Test Trainer")

    def test_admin_batches_list_and_create(self):
        """Test GET & POST /api/v1/operations/admin/batches/"""
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/v1/operations/admin/batches/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        payload = {
            "name": "Weekend Batch",
            "course_title": "Full Stack Development",
            "timing": "10:00 AM - 01:00 PM"
        }
        create_res = self.client.post('/api/v1/operations/admin/batches/', payload, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.json()["batch"]["name"], "Weekend Batch")

    def test_super_admin_create_course_with_learning_path(self):
        """Test Super Admin adding course, price, and skeleton learning path"""
        self.client.force_authenticate(user=self.admin_user)
        payload = {
            "title": "MERN Stack Engineering",
            "slug": "mern-stack-engineering",
            "duration_text": "5 months",
            "fee_amount": 32000.00,
            "emi_available": True,
            "learning_path": [
                {
                    "name": "Module 1 · React Deep Dive",
                    "topics": ["Components & Props", "Hooks & State", "Routing & Context"]
                },
                {
                    "name": "Module 2 · Node & Express",
                    "topics": ["REST APIs", "MongoDB Mongoose", "JWT Auth"]
                }
            ]
        }
        res = self.client.post('/api/v1/operations/admin/courses-manage/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.json()["title"], "MERN Stack Engineering")

        # Verify skeleton topics created
        course = Course.objects.get(slug="mern-stack-engineering")
        self.assertEqual(course.modules.count(), 2)
        m1 = course.modules.first()
        self.assertEqual(m1.topics.count(), 3)
        self.assertEqual(m1.topics.first().content_status, 'skeleton')

    def test_instructor_assigned_courses_and_topic_authoring(self):
        """Test Instructor viewing assigned courses and authoring topic content"""
        self.client.force_authenticate(user=self.trainer_user)
        # 1. Fetch assigned courses
        res = self.client.get('/api/v1/operations/instructor/assigned-courses/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("assigned_courses", res.json())

        # 2. Author and publish content for Topic 1
        topic = Topic.objects.first()
        content_payload = {
            "content_status": "published",
            "summary": "Master variables and fundamental datatypes",
            "lesson_en": {
                "title": "Variables in Python",
                "what_and_why": "Variables store values in memory.",
                "syntax_sample": "x = 10\nprint(x)",
                "line_by_line_explanation": "Line 1 assigns 10 to x.",
                "common_mistakes": "Don't use spaces in variable names."
            },
            "lesson_te": {
                "title": "వేరియబుల్స్ మరియు డేటా రకాలు",
                "what_and_why": "వేరియబుల్స్ డేటాను స్టోర్ చేయడానికి ఉపయోగిస్తారు."
            },
            "real_use_case": {
                "feature_name": "Student billing system",
                "sample_code": "fee = 25000\ngst = fee * 0.18\ntotal = fee + gst"
            },
            "exercises": [
                {
                    "sequence_number": 1,
                    "title": "Calculate Total Marks",
                    "prompt": "Read 2 numbers and print sum",
                    "starter_code": "a = int(input())\nb = int(input())\nprint(a + b)"
                }
            ]
        }
        post_res = self.client.post(f'/api/v1/operations/instructor/topic/{topic.id}/content/', content_payload, format='json')
        self.assertEqual(post_res.status_code, status.HTTP_200_OK)
        self.assertEqual(post_res.json()["content_status"], "published")

        topic.refresh_from_db()
        self.assertEqual(topic.content_status, "published")
        self.assertTrue(topic.localized_lessons.filter(language_code='te').exists())

    def test_admin_course_edit_reflects_on_public_dashboard_and_detail(self):
        """Admin creating/editing a course updates public home & course detail pages"""
        self.client.force_authenticate(user=self.admin_user)
        # Edit existing course with trainer, description, tools, and syllabus
        patch_res = self.client.patch(
            f'/api/v1/operations/admin/courses-manage/{self.course.id}/',
            {
                "description": "Updated Cloud Full Stack Description",
                "tools_learned": ["React", "Django", "Docker"],
                "assigned_instructor_id": self.trainer_user.id,
                "is_popular": True,
                "learning_path": [
                    {"name": "Module 1 · Updated Basics", "topics": ["Setup", "Routing"]},
                    {"name": "Module 2 · Deployment", "topics": ["Docker"]}
                ]
            },
            format='json'
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)

        # Public home reflects updated description & tools
        home_res = self.client.get('/api/v1/operations/public/home/')
        self.assertEqual(home_res.status_code, status.HTTP_200_OK)
        course_card = next(c for c in home_res.json()["popular_courses"] if c["id"] == self.course.id)
        self.assertEqual(course_card["tagline"], "Updated Cloud Full Stack Description")
        self.assertEqual(course_card["skills"], ["React", "Django", "Docker"])
        self.assertEqual(course_card["trainer_name"], self.trainer_user.full_name)

        # Course detail reflects updated syllabus & assigned trainer
        detail_res = self.client.get(f'/api/v1/courses/{self.course.slug}/')
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.json()["trainer_name"], self.trainer_user.full_name)
        self.assertEqual(len(detail_res.json()["syllabus_summary"]), 2)

    def test_admin_enquiry_followup_and_site_cms(self):
        """Admin can view & follow up on demo requests and update main website hero/stats"""
        enquiry = ContactEnquiry.objects.create(
            name="Meena R",
            mobile="9876501234",
            course_interested="Python Programming",
            message="Interested in weekend demo"
        )

        self.client.force_authenticate(user=self.admin_user)
        list_res = self.client.get('/api/v1/operations/admin/enquiries/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.json()["total_count"], 1)

        upd_res = self.client.patch(
            f'/api/v1/operations/admin/enquiries/{enquiry.id}/',
            {"status": "contacted", "follow_up_notes": "Called at 4 PM, scheduled demo for Saturday."},
            format='json'
        )
        self.assertEqual(upd_res.status_code, status.HTTP_200_OK)
        self.assertEqual(upd_res.json()["enquiry"]["status"], "contacted")

        # Update main website hero via AdminSiteSettingsView
        cms_res = self.client.put(
            '/api/v1/operations/admin/site-settings/',
            {"hero_title": "Build Real Projects. Get Placed.", "students_trained": "1500+"},
            format='json'
        )
        self.assertEqual(cms_res.status_code, status.HTTP_200_OK)

        home_res = self.client.get('/api/v1/operations/public/home/')
        self.assertEqual(home_res.json()["hero"]["title"], "Build Real Projects. Get Placed.")
        self.assertEqual(home_res.json()["trust_stats"]["students_trained"], "1500+")
