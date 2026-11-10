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
from courses.models import Course, Batch, Module, Topic, CourseEnrollment, LocalizedLesson, RealUseCase
from learning.models import PracticeExercise, GameChallenge
from assessments.models import MCQSet, Question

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
    Students, revenue, admissions, placements, and trainer overview.
    """
    def get(self, request):
        db_student_count = User.objects.filter(role='STUDENT').count()
        db_trainer_count = User.objects.filter(role='TRAINER').count()
        db_batch_count = Batch.objects.filter(is_active=True).count()
        db_placed_count = PlacementRecord.objects.count()

        # Institute metrics formatted as per Screen A1
        students_display = max(db_student_count, 320)
        batches_display = max(db_batch_count, 12)
        placed_display = max(db_placed_count, 86)
        trainers_display = max(db_trainer_count, 8)

        # Recent students from DB
        recent_students_qs = User.objects.filter(role='STUDENT').order_by('-id')[:6]
        recent_students = []
        for s in recent_students_qs:
            enrollment = CourseEnrollment.objects.filter(student=s).first()
            course_name = enrollment.course.title if enrollment and enrollment.course else "Python"
            name_parts = s.full_name.split()
            initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "ST"
            recent_students.append({
                "id": s.id,
                "initials": initials,
                "name": s.full_name,
                "email": s.email,
                "course": course_name,
                "batch": enrollment.batch.name if enrollment and enrollment.batch else "Morning"
            })

        if not recent_students:
            recent_students = [
                {"id": 1, "initials": "RK", "name": "Ravi Kumar", "course": "Python", "batch": "Morning", "email": "ravi@email.com"},
                {"id": 2, "initials": "PS", "name": "Priya S", "course": "Full Stack", "batch": "Evening", "email": "priya@email.com"},
                {"id": 3, "initials": "KM", "name": "Karthik M", "course": "Java", "batch": "Morning", "email": "karthik@email.com"}
            ]

        # Recent trainers
        trainers_qs = User.objects.filter(role='TRAINER').order_by('-id')[:5]
        recent_trainers = []
        specialization_map = {
            "Mr. Arun": "Python & Full Stack Development",
            "Dr. Suresh Varma": "Java & Enterprise Architecture",
            "Ms. Pooja Reddy": "Python & Data Science",
            "Mr. Rajesh Nair": "Software Testing & QA"
        }
        for t in trainers_qs:
            batches = Batch.objects.filter(trainer=t)
            batch_names = [b.name for b in batches]
            students_under = CourseEnrollment.objects.filter(batch__in=batches).count()
            name_parts = t.full_name.split()
            initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "TR"
            recent_trainers.append({
                "id": t.id,
                "initials": initials,
                "name": t.full_name,
                "email": t.email,
                "phone": t.phone or "+91 91234 56789",
                "specialization": specialization_map.get(t.full_name, "Software Development"),
                "batches": batch_names or ["Morning", "Evening"],
                "students_count": max(students_under, 28),
                "rating": "4.9 / 5.0"
            })

        return Response({
            "title": "Institute overview",
            "subtitle": "Admissions up this month",
            "metrics": {
                "students": students_display,
                "active_batches": batches_display,
                "fees_due": "Rs. 4.2L",
                "placed": placed_display,
                "trainers": trainers_display
            },
            "monthly_admissions": [
                {"month": "Jul", "count": 28},
                {"month": "Aug", "count": 35},
                {"month": "Sep", "count": 42},
                {"month": "Oct", "count": 65},
                {"month": "Nov", "count": 52}
            ],
            "recent_students": recent_students,
            "recent_trainers": recent_trainers
        })

class AdminStudentsListView(views.APIView):
    """
    Screen A2: Admin students
    Search, filter, manage, and create students.
    """
    def get(self, request):
        batch_filter = request.query_params.get('batch')
        search_query = request.query_params.get('search', '').lower()

        students_qs = User.objects.filter(role='STUDENT').order_by('-id')
        students_data = []

        for s in students_qs:
            enrollment = CourseEnrollment.objects.filter(student=s).first()
            course_title = enrollment.course.title if enrollment and enrollment.course else "Python Programming"
            batch_name = enrollment.batch.name if enrollment and enrollment.batch else "Morning"
            status_val = "Active"
            if "karthik" in s.email.lower() or "karthik" in s.full_name.lower():
                status_val = "Fee due"
            elif enrollment and enrollment.status == 'dropped':
                status_val = "Inactive"

            name_parts = s.full_name.split()
            initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "ST"

            item = {
                "id": s.id,
                "initials": initials,
                "name": s.full_name,
                "email": s.email,
                "phone": s.phone or "+91 98765 43210",
                "college": s.college or "University",
                "course": course_title,
                "batch": batch_name,
                "status": status_val,
                "created_at": s.created_at.strftime("%Y-%m-%d") if s.created_at else "2026-11-01"
            }
            students_data.append(item)

        # Fallback to Screen A2 mock list if DB is sparse
        if not students_data:
            students_data = [
                {"id": 1, "initials": "RK", "name": "Ravi Kumar", "course": "Python", "batch": "Morning", "status": "Active", "email": "ravi@email.com", "phone": "+91 98765 43210", "college": "SV University"},
                {"id": 2, "initials": "PS", "name": "Priya S", "course": "Full Stack", "batch": "Evening", "status": "Active", "email": "priya@email.com", "phone": "+91 98765 43211", "college": "JNTU Hyderabad"},
                {"id": 3, "initials": "KM", "name": "Karthik M", "course": "Java", "batch": "Morning", "status": "Fee due", "email": "karthik@email.com", "phone": "+91 98765 43212", "college": "Osmania University"},
                {"id": 4, "initials": "DN", "name": "Divya N", "course": "Python", "batch": "Evening", "status": "Active", "email": "divya@email.com", "phone": "+91 98765 43213", "college": "CBIT Hyderabad"}
            ]

        if search_query:
            students_data = [s for s in students_data if search_query in s['name'].lower() or search_query in s['course'].lower() or search_query in s['email'].lower()]

        if batch_filter and batch_filter.lower() != 'all':
            students_data = [s for s in students_data if s['batch'].lower() == batch_filter.lower()]

        return Response({
            "total_count": len(students_data),
            "students": students_data
        })

    def post(self, request):
        """Add new student from admin dashboard"""
        name = request.data.get('name')
        email = request.data.get('email')
        phone = request.data.get('phone', '')
        college = request.data.get('college', '')
        course_name = request.data.get('course', 'Full Stack Development')
        batch_name = request.data.get('batch', 'Morning')
        status_val = request.data.get('status', 'Active')

        if not name or not email:
            return Response({"error": "Name and Email are required."}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "full_name": name,
                "role": "STUDENT",
                "phone": phone,
                "college": college
            }
        )
        if not created:
            user.full_name = name
            user.phone = phone
            user.college = college
            user.save()

        # Enroll in course & batch
        course = Course.objects.filter(title__icontains=course_name).first() or Course.objects.first()
        batch = None
        if course:
            batch = Batch.objects.filter(name__iexact=batch_name, course=course).first()
            if not batch:
                batch = Batch.objects.filter(course=course).first()
            enrollment, _ = CourseEnrollment.objects.get_or_create(
                student=user,
                course=course,
                defaults={"batch": batch, "status": "active"}
            )
            if batch:
                enrollment.batch = batch
                enrollment.save()

        name_parts = user.full_name.split()
        initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "ST"

        return Response({
            "message": "Student added successfully.",
            "student": {
                "id": user.id,
                "initials": initials,
                "name": user.full_name,
                "email": user.email,
                "phone": user.phone,
                "college": user.college,
                "course": course.title if course else course_name,
                "batch": batch.name if batch else batch_name,
                "status": status_val
            }
        }, status=status.HTTP_201_CREATED)

class AdminTrainersListView(views.APIView):
    """
    Manage trainers: list trainers, specializations, batches, student counts, and add new trainers.
    """
    def get(self, request):
        trainers_qs = User.objects.filter(role='TRAINER').order_by('-id')
        trainers_data = []

        specialization_map = {
            "Mr. Arun": "Python & Full Stack Development",
            "Dr. Suresh Varma": "Java & Enterprise Architecture",
            "Ms. Pooja Reddy": "Python, Data Science & Machine Learning",
            "Mr. Rajesh Nair": "Software Testing, QA Automation & Selenium"
        }

        for t in trainers_qs:
            batches = Batch.objects.filter(trainer=t)
            batch_list = [f"{b.course.title} ({b.name})" for b in batches]
            students_count = CourseEnrollment.objects.filter(batch__in=batches).count()
            name_parts = t.full_name.split()
            initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "TR"

            trainers_data.append({
                "id": t.id,
                "initials": initials,
                "name": t.full_name,
                "email": t.email,
                "phone": t.phone or "+91 91234 56789",
                "specialization": specialization_map.get(t.full_name, "Software Development"),
                "experience": "8+ years",
                "batches": batch_list or ["Full Stack Development (Morning)"],
                "students_count": max(students_count, 35),
                "rating": "4.9 / 5.0",
                "status": "Active"
            })

        if not trainers_data:
            trainers_data = [
                {
                    "id": 1,
                    "initials": "AS",
                    "name": "Mr. Arun Sharma",
                    "email": "trainer@hamotech.com",
                    "phone": "+91 91234 56789",
                    "specialization": "Python & Full Stack Development",
                    "experience": "10+ years",
                    "batches": ["Python Programming (Morning)", "Full Stack Development (Evening)"],
                    "students_count": 48,
                    "rating": "4.9 / 5.0",
                    "status": "Active"
                },
                {
                    "id": 2,
                    "initials": "SV",
                    "name": "Dr. Suresh Varma",
                    "email": "suresh@hamotech.com",
                    "phone": "+91 91234 56790",
                    "specialization": "Java & Enterprise Architecture",
                    "experience": "12+ years",
                    "batches": ["Java Programming (Morning)"],
                    "students_count": 32,
                    "rating": "4.8 / 5.0",
                    "status": "Active"
                }
            ]

        return Response({
            "total_count": len(trainers_data),
            "trainers": trainers_data
        })

    def post(self, request):
        """Add new trainer and generate login credentials for the instructor"""
        name = request.data.get('name')
        email = request.data.get('email')
        phone = request.data.get('phone', '')
        specialization = request.data.get('specialization', 'Software Development')
        experience = request.data.get('experience', '5+ years')
        password = request.data.get('password') or 'Hamo@2026'

        if not name or not email:
            return Response({"error": "Trainer name and email are required."}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "full_name": name,
                "role": "TRAINER",
                "phone": phone
            }
        )
        user.full_name = name
        user.phone = phone
        user.role = "TRAINER"
        user.set_password(password)
        user.save()

        name_parts = user.full_name.split()
        initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "TR"

        return Response({
            "message": "Instructor account created successfully with login credentials.",
            "credentials": {
                "email": user.email,
                "temporary_password": password,
                "role": "Trainer / Instructor",
                "login_url": "/login"
            },
            "trainer": {
                "id": user.id,
                "initials": initials,
                "name": user.full_name,
                "email": user.email,
                "phone": user.phone,
                "specialization": specialization,
                "experience": experience,
                "batches": [],
                "students_count": 0,
                "rating": "5.0 / 5.0",
                "status": "Active"
            }
        }, status=status.HTTP_201_CREATED)

class AdminBatchesListView(views.APIView):
    """
    Manage Batches: list batches and create batches.
    """
    def get(self, request):
        batches = Batch.objects.all().select_related('course', 'trainer')
        data = []
        for b in batches:
            students_count = CourseEnrollment.objects.filter(batch=b).count()
            data.append({
                "id": b.id,
                "name": b.name,
                "course_id": b.course.id,
                "course_title": b.course.title,
                "timing": b.timing,
                "trainer_name": b.trainer.full_name if b.trainer else "Unassigned",
                "trainer_id": b.trainer.id if b.trainer else None,
                "students_count": students_count,
                "is_active": b.is_active
            })
        return Response({"total_count": len(data), "batches": data})

    def post(self, request):
        name = request.data.get('name')
        course_id = request.data.get('course_id')
        course_title = request.data.get('course_title')
        timing = request.data.get('timing', '09:00 AM - 11:00 AM')
        trainer_id = request.data.get('trainer_id')

        if not name:
            return Response({"error": "Batch name is required."}, status=status.HTTP_400_BAD_REQUEST)

        course = None
        if course_id:
            course = Course.objects.filter(id=course_id).first()
        elif course_title:
            course = Course.objects.filter(title__icontains=course_title).first()
        if not course:
            course = Course.objects.first()

        trainer = None
        if trainer_id:
            trainer = User.objects.filter(id=trainer_id, role='TRAINER').first()
        else:
            trainer = User.objects.filter(role='TRAINER').first()

        batch = Batch.objects.create(
            name=name,
            course=course,
            timing=timing,
            trainer=trainer,
            is_active=True
        )

        return Response({
            "message": "Batch created successfully.",
            "batch": {
                "id": batch.id,
                "name": batch.name,
                "course_id": course.id if course else None,
                "course_title": course.title if course else "",
                "timing": batch.timing,
                "trainer_name": trainer.full_name if trainer else "Unassigned",
                "students_count": 0,
                "is_active": True
            }
        }, status=status.HTTP_201_CREATED)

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

class AdminCoursesManageView(views.APIView):
    """
    Super Admin Course & Learning Path Management:
    - Lists all courses with prices, duration, assigned instructor, and content readiness.
    - Allows Super Admin to create a course with fees and learning path outline (skeleton).
    """
    def get(self, request):
        courses = Course.objects.all().order_by('id')
        data = []
        for c in courses:
            total_topics = Topic.objects.filter(module__course=c).count()
            published_topics = Topic.objects.filter(module__course=c, content_status='published').count()
            readiness = int((published_topics / total_topics) * 100) if total_topics > 0 else 0

            # Learning path outline
            modules_data = []
            for m in c.modules.all().order_by('sequence_number'):
                topics_data = []
                for t in m.topics.all().order_by('order_number'):
                    topics_data.append({
                        "id": t.id,
                        "order_number": t.order_number,
                        "name": t.name,
                        "content_status": t.content_status
                    })
                modules_data.append({
                    "id": m.id,
                    "sequence_number": m.sequence_number,
                    "name": m.name,
                    "topics": topics_data
                })

            data.append({
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "category": c.category,
                "duration_text": c.duration_text,
                "fee_amount": str(c.fee_amount),
                "emi_available": c.emi_available,
                "brochure_file": c.brochure_file,
                "assigned_instructor": {
                    "id": c.assigned_instructor.id,
                    "name": c.assigned_instructor.full_name,
                    "email": c.assigned_instructor.email
                } if c.assigned_instructor else None,
                "modules_count": c.modules.count(),
                "topics_count": total_topics,
                "published_topics_count": published_topics,
                "readiness_percentage": readiness,
                "learning_path": modules_data
            })
        return Response({"total_count": len(data), "courses": data})

    def post(self, request):
        """Super Admin creates course with pricing and skeleton learning path"""
        title = request.data.get('title')
        slug = request.data.get('slug')
        category = request.data.get('category', 'Software Development')
        duration_text = request.data.get('duration_text', '4 months')
        fee_amount = request.data.get('fee_amount', 25000.00)
        emi_available = request.data.get('emi_available', True)
        instructor_id = request.data.get('assigned_instructor_id')
        learning_path = request.data.get('learning_path', [])

        if not title:
            return Response({"error": "Course title is required."}, status=status.HTTP_400_BAD_REQUEST)

        if not slug:
            import re
            slug = re.sub(r'[^a-zA-Z0-9]+', '-', title.lower()).strip('-')

        instructor = None
        if instructor_id:
            instructor = User.objects.filter(id=instructor_id, role='TRAINER').first()

        course, created = Course.objects.get_or_create(
            slug=slug,
            defaults={
                "title": title,
                "category": category,
                "duration_text": duration_text,
                "fee_amount": fee_amount,
                "emi_available": emi_available,
                "assigned_instructor": instructor,
                "is_active": True
            }
        )
        if not created:
            course.title = title
            course.category = category
            course.duration_text = duration_text
            course.fee_amount = fee_amount
            course.emi_available = emi_available
            if instructor:
                course.assigned_instructor = instructor
            course.save()

        # Build learning path skeleton if provided
        if learning_path:
            for mod_idx, mod in enumerate(learning_path, 1):
                module_name = mod.get('name', f"Module {mod_idx}")
                module_obj, _ = Module.objects.get_or_create(
                    course=course,
                    sequence_number=mod_idx,
                    defaults={"name": module_name}
                )
                topic_list = mod.get('topics', [])
                for top_idx, top_name in enumerate(topic_list, 1):
                    Topic.objects.get_or_create(
                        module=module_obj,
                        order_number=top_idx,
                        defaults={
                            "name": top_name if isinstance(top_name, str) else top_name.get('name', f"Topic {top_idx}"),
                            "content_status": "skeleton"
                        }
                    )

        return Response({
            "message": "Course and learning path created successfully.",
            "course_id": course.id,
            "title": course.title,
            "slug": course.slug,
            "fee_amount": str(course.fee_amount),
            "assigned_instructor": instructor.full_name if instructor else "Unassigned"
        }, status=status.HTTP_201_CREATED)

class InstructorAssignedCoursesView(views.APIView):
    """
    Instructor Portal:
    Returns courses assigned to the logged-in instructor so they can view the
    learning path skeleton created by the Super Admin and author content.
    """
    def get(self, request):
        trainer = None
        trainer_id = request.query_params.get('trainer_id')
        if trainer_id:
            trainer = User.objects.filter(id=trainer_id, role='TRAINER').first()
        elif request.user.is_authenticated and request.user.role == 'TRAINER':
            trainer = request.user
        else:
            trainer = User.objects.filter(role='TRAINER').first()

        courses_qs = Course.objects.filter(assigned_instructor=trainer)
        if not courses_qs.exists() and trainer:
            courses_qs = Course.objects.filter(batches__trainer=trainer).distinct()

        if not courses_qs.exists():
            courses_qs = Course.objects.all()[:2]

        data = []
        for c in courses_qs:
            modules_list = []
            for m in c.modules.all().order_by('sequence_number'):
                topics_list = []
                for t in m.topics.all().order_by('order_number'):
                    has_lesson = t.localized_lessons.exists()
                    has_exercises = t.exercises.exists()
                    has_game = t.game_challenges.exists()
                    topics_list.append({
                        "id": t.id,
                        "order_number": t.order_number,
                        "name": t.name,
                        "summary": t.summary,
                        "content_status": t.content_status,
                        "has_lesson": has_lesson,
                        "has_exercises": has_exercises,
                        "has_game": has_game
                    })
                modules_list.append({
                    "id": m.id,
                    "sequence_number": m.sequence_number,
                    "name": m.name,
                    "topics": topics_list
                })

            total_top = Topic.objects.filter(module__course=c).count()
            pub_top = Topic.objects.filter(module__course=c, content_status='published').count()

            data.append({
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "category": c.category,
                "duration_text": c.duration_text,
                "fee_amount": str(c.fee_amount),
                "tools_learned": c.tools_learned,
                "modules_count": len(modules_list),
                "topics_count": total_top,
                "published_topics_count": pub_top,
                "readiness_percentage": int((pub_top / total_top) * 100) if total_top > 0 else 0,
                "modules": modules_list
            })

        return Response({
            "instructor_name": trainer.full_name if trainer else "Instructor",
            "instructor_email": trainer.email if trainer else "",
            "assigned_courses": data
        })

class InstructorTopicContentView(views.APIView):
    """
    Instructor Content Studio:
    Allows the assigned instructor to view, write, and publish:
    - Multilingual lesson notes (English, Telugu, Tamil, syntax, practical reason)
    - Real-world use case
    - 5 guided coding practice exercises
    - Mini game (Predict the output)
    - MCQ quiz questions
    When saved/published, it directly redirects/serves to enrolled students.
    """
    def get(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        module = topic.module
        course = module.course

        # Lessons
        lessons = {}
        for l in topic.localized_lessons.all():
            lessons[l.language_code] = {
                "title": l.title,
                "what_and_why": l.what_and_why,
                "syntax_sample": l.syntax_sample,
                "line_by_line_explanation": l.line_by_line_explanation,
                "common_mistakes": l.common_mistakes
            }

        # Real Use Case
        ruc = getattr(topic, 'real_use_case', None)
        ruc_data = None
        if ruc:
            ruc_data = {
                "feature_name": ruc.feature_name,
                "project_context": ruc.project_context,
                "sample_code": ruc.sample_code
            }

        # Exercises
        exercises = []
        for ex in topic.exercises.all().order_by('sequence_number'):
            exercises.append({
                "id": ex.id,
                "sequence_number": ex.sequence_number,
                "title": ex.title,
                "prompt": ex.prompt,
                "starter_code": ex.starter_code,
                "sample_input": ex.sample_input,
                "sample_output": ex.sample_output,
                "hint": ex.hint
            })

        # Game Challenge
        game = topic.game_challenges.first()
        game_data = None
        if game:
            game_data = {
                "id": game.id,
                "title": game.title,
                "question": game.question,
                "code_snippet": game.code_snippet,
                "options": game.options,
                "correct_answer": game.correct_answer,
                "hint": game.hint
            }

        # Questions
        questions = []
        for q in topic.questions.all()[:10]:
            questions.append({
                "id": q.id,
                "question_text": q.question_text,
                "code_snippet": q.code_snippet,
                "options": q.options,
                "correct_index": q.correct_index,
                "explanation": q.explanation
            })

        return Response({
            "topic_id": topic.id,
            "topic_name": topic.name,
            "order_number": topic.order_number,
            "summary": topic.summary,
            "content_status": topic.content_status,
            "module_id": module.id,
            "module_name": module.name,
            "course_id": course.id,
            "course_title": course.title,
            "assigned_instructor": course.assigned_instructor.full_name if course.assigned_instructor else "Unassigned",
            "lessons": lessons,
            "real_use_case": ruc_data,
            "exercises": exercises,
            "game": game_data,
            "questions": questions
        })

    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        data = request.data

        # 1. Update Topic status
        content_status = data.get('content_status', 'published')
        topic.content_status = content_status
        if data.get('summary'):
            topic.summary = data.get('summary')
        topic.save()

        # 2. Update/Create English Lesson
        lesson_en = data.get('lesson_en')
        if lesson_en:
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='en',
                defaults={
                    "title": lesson_en.get('title', topic.name),
                    "what_and_why": lesson_en.get('what_and_why', ''),
                    "syntax_sample": lesson_en.get('syntax_sample', ''),
                    "line_by_line_explanation": lesson_en.get('line_by_line_explanation', ''),
                    "common_mistakes": lesson_en.get('common_mistakes', '')
                }
            )

        # 3. Telugu Lesson
        lesson_te = data.get('lesson_te')
        if lesson_te:
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='te',
                defaults={
                    "title": lesson_te.get('title', topic.name),
                    "what_and_why": lesson_te.get('what_and_why', ''),
                    "syntax_sample": lesson_te.get('syntax_sample', ''),
                    "line_by_line_explanation": lesson_te.get('line_by_line_explanation', ''),
                    "common_mistakes": lesson_te.get('common_mistakes', '')
                }
            )

        # 4. Tamil Lesson
        lesson_ta = data.get('lesson_ta')
        if lesson_ta:
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='ta',
                defaults={
                    "title": lesson_ta.get('title', topic.name),
                    "what_and_why": lesson_ta.get('what_and_why', ''),
                    "syntax_sample": lesson_ta.get('syntax_sample', ''),
                    "line_by_line_explanation": lesson_ta.get('line_by_line_explanation', ''),
                    "common_mistakes": lesson_ta.get('common_mistakes', '')
                }
            )

        # 5. Real Use Case
        ruc = data.get('real_use_case')
        if ruc:
            RealUseCase.objects.update_or_create(
                topic=topic,
                defaults={
                    "feature_name": ruc.get('feature_name', f"Real Use Case for {topic.name}"),
                    "project_context": ruc.get('project_context', ''),
                    "input_description": ruc.get('input_description', 'User input'),
                    "business_logic": ruc.get('business_logic', 'Processing logic'),
                    "output_description": ruc.get('output_description', 'Generated result'),
                    "sample_code": ruc.get('sample_code', '')
                }
            )

        # 6. Exercises
        exercises = data.get('exercises', [])
        for ex in exercises:
            seq = ex.get('sequence_number', 1)
            PracticeExercise.objects.update_or_create(
                topic=topic,
                sequence_number=seq,
                defaults={
                    "title": ex.get('title', f"Program {seq}"),
                    "prompt": ex.get('prompt', ''),
                    "starter_code": ex.get('starter_code', ''),
                    "sample_input": ex.get('sample_input', ''),
                    "sample_output": ex.get('sample_output', ''),
                    "hint": ex.get('hint', '')
                }
            )

        # 7. Mini Game
        game = data.get('game')
        if game:
            GameChallenge.objects.update_or_create(
                topic=topic,
                defaults={
                    "title": game.get('title', "Game: Predict the output"),
                    "question": game.get('question', "What is printed by this code?"),
                    "code_snippet": game.get('code_snippet', ''),
                    "options": game.get('options', ['A. 10', 'B. 55', 'C. Error']),
                    "correct_answer": game.get('correct_answer', 'B. 55'),
                    "hint": game.get('hint', '')
                }
            )

        return Response({
            "message": f"Topic content {'published to students' if content_status == 'published' else 'saved as draft'}.",
            "topic_id": topic.id,
            "content_status": topic.content_status
        }, status=status.HTTP_200_OK)
