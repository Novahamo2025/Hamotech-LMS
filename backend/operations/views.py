from rest_framework import status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import (
    FeeRecord, FeeInstalment, Certificate, Assignment,
    PlacementRecord, ContactEnquiry, InstituteProfile
)
from .serializers import (
    FeeRecordSerializer, CertificateSerializer, AssignmentSerializer,
    PlacementRecordSerializer, ContactEnquirySerializer
)
from accounts.models import User
from courses.models import Course, Batch, Module, Topic

def get_current_user(request):
    if request.user.is_authenticated:
        return request.user
    student_id = request.headers.get('X-Student-Id') or request.query_params.get('student_id')
    if student_id:
        return User.objects.filter(id=student_id).first()
    return User.objects.filter(role='STUDENT').first()

class StudentDashboardView(views.APIView):
    """
    Screen S19: Student dashboard
    Greeting, progress ring, today plan, and rank.
    """
    def get(self, request):
        student = get_current_user(request)
        name = student.full_name.split()[0] if student else "Ravi"

        return Response({
            "greeting": f"Good morning, {name}",
            "headline": "You are 62% through Module 1. Finish topic 1.2 today.",
            "cta_resume_topic": {
                "label": "Resume topic 1.2",
                "topic_id": 2,
                "module_id": 1
            },
            "cta_syllabus": {
                "label": "View syllabus",
                "course_id": 1
            },
            "stats": {
                "topics_done": "4 / 6",
                "programs_solved": "19 / 30",
                "streak": f"{student.streak_days if student else 7} days",
                "batch_rank": f"#{student.batch_rank if student else 7}"
            },
            "module_progress_card": {
                "title": "Module 1 progress",
                "percentage": 62,
                "unlock_note": "Score 70+ and finish the live project to unlock Module 2."
            },
            "today_plan": [
                {"title": "Topic 1.2 tutorial", "status": "Pending"},
                {"title": "Program 2 and 3", "status": "Pending"},
                {"title": "Class at 6:30 PM", "status": "Live"}
            ],
            "weekly_activity": [
                {"day": "Mon", "value": 45},
                {"day": "Tue", "value": 60},
                {"day": "Wed", "value": 35},
                {"day": "Thu", "value": 85},
                {"day": "Fri", "value": 100},
                {"day": "Sat", "value": 50},
                {"day": "Sun", "value": 20}
            ]
        })

class StudentAssignmentsView(views.APIView):
    """
    Screen S20: Assignments
    Assignment list with status, trainer feedback, and submit form.
    """
    def get(self, request):
        student = get_current_user(request)
        return Response({
            "due_this_week": [
                {"id": 1, "title": "Student result report", "due_date": "Due 20 Nov", "status": "due"},
                {"id": 2, "title": "String practice set", "due_date": "Submitted", "status": "submitted"},
                {"id": 3, "title": "Loops worksheet", "due_date": "Graded 8/10", "status": "graded", "score": "8/10"}
            ],
            "latest_feedback": {
                "reviewer": "AR",
                "comment": "Good logic. Add checks for marks above 100.",
                "grade": "8/10"
            }
        })

    def post(self, request):
        """Submit assignment"""
        return Response({"message": "Assignment submitted successfully."})

class StudentLeaderboardView(views.APIView):
    """
    Screen S22: Leaderboard
    Batch ranking with top three podium and student's current position.
    """
    def get(self, request):
        student = get_current_user(request)
        return Response({
            "batch_title": "Batch ranking this month",
            "podium": [
                {"rank": 1, "name": "Priya S", "initials": "PS", "points": "2,450 pts", "highlight": True},
                {"rank": 2, "name": "Karthik M", "initials": "KM", "points": "2,310 pts", "highlight": False},
                {"rank": 3, "name": "Divya N", "initials": "DN", "points": "2,200 pts", "highlight": False}
            ],
            "rankings": [
                {"rank": 1, "name": "Priya S", "initials": "PS", "points": "2,450", "is_user": False},
                {"rank": 2, "name": "Karthik M", "initials": "KM", "points": "2,310", "is_user": False},
                {"rank": 3, "name": "Divya N", "initials": "DN", "points": "2,200", "is_user": False},
                {"rank": 4, "name": f"{student.full_name if student else 'Ravi Kumar'} (you)", "initials": "RK", "points": "1,980", "is_user": True}
            ]
        })

class StudentCertificatesView(views.APIView):
    """
    Screen S23: Certificates
    Earned certificate preview and download.
    """
    def get(self, request):
        student = get_current_user(request)
        return Response({
            "certificate_preview": {
                "organization": "Hamotech IT Solutions",
                "student_name": student.full_name if student else "Ravi Kumar",
                "title": "Certificate of completion",
                "details": "has completed Python Programming - Module 1",
                "certificate_id": "HAMO-PY-2026-098"
            },
            "your_certificates": [
                {"name": "Module 1 · Python", "status": "Earned", "color": "green"},
                {"name": "Module 2 · Python", "status": "Locked", "color": "gray"}
            ]
        })

class StudentFeesView(views.APIView):
    """
    Screen S24: Fees and payments
    Fee summary, instalments, and receipts.
    """
    def get(self, request):
        return Response({
            "course_title": "Python Programming",
            "paid_percentage": 60,
            "paid_amount": "Rs. 15,000",
            "total_fee": "Rs. 25,000",
            "next_instalment": {
                "amount": "Rs. 5,000",
                "due_date": "Due 05 Dec"
            },
            "instalment_plan": [
                {"name": "Instalment 1 · Nov", "status": "Paid", "color": "green", "receipt": "PDF"},
                {"name": "Instalment 2 · Dec", "status": "Due", "color": "red", "receipt": "PDF"},
                {"name": "Instalment 3 · Jan", "status": "Upcoming", "color": "gray", "receipt": None}
            ]
        })

class TrainerDashboardView(views.APIView):
    """
    Screen T1: Trainer dashboard
    Classes, pending reviews, and batch performance.
    """
    def get(self, request):
        return Response({
            "greeting": "Welcome, Mr. Arun",
            "subtitle": "3 classes today · 12 submissions waiting",
            "metrics": {
                "batches": 4,
                "open_doubts": 9,
                "to_evaluate": 12,
                "avg_attendance": "86%"
            },
            "batch_performance": [
                {"name": "Batch A", "score": 75},
                {"name": "Batch B", "score": 85},
                {"name": "Batch C", "score": 68},
                {"name": "Batch D", "score": 92}
            ],
            "open_doubts": [
                {"id": 1, "topic": "Recursion depth error", "time": "2h ago"},
                {"id": 2, "topic": "Tuple vs list", "time": "5h ago"},
                {"id": 3, "topic": "Input conversion", "time": "1d ago"}
            ]
        })

class AdminDashboardView(views.APIView):
    """
    Screen A1: Admin dashboard
    Students, revenue, admissions, and placements.
    """
    def get(self, request):
        return Response({
            "title": "Institute overview",
            "subtitle": "Admissions up this month",
            "metrics": {
                "students": 320,
                "active_batches": 12,
                "fees_due": "Rs. 4.2L",
                "placed": 86
            },
            "monthly_admissions": [
                {"month": "Jul", "count": 28},
                {"month": "Aug", "count": 35},
                {"month": "Sep", "count": 42},
                {"month": "Oct", "count": 65},
                {"month": "Nov", "count": 52}
            ],
            "recent_students": [
                {"initials": "RK", "name": "Ravi K", "course": "Python"},
                {"initials": "PS", "name": "Priya S", "course": "Full Stack"},
                {"initials": "KM", "name": "Karthik M", "course": "Java"}
            ]
        })

class AdminStudentsListView(views.APIView):
    """
    Screen A2: Admin students
    Search, filter, and manage students.
    """
    def get(self, request):
        batch_filter = request.query_params.get('batch')
        search_query = request.query_params.get('search', '').lower()

        students = [
            {"id": 1, "initials": "RK", "name": "Ravi Kumar", "course": "Python", "batch": "Morning", "status": "Active"},
            {"id": 2, "initials": "PS", "name": "Priya S", "course": "Full Stack", "batch": "Evening", "status": "Active"},
            {"id": 3, "initials": "KM", "name": "Karthik M", "course": "Java", "batch": "Morning", "status": "Fee due"},
            {"id": 4, "initials": "DN", "name": "Divya N", "course": "Python", "batch": "Evening", "status": "Active"}
        ]

        if search_query:
            students = [s for s in students if search_query in s['name'].lower() or search_query in s['course'].lower()]

        if batch_filter:
            students = [s for s in students if s['batch'].lower() == batch_filter.lower()]

        return Response({
            "total_count": len(students),
            "students": students
        })

class AdminCourseBuilderView(views.APIView):
    """
    Screen A3: Admin course builder
    Course, module, and topic structure editor.
    """
    def get(self, request, course_id=1):
        return Response({
            "course_title": "Python Programming",
            "breadcrumb": "Course > Module > Topic",
            "structure": [
                {"id": 1, "name": "Module 1 · Basics", "action": "Edit"},
                {"id": 11, "name": "1.1 Variables", "status": "Published"},
                {"id": 12, "name": "1.2 Input and output", "status": "Draft"},
                {"id": 2, "name": "Module 2 · Control flow", "action": "Edit"}
            ],
            "current_topic": {
                "title": "Input and output",
                "languages": ["English", "Telugu", "Tamil"],
                "programs_5_status": "Added",
                "mini_game_status": "Added",
                "recording_link": "Add"
            }
        })

    def post(self, request, course_id=1):
        """Publish topic/module changes."""
        return Response({"message": "Curriculum changes published successfully!"})

STUDENT_METADATA = {
    "Karthik M": {"image": "/assets/students/karthik.jpg", "company_logo": "/assets/companies/wipro.svg", "batch": "Full Stack 2025"},
    "Priya S": {"image": "/assets/students/priya.jpg", "company_logo": "/assets/companies/tcs.svg", "batch": "Python 2025"},
    "Ravi Kumar": {"image": "/assets/students/ravi.jpg", "company_logo": "/assets/companies/infosys.svg", "batch": "Full Stack 2025"},
    "Ananya Sharma": {"image": "/assets/students/ananya.jpg", "company_logo": "/assets/companies/accenture.svg", "batch": "Java 2025"},
    "Rahul Verma": {"image": "/assets/students/rahul.jpg", "company_logo": "/assets/companies/capgemini.svg", "batch": "Java 2025"},
    "Sneha Reddy": {"image": "/assets/students/sneha.jpg", "company_logo": "/assets/companies/cognizant.svg", "batch": "Testing 2025"},
}

class PublicWebsiteDataView(views.APIView):
    """
    Screens W1 & W3: Public website stats, hero, and placements.
    """
    def get(self, request):
        profile = InstituteProfile.objects.first()
        brand_name = profile.company_name if profile else "HAMOTECH IT Solutions"
        tagline = profile.tagline if profile else "Software Training and Coaching Institute"

        COURSE_METADATA = {
            "python-programming": {
                "image": "/assets/courses/python.jpg",
                "badge": "Bestseller",
                "rating": "4.9",
                "students_count": "1,450+",
                "skills": ["Python 3", "Django", "PostgreSQL", "REST API"],
                "level": "Beginner to Advanced",
                "tagline": "Master Python, OOP, Django REST Framework and real database projects."
            },
            "full-stack-development": {
                "image": "/assets/courses/fullstack.jpg",
                "badge": "Highest Placement",
                "rating": "4.9",
                "students_count": "2,100+",
                "skills": ["React 19", "Node.js", "Express", "MongoDB", "Tailwind"],
                "level": "Job Ready Track",
                "tagline": "End-to-end full stack web applications with modern frontend and scalable backends."
            },
            "java-programming": {
                "image": "/assets/courses/java.jpg",
                "badge": "Enterprise Pick",
                "rating": "4.8",
                "students_count": "980+",
                "skills": ["Java 21", "Spring Boot", "Hibernate", "Microservices"],
                "level": "Intermediate",
                "tagline": "Enterprise Java systems, microservices architecture and cloud-ready APIs."
            },
            "software-testing": {
                "image": "/assets/courses/testing.jpg",
                "badge": "Fastest Hiring",
                "rating": "4.8",
                "students_count": "820+",
                "skills": ["Manual QA", "Selenium", "Postman API", "JIRA"],
                "level": "Beginner Friendly",
                "tagline": "Automation test suites, Selenium WebDriver, API testing and defect life cycle."
            },
        }

        courses = Course.objects.filter(is_active=True, is_popular=True).order_by('id')
        popular_courses_data = []
        for c in courses:
            meta = COURSE_METADATA.get(c.slug, {
                "image": f"/assets/courses/{c.slug}.jpg",
                "badge": "Trending",
                "rating": "4.8",
                "students_count": "500+",
                "skills": ["Software Engineering"],
                "level": "All Levels",
                "tagline": "Comprehensive hands-on training with mentor feedback."
            })
            popular_courses_data.append({
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "duration": c.duration_text,
                "icon_letter": c.icon_letter,
                "color": "red",
                "image": meta["image"],
                "badge": meta["badge"],
                "rating": meta["rating"],
                "students_count": meta["students_count"],
                "skills": meta["skills"],
                "level": meta["level"],
                "tagline": meta["tagline"],
            })

        placements_records = PlacementRecord.objects.all()[:6]
        recent_placed = [
            {
                "id": p.id,
                "name": p.student_name,
                "company": p.company,
                "package": p.lpa_package,
                "initials": p.avatar_initials,
                "role": p.role,
                "image": STUDENT_METADATA.get(p.student_name, {}).get("image", "/assets/students/karthik.jpg"),
                "company_logo": STUDENT_METADATA.get(p.student_name, {}).get("company_logo", ""),
                "batch": STUDENT_METADATA.get(p.student_name, {}).get("batch", "Cohort 2025"),
            }
            for p in placements_records
        ]

        hiring_partners = profile.hiring_partners_list if (profile and profile.hiring_partners_list) else [
            "TCS", "Infosys", "Wipro", "Cognizant", "HCL", "Accenture"
        ]

        return Response({
            "brand": brand_name,
            "tagline": tagline,
            "hero": {
                "badge": profile.badge_text if profile else "Software training and coaching",
                "title": profile.hero_title if profile else "Learn. Build. Get hired.",
                "subtitle": profile.hero_subtitle if profile else "Live classes, real projects, mentor support and placement training."
            },
            "trust_stats": {
                "students_trained": profile.students_trained if profile else "500+",
                "hiring_partners": profile.hiring_partners_count if profile else "50+",
                "placement_rate": profile.placement_rate if profile else "90%",
                "years_experience": profile.years_experience if profile else "8+"
            },
            "trust_stats_items": [
                {"key": "students", "letter": "S", "label": "Students trained", "value": profile.students_trained if profile else "[500+]"},
                {"key": "partners", "letter": "H", "label": "Hiring partners", "value": profile.hiring_partners_count if profile else "[50+]"},
                {"key": "rate", "letter": "P", "label": "Placement rate", "value": profile.placement_rate if profile else "[90%]"},
                {"key": "experience", "letter": "Y", "label": "Years of experience", "value": profile.years_experience if profile else "[8+]"}
            ],
            "popular_courses": popular_courses_data,
            "placements": {
                "highest_package": profile.highest_package if profile else "Rs. 12 LPA",
                "placement_rate": profile.placement_rate if profile else "90%",
                "companies_visited": profile.companies_visited if profile else "50+",
                "recent_placed": recent_placed,
                "hiring_partners": hiring_partners
            }
        })

class PublicPlacementsPageView(views.APIView):
    """
    Screen W3: Placements page.
    Placement results, recent offers, and hiring partners.
    """
    def get(self, request):
        profile = InstituteProfile.objects.first()
        placements_records = PlacementRecord.objects.all().order_by('-id')
        
        return Response({
            "title": "Placements that change careers",
            "stats": {
                "placement_rate": profile.placement_rate if profile else "90%",
                "highest_package": profile.highest_package if profile else "Rs. 12 LPA",
                "companies_visited": profile.companies_visited if profile else "50+"
            },
            "recently_placed": [
                {
                    "id": p.id,
                    "name": p.student_name,
                    "company": p.company,
                    "package": p.lpa_package,
                    "role": p.role,
                    "initials": p.avatar_initials,
                    "image": STUDENT_METADATA.get(p.student_name, {}).get("image", "/assets/students/karthik.jpg"),
                    "company_logo": STUDENT_METADATA.get(p.student_name, {}).get("company_logo", ""),
                    "batch": STUDENT_METADATA.get(p.student_name, {}).get("batch", "Cohort 2025"),
                }
                for p in placements_records
            ],
            "hiring_partners": profile.hiring_partners_list if (profile and profile.hiring_partners_list) else [
                "TCS", "Infosys", "Wipro", "Cognizant", "HCL", "Accenture", "Tech Mahindra", "Capgemini"
            ]
        })

class PublicContactPageView(views.APIView):
    """
    Screen W4: Contact page (GET contact info + POST send enquiry).
    """
    def get(self, request):
        profile = InstituteProfile.objects.first()
        available_courses = Course.objects.filter(is_active=True).values('id', 'title', 'slug')

        return Response({
            "title": "Talk to us",
            "address": profile.address if profile else "Plot 42, Hitech City Main Road, Madhapur, Hyderabad, Telangana 500081",
            "phone": profile.phone if profile else "+91 98765 43210 / 040-23456789",
            "email": profile.email if profile else "admissions@hamotech.com",
            "map_location_url": profile.map_location_url if profile else "https://maps.google.com/?q=Hitech+City+Hyderabad",
            "courses_options": list(available_courses)
        })

    def post(self, request):
        serializer = ContactEnquirySerializer(data=request.data)
        if serializer.is_valid():
            enquiry = serializer.save()
            return Response({
                "message": "Thank you! Our counseling team will call you within 2 hours to confirm your demo session.",
                "enquiry_id": enquiry.id,
                "status": "success",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PublicContactEnquiryView(views.APIView):
    """
    Backwards-compatible legacy route for Contact enquiry.
    """
    def post(self, request):
        view = PublicContactPageView()
        return view.post(request)
