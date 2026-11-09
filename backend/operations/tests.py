from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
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
