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

    def test_admin_parse_document_and_dump_curriculum(self):
        """Admin can upload a curriculum document (or text), preview modules/topics/examples, and dump to DB"""
        self.client.force_authenticate(user=self.admin_user)

        sample_doc = (
            "Course: Python Automation Engineering\n\n"
            "Module 1: Python Basics and Variables\n"
            "Master Python fundamentals and basic variables.\n\n"
            "Topic 1.1: Variables and Expressions\n"
            "Variables store program states and values.\n"
            "Example: Basic Math\n"
            "x = 10\ny = 20\nprint(x + y)\n\n"
            "Module 2: Automation with Scripts\n"
            "Writing scripts to automate routine operations.\n\n"
            "Topic 2.1: File Handling and Parsing\n"
            "Reading and writing text and CSV files.\n"
            "Example: Read File\n"
            "with open('test.txt') as f:\n    print(f.read())\n"
        )

        # 1. Parse document text
        parse_res = self.client.post(
            '/api/v1/operations/admin/courses-manage/parse-document/',
            {"text": sample_doc},
            format='json'
        )
        self.assertEqual(parse_res.status_code, status.HTTP_200_OK)
        curriculum = parse_res.json()["curriculum"]
        self.assertEqual(curriculum["course_title"], "Python Automation Engineering")
        self.assertEqual(len(curriculum["modules"]), 2)
        self.assertEqual(len(curriculum["modules"][0]["topics"]), 1)
        self.assertTrue(len(curriculum["modules"][0]["topics"][0]["code_examples"]) >= 1)

        # 2. Dump curriculum into database
        dump_res = self.client.post(
            '/api/v1/operations/admin/courses-manage/import-curriculum/',
            {"curriculum": curriculum, "assigned_instructor_id": self.trainer_user.id},
            format='json'
        )
        self.assertEqual(dump_res.status_code, status.HTTP_201_CREATED)
        dump_data = dump_res.json()
        self.assertEqual(dump_data["title"], "Python Automation Engineering")
        self.assertEqual(dump_data["modules_count"], 2)
        self.assertEqual(dump_data["topics_count"], 2)

        # 3. Verify in database
        imported_course = Course.objects.get(id=dump_data["course_id"])
        self.assertEqual(imported_course.assigned_instructor, self.trainer_user)
        self.assertEqual(imported_course.modules.count(), 2)
        first_topic = Topic.objects.filter(module__course=imported_course).first()
        self.assertIsNotNone(first_topic)
        self.assertTrue(first_topic.localized_lessons.exists())

    def test_admin_match_and_apply_topics_content(self):
        """Admin/Instructor can upload notes for existing topics, match content, and enrich course topics"""
        self.client.force_authenticate(user=self.admin_user)

        Topic.objects.filter(module__course=self.course).delete()
        Module.objects.filter(course=self.course).delete()

        mod = Module.objects.create(course=self.course, sequence_number=1, name="Basics")
        t1 = Topic.objects.create(module=mod, order_number=1, name="Variables and data types", content_status="skeleton")
        t2 = Topic.objects.create(module=mod, order_number=2, name="Input and output", content_status="skeleton")

        sample_notes = (
            "1.1 Variables and data types\n"
            "Variables store values in Python dynamically without explicit type declaration.\n\n"
            "Example: Variables\n"
            "user_score = 95\n"
            "student_name = 'Ananya'\n"
            "print(student_name, user_score)\n\n"
            "1.2 Input and output\n"
            "Use input() to take dynamic input from the console terminal.\n\n"
            "Example: Reading input\n"
            "name = input('Enter your name: ')\n"
            "print('Welcome', name)\n"
        )

        # 1. Match document to course topics
        match_res = self.client.post(
            f'/api/v1/operations/admin/courses-manage/{self.course.id}/match-topics-content/',
            {"text": sample_notes},
            format='json'
        )
        self.assertEqual(match_res.status_code, status.HTTP_200_OK)
        match_data = match_res.json()
        self.assertEqual(match_data["course_id"], self.course.id)
        self.assertEqual(match_data["matched_topics_count"], 2)

        matched_items = [m for m in match_data["matched_topics"] if m["matched"]]
        self.assertEqual(len(matched_items), 2)
        first_match = matched_items[0]
        self.assertEqual(first_match["topic_id"], t1.id)
        self.assertIn("user_score = 95", first_match["extracted_content"]["syntax_sample"])

        # 2. Apply updates
        apply_res = self.client.post(
            f'/api/v1/operations/admin/courses-manage/{self.course.id}/apply-topics-content/',
            {"updates": [{"topic_id": m["topic_id"], "extracted_content": m["extracted_content"]} for m in matched_items]},
            format='json'
        )
        self.assertEqual(apply_res.status_code, status.HTTP_200_OK)
        self.assertEqual(apply_res.json()["updated_topics_count"], 2)

        # 3. Verify in database
        t1.refresh_from_db()
        self.assertEqual(t1.content_status, "published")
        lesson = t1.localized_lessons.filter(language_code="en").first()
        self.assertIsNotNone(lesson)
        self.assertIn("Variables store values", lesson.what_and_why)
        self.assertIn("user_score = 95", lesson.syntax_sample)

    def test_admin_module_wise_match_and_dump_content(self):
        """Admin can upload module-specific document, dump into that particular module, and transition to next module"""
        self.client.force_authenticate(user=self.admin_user)

        Topic.objects.filter(module__course=self.course).delete()
        Module.objects.filter(course=self.course).delete()

        mod1 = Module.objects.create(course=self.course, sequence_number=1, name="Basics")
        mod2 = Module.objects.create(course=self.course, sequence_number=2, name="Control Flow")

        t1 = Topic.objects.create(module=mod1, order_number=1, name="Variables and data types", content_status="skeleton")

        mod1_doc = (
            "Topic 1: Variables and data types\n"
            "Variables hold information such as numbers and text in memory.\n\n"
            "Example: Basic Variables\n"
            "item_price = 450\n"
            "tax_rate = 0.18\n"
            "total = item_price * (1 + tax_rate)\n"
            "print('Total bill:', total)\n"
        )

        # 1. Match Module 1 content
        m1_res = self.client.post(
            f'/api/v1/operations/admin/modules-manage/{mod1.id}/match-content/',
            {"text": mod1_doc},
            format='json'
        )
        self.assertEqual(m1_res.status_code, status.HTTP_200_OK)
        m1_data = m1_res.json()
        self.assertEqual(m1_data["module_id"], mod1.id)
        self.assertEqual(m1_data["next_module"]["id"], mod2.id)
        self.assertTrue(len(m1_data["topics"]) >= 1)
        self.assertEqual(m1_data["topics"][0]["topic_id"], t1.id)

        # 2. Dump Module 1 content
        dump1_res = self.client.post(
            f'/api/v1/operations/admin/modules-manage/{mod1.id}/apply-content/',
            {"updates": [{"topic_id": t1.id, "extracted_content": m1_data["topics"][0]["extracted_content"]}]},
            format='json'
        )
        self.assertEqual(dump1_res.status_code, status.HTTP_200_OK)
        t1.refresh_from_db()
        self.assertEqual(t1.content_status, "published")
        self.assertTrue(t1.localized_lessons.filter(language_code="en").exists())

        # 3. Module 2 with 0 topics: upload Module 2 document and auto-create topics
        self.assertEqual(mod2.topics.count(), 0)
        mod2_doc = (
            "If-Else Conditions\n"
            "Conditional branching allows conditional logic based on boolean evaluations.\n\n"
            "Example: Branching\n"
            "age = 20\n"
            "if age >= 18:\n"
            "    print('Eligible to vote')\n"
            "else:\n"
            "    print('Underage')\n\n"
            "For Loops and Iteration\n"
            "Iterate over sequences such as lists and ranges easily.\n\n"
            "Example: Iteration\n"
            "for i in range(5):\n"
            "    print('Step', i)\n"
        )

        m2_res = self.client.post(
            f'/api/v1/operations/admin/modules-manage/{mod2.id}/match-content/',
            {"text": mod2_doc},
            format='json'
        )
        self.assertEqual(m2_res.status_code, status.HTTP_200_OK)
        m2_data = m2_res.json()
        self.assertEqual(m2_data["module_id"], mod2.id)
        self.assertGreaterEqual(len(m2_data["topics"]), 2)
        self.assertTrue(all(t["is_new_topic"] for t in m2_data["topics"]))

        # Apply dump to Module 2
        dump2_res = self.client.post(
            f'/api/v1/operations/admin/modules-manage/{mod2.id}/apply-content/',
            {"updates": [
                {
                    "topic_name": t["topic_name"],
                    "order_number": t["order_number"],
                    "extracted_content": t["extracted_content"]
                }
                for t in m2_data["topics"]
            ]},
            format='json'
        )
        self.assertEqual(dump2_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(mod2.topics.count(), 2)
        new_top = mod2.topics.first()
        self.assertEqual(new_top.content_status, "published")
        self.assertTrue(new_top.localized_lessons.filter(language_code="en").exists())


class EventEnrollmentTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(
            email="admin_events@hamotechlms.in",
            full_name="Events Admin",
            password="AdminEventPass@2026",
        )
        self.student_user = User.objects.create_user(
            email="student_events@hamotechlms.in",
            full_name="Karthik Student",
            phone="+91 9876511122",
            password="StudentPass@2026",
            role="STUDENT",
        )

    def test_student_password_verified_event_enrollment_and_admin_list(self):
        # Wrong password must fail
        bad_res = self.client.post('/api/v1/operations/events/enroll/', {
            'event_type': 'webinar',
            'event_id': 'web_101',
            'event_title': 'Python Concurrency Live Masterclass',
            'full_name': 'Karthik Student',
            'phone': '+91 9876511122',
            'email': 'student_events@hamotechlms.in',
            'password': 'WrongPassword',
        }, format='json')
        self.assertEqual(bad_res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Valid password succeeds for webinar and workshop
        ok_web = self.client.post('/api/v1/operations/events/enroll/', {
            'event_type': 'webinar',
            'event_id': 'web_101',
            'event_title': 'Python Concurrency Live Masterclass',
            'full_name': 'Karthik Student',
            'phone': '+91 9876511122',
            'email': 'student_events@hamotechlms.in',
            'password': 'StudentPass@2026',
        }, format='json')
        self.assertEqual(ok_web.status_code, status.HTTP_201_CREATED)

        ok_ws = self.client.post('/api/v1/operations/events/enroll/', {
            'event_type': 'workshop',
            'event_id': 'ws_202',
            'event_title': 'FastAPI & Docker Bootcamp',
            'full_name': 'Karthik Student',
            'phone': '+91 9876511122',
            'email': 'student_events@hamotechlms.in',
            'password': 'StudentPass@2026',
        }, format='json')
        self.assertEqual(ok_ws.status_code, status.HTTP_201_CREATED)

        # Admin sees both enrolled records under respective lists
        self.client.force_authenticate(user=self.admin_user)
        admin_res = self.client.get('/api/v1/operations/admin/event-enrollments/')
        self.assertEqual(admin_res.status_code, status.HTTP_200_OK)
        data = admin_res.json()
        self.assertEqual(len(data['webinar_enrollments']), 1)
        self.assertEqual(len(data['workshop_enrollments']), 1)
        self.assertEqual(data['webinar_enrollments'][0]['full_name'], 'Karthik Student')
        self.assertEqual(data['workshop_enrollments'][0]['event_title'], 'FastAPI & Docker Bootcamp')
        self.assertEqual(data['counts']['webinar:web_101'], 1)

    def test_admin_reset_student_password_requires_admin_password_verification(self):
        """Admin can reset a student's password after confirming admin password, and student can log in."""
        # Non-admin student cannot reset password -> 403
        self.client.force_authenticate(user=self.student_user)
        unauth_res = self.client.post(
            f'/api/v1/operations/admin/students/{self.student_user.id}/reset-password/',
            {'new_password': 'NewStudent@999', 'admin_password': 'AdminEventPass@2026'},
            format='json',
        )
        self.assertEqual(unauth_res.status_code, status.HTTP_403_FORBIDDEN)

        # Invalid Bearer token returns 401 (not 403)
        self.client.force_authenticate(user=None)
        self.client.credentials(HTTP_AUTHORIZATION='Bearer invalid-token-xyz')
        bad_tok_res = self.client.post(
            f'/api/v1/operations/admin/students/{self.student_user.id}/reset-password/',
            {'new_password': 'NewStudent@999', 'admin_password': 'AdminEventPass@2026'},
            format='json',
        )
        self.assertEqual(bad_tok_res.status_code, status.HTTP_401_UNAUTHORIZED)
        self.client.credentials()

        # Admin providing wrong admin_password -> 403 and password unchanged
        self.client.force_authenticate(user=self.admin_user)
        wrong_admin_res = self.client.post(
            f'/api/v1/operations/admin/students/{self.student_user.id}/reset-password/',
            {'new_password': 'NewStudent@999', 'admin_password': 'WrongAdminPassword'},
            format='json',
        )
        self.assertEqual(wrong_admin_res.status_code, status.HTTP_403_FORBIDDEN)
        self.student_user.refresh_from_db()
        self.assertTrue(self.student_user.check_password('StudentPass@2026'))

        # Admin providing correct admin_password -> 200 and student logs in with new password
        ok_res = self.client.post(
            f'/api/v1/operations/admin/students/{self.student_user.id}/reset-password/',
            {'new_password': 'NewStudent@999', 'admin_password': 'AdminEventPass@2026'},
            format='json',
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertIn('Password changed', ok_res.json()['message'])

        self.client.force_authenticate(user=None)
        login_res = self.client.post(
            '/api/v1/auth/login/',
            {'email': 'student_events@hamotechlms.in', 'password': 'NewStudent@999'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)

    def test_admin_edit_trainer_name_login_id_and_password_requires_admin_password(self):
        """Admin editing trainer name, login_id, or password requires admin_password, syncs courses, and allows login via Login ID."""
        from courses.models import Course
        trainer = User.objects.create_user(
            email="trainer_edit@hamotech.com",
            full_name="Old Trainer",
            password="OldTrainerPass@1",
            role="TRAINER",
        )
        course = Course.objects.create(
            title="Python Trainer Sync Test",
            slug="python-trainer-sync-test",
            assigned_instructor=trainer,
            trainer_name="Old Trainer",
        )

        # Wrong admin password -> 403 and trainer unchanged
        self.client.force_authenticate(user=self.admin_user)
        bad_res = self.client.patch(
            f'/api/v1/operations/admin/trainers/{trainer.id}/',
            {
                'name': 'New Trainer Name',
                'login_id': 'TRN-SYNC-01',
                'password': 'NewTrainerPass@99',
                'admin_password': 'WrongPassword',
            },
            format='json',
        )
        self.assertEqual(bad_res.status_code, status.HTTP_403_FORBIDDEN)
        trainer.refresh_from_db()
        self.assertEqual(trainer.full_name, "Old Trainer")

        # Valid admin password -> 200, updates trainer, reflects on Course, and allows Login ID sign-in
        ok_res = self.client.patch(
            f'/api/v1/operations/admin/trainers/{trainer.id}/',
            {
                'name': 'New Trainer Name',
                'login_id': 'TRN-SYNC-01',
                'password': 'NewTrainerPass@99',
                'admin_password': 'AdminEventPass@2026',
            },
            format='json',
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_res.json()['trainer']['name'], 'New Trainer Name')
        self.assertEqual(ok_res.json()['trainer']['login_id'], 'TRN-SYNC-01')

        course.refresh_from_db()
        self.assertEqual(course.trainer_name, 'New Trainer Name')

        # Trainer signs in using Login ID + new password
        self.client.force_authenticate(user=None)
        login_res = self.client.post(
            '/api/v1/auth/login/',
            {'email': 'TRN-SYNC-01', 'password': 'NewTrainerPass@99'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertEqual(login_res.json()['user']['full_name'], 'New Trainer Name')

    def test_admin_edit_student_patch_password_reset_and_permission_enforcement(self):
        """Admin Edit Student (PATCH) resets student password after admin verification and blocks TRAINER."""
        trainer = User.objects.create_user(
            email="trainer_perm_test@hamotech.com",
            full_name="Trainer Perm",
            password="TrainerPerm@123",
            role="TRAINER",
        )
        self.client.force_authenticate(user=trainer)
        trainer_res = self.client.patch(
            f'/api/v1/operations/admin/students/{self.student_user.id}/',
            {'password': 'StudentEdited@2026', 'admin_password': 'TrainerPerm@123'},
            format='json',
        )
        self.assertEqual(trainer_res.status_code, status.HTTP_403_FORBIDDEN)

        # Admin with wrong admin password -> 403
        self.client.force_authenticate(user=self.admin_user)
        bad_patch = self.client.patch(
            f'/api/v1/operations/admin/students/{self.student_user.id}/',
            {'name': 'Updated Student Name', 'password': 'StudentEdited@2026', 'admin_password': 'WrongAdminPwd'},
            format='json',
        )
        self.assertEqual(bad_patch.status_code, status.HTTP_403_FORBIDDEN)

        # Admin with valid admin password -> 200 and student logs in with updated password
        ok_patch = self.client.patch(
            f'/api/v1/operations/admin/students/{self.student_user.id}/',
            {'name': 'Updated Student Name', 'password': 'StudentEdited@2026', 'admin_password': 'AdminEventPass@2026'},
            format='json',
        )
        self.assertEqual(ok_patch.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_patch.json()['student']['name'], 'Updated Student Name')

        self.client.force_authenticate(user=None)
        login_res = self.client.post(
            '/api/v1/auth/login/',
            {'email': 'student_events@hamotechlms.in', 'password': 'StudentEdited@2026'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)




