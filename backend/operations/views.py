from rest_framework import status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Sum
from django.utils import timezone
import datetime
from .models import (
    FeeRecord, FeeInstalment, Certificate, Assignment,
    PlacementRecord, ContactEnquiry, InstituteProfile, EventEnrollment
)
from .serializers import (
    FeeRecordSerializer, CertificateSerializer, AssignmentSerializer,
    PlacementRecordSerializer, ContactEnquirySerializer,
    AdminContactEnquiryUpdateSerializer, InstituteProfileSerializer
)
from accounts.models import User
from accounts.permissions import IsLMSAdmin, IsTrainerOrAdmin
from courses.models import Course, Batch, Module, Topic, CourseEnrollment, LocalizedLesson, RealUseCase
from learning.models import PracticeExercise, GameChallenge, ModuleProgress, TopicProgress
from assessments.models import MCQSet, Question, PracticeAttempt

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
    Classes, pending reviews, batch performance, and live student cohort count.
    """
    permission_classes = [IsTrainerOrAdmin]

    def get(self, request):
        trainer = None
        if request.user.is_authenticated and request.user.role == 'TRAINER':
            trainer = request.user
        else:
            trainer = User.objects.filter(role='TRAINER').first()

        trainer_name = trainer.full_name if trainer else "Mr. Arun"
        assigned_courses = Course.objects.filter(assigned_instructor=trainer)
        if not assigned_courses.exists() and trainer:
            assigned_courses = Course.objects.filter(batches__trainer=trainer).distinct()
        if not assigned_courses.exists():
            assigned_courses = Course.objects.all()[:2]

        enrolled_students_count = CourseEnrollment.objects.filter(course__in=assigned_courses, status='active').values('student').distinct().count()
        batches_count = Batch.objects.filter(trainer=trainer).count() or assigned_courses.count()

        return Response({
            "greeting": f"Welcome, {trainer_name}",
            "subtitle": f"{assigned_courses.count()} allocated courses · {enrolled_students_count} active students",
            "metrics": {
                "batches": batches_count,
                "students": enrolled_students_count,
                "courses": assigned_courses.count(),
                "open_doubts": 9,
                "to_evaluate": 12,
                "avg_attendance": "94%"
            },
            "batch_performance": [
                {"name": "Batch A (Morning)", "score": 88},
                {"name": "Batch B (Evening)", "score": 82},
                {"name": "Batch C (Weekend)", "score": 91}
            ],
            "open_doubts": [
                {"id": 1, "topic": "Recursion depth error", "time": "2h ago"},
                {"id": 2, "topic": "Tuple vs list", "time": "5h ago"},
                {"id": 3, "topic": "Input conversion", "time": "1d ago"}
            ]
        })

class AdminDashboardView(views.APIView):
    """
    Hamotech LMS Super Admin Dashboard:
    Live counts, admissions trend, students, registrations, enrollments, demo requests, and trainers.
    """
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        students_count = User.objects.filter(role='STUDENT').count()
        trainers_count = User.objects.filter(role='TRAINER').count()
        courses_count = Course.objects.filter(is_active=True).count()
        batches_count = Batch.objects.filter(is_active=True).count()
        enrollments_count = CourseEnrollment.objects.filter(status='active').count()
        enquiries_total = ContactEnquiry.objects.count()
        enquiries_new = ContactEnquiry.objects.filter(status='new').count()
        placed_count = PlacementRecord.objects.count()

        # Calculate real due fees from FeeRecord (total_fee - paid_amount)
        fee_totals = FeeRecord.objects.aggregate(
            total=Sum('total_fee'),
            paid=Sum('paid_amount')
        )
        total_fee = float(fee_totals['total'] or 0)
        paid_fee = float(fee_totals['paid'] or 0)
        due_amount = max(total_fee - paid_fee, 0.0)
        if due_amount >= 100000:
            fees_due_display = f"Rs. {due_amount / 100000:.1f}L"
        elif due_amount > 0:
            fees_due_display = f"Rs. {int(round(due_amount)):,}"
        else:
            fees_due_display = "Rs. 0"

        # Monthly admissions for the last 5 months from real student records
        now = timezone.now()
        monthly_admissions = []
        for offset in range(4, -1, -1):
            month_num = (now.month - 1 - offset) % 12 + 1
            year_num = now.year + ((now.month - 1 - offset) // 12)
            month_date = datetime.date(year_num, month_num, 1)
            count = User.objects.filter(
                role='STUDENT',
                created_at__year=year_num,
                created_at__month=month_num
            ).count()
            monthly_admissions.append({
                "month": month_date.strftime("%b"),
                "count": count
            })

        # Recent students from DB
        recent_students_qs = User.objects.filter(role='STUDENT').order_by('-id')[:6]
        recent_students = []
        for s in recent_students_qs:
            enrollment = CourseEnrollment.objects.filter(student=s).select_related(
                'course', 'batch', 'course__assigned_instructor', 'batch__trainer'
            ).first()
            course_name = enrollment.course.title if enrollment and enrollment.course else "Registered (Not Enrolled)"
            inst = None
            if enrollment and enrollment.course:
                inst = enrollment.course.assigned_instructor or (enrollment.batch.trainer if enrollment.batch else None)
            inst_name = inst.full_name if inst else (enrollment.course.trainer_name if enrollment and enrollment.course else "Mr. Arun Kumar")
            name_parts = s.full_name.split()
            initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "ST"
            recent_students.append({
                "id": s.id,
                "initials": initials,
                "name": s.full_name,
                "email": s.email,
                "phone": s.phone or "",
                "course": course_name,
                "batch": enrollment.batch.name if enrollment and enrollment.batch else "Unassigned",
                "batch_timing": enrollment.batch.timing if enrollment and enrollment.batch else "",
                "assigned_instructor_name": inst_name if enrollment else "Not Assigned",
                "created_at": s.created_at.strftime("%Y-%m-%d") if s.created_at else "",
            })

        # Recent trainers from DB
        trainers_qs = User.objects.filter(role='TRAINER').order_by('-id')[:5]
        recent_trainers = []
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
                "phone": t.phone or "",
                "specialization": t.specialization or "Software Development",
                "experience": t.experience or "5+ years",
                "batches": batch_names,
                "students_count": students_under,
                "rating": "4.9 / 5.0"
            })

        # Recent demo/contact enquiries
        recent_enquiries = list(
            ContactEnquiry.objects.all()[:5].values(
                'id', 'name', 'mobile', 'course_interested', 'status', 'follow_up_notes', 'created_at'
            )
        )
        for enq in recent_enquiries:
            if enq['created_at']:
                enq['created_at'] = enq['created_at'].strftime("%Y-%m-%d %H:%M")

        return Response({
            "title": "Hamotech LMS Admin Dashboard",
            "subtitle": "Live database summary",
            "metrics": {
                "students": students_count,
                "trainers": trainers_count,
                "courses": courses_count,
                "active_batches": batches_count,
                "enrollments": enrollments_count,
                "enquiries_new": enquiries_new,
                "enquiries_total": enquiries_total,
                "fees_due": fees_due_display,
                "placed": placed_count,
            },
            "monthly_admissions": monthly_admissions,
            "recent_students": recent_students,
            "recent_trainers": recent_trainers,
            "recent_enquiries": recent_enquiries,
        })

def _get_student_course_progress(student, course):
    total_topics = Topic.objects.filter(module__course=course).count()
    completed_topics = TopicProgress.objects.filter(
        student=student, topic__module__course=course, is_completed=True
    ).count()
    progress_pct = int((completed_topics / total_topics) * 100) if total_topics > 0 else 0
    best_attempt = PracticeAttempt.objects.filter(
        student=student, mcq_set__module__course=course
    ).order_by('-score').first()
    return {
        "completed_topics": completed_topics,
        "total_topics": total_topics,
        "progress_percentage": progress_pct,
        "quiz_best_score": best_attempt.score if best_attempt else None,
    }


def _serialize_admin_student(s):
    enrollments = CourseEnrollment.objects.filter(student=s).select_related(
        'course', 'batch', 'course__assigned_instructor', 'batch__trainer'
    ).order_by('-enrolled_at')
    first_enr = enrollments.first()
    course_title = first_enr.course.title if first_enr and first_enr.course else "Not Enrolled"
    batch_name = first_enr.batch.name if first_enr and first_enr.batch else "Unassigned"
    batch_timing = first_enr.batch.timing if first_enr and first_enr.batch else ""

    enrolled_courses = []
    total_completed_sum = 0
    total_topics_sum = 0
    best_quiz_overall = None

    for enr in enrollments:
        c = enr.course
        instructor = c.assigned_instructor or (enr.batch.trainer if enr.batch else None)
        inst_name = instructor.full_name if instructor else (c.trainer_name or "Mr. Arun Kumar")
        inst_email = instructor.email if instructor else "trainer@hamotech.com"
        inst_phone = getattr(instructor, 'phone', '') if instructor else ""
        inst_spec = getattr(instructor, 'specialization', 'Software Development') if instructor else "Software Development"
        prog = _get_student_course_progress(s, c)
        total_completed_sum += prog["completed_topics"]
        total_topics_sum += prog["total_topics"]
        if prog["quiz_best_score"] is not None:
            if best_quiz_overall is None or prog["quiz_best_score"] > best_quiz_overall:
                best_quiz_overall = prog["quiz_best_score"]

        enrolled_courses.append({
            "id": c.id,
            "enrollment_id": enr.id,
            "course_title": c.title,
            "course_slug": c.slug,
            "batch_id": enr.batch.id if enr.batch else None,
            "batch_name": enr.batch.name if enr.batch else "Unassigned",
            "batch_timing": enr.batch.timing if enr.batch else "",
            "status": enr.status,
            "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d %H:%M") if enr.enrolled_at else "",
            "completed_topics": prog["completed_topics"],
            "total_topics": prog["total_topics"],
            "progress_percentage": prog["progress_percentage"],
            "quiz_best_score": prog["quiz_best_score"],
            "assigned_instructor": {
                "id": instructor.id if instructor else None,
                "name": inst_name,
                "email": inst_email,
                "phone": inst_phone,
                "specialization": inst_spec,
            }
        })

    primary_inst = None
    if first_enr and first_enr.course:
        primary_inst = first_enr.course.assigned_instructor or (first_enr.batch.trainer if first_enr.batch else None)

    primary_inst_name = primary_inst.full_name if primary_inst else (
        first_enr.course.trainer_name if first_enr and first_enr.course else ("Mr. Arun Kumar" if first_enr else "Not Assigned")
    )
    primary_inst_email = primary_inst.email if primary_inst else ("trainer@hamotech.com" if first_enr else "")

    status_val = "Active" if s.is_active else "Inactive"
    if s.is_active and first_enr and first_enr.status == 'dropped':
        status_val = "Inactive"
    elif s.is_active and FeeRecord.objects.filter(student=s).exists():
        if FeeInstalment.objects.filter(fee_record__student=s, status='due').exists():
            status_val = "Fee due"

    name_parts = s.full_name.split()
    initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "ST"

    overall_progress_pct = int((total_completed_sum / total_topics_sum) * 100) if total_topics_sum > 0 else 0

    return {
        "id": s.id,
        "initials": initials,
        "name": s.full_name,
        "email": s.email,
        "phone": s.phone or "",
        "gender": getattr(s, 'gender', '') or "",
        "education_level": getattr(s, 'education_level', '') or "",
        "college": s.college or "",
        "student_id_code": s.student_id_code or "",
        "course": course_title,
        "course_id": first_enr.course.id if first_enr and first_enr.course else None,
        "batch": batch_name,
        "batch_id": first_enr.batch.id if first_enr and first_enr.batch else None,
        "batch_timing": batch_timing,
        "completed_topics": total_completed_sum,
        "total_topics": total_topics_sum,
        "progress_percentage": overall_progress_pct,
        "quiz_best_score": best_quiz_overall,
        "assigned_instructor_name": primary_inst_name,
        "assigned_instructor_email": primary_inst_email,
        "assigned_instructor": {
            "name": primary_inst_name,
            "email": primary_inst_email,
        } if first_enr else None,
        "enrolled_courses": enrolled_courses,
        "status": status_val,
        "is_active": s.is_active,
        "enrollments_count": enrollments.count(),
        "created_at": s.created_at.strftime("%Y-%m-%d") if s.created_at else "",
    }


class AdminStudentsListView(views.APIView):
    """
    Admin students: search, filter, list registered/enrolled students, and create students.
    """
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        batch_filter = request.query_params.get('batch')
        search_query = request.query_params.get('search', '').lower()

        students_qs = User.objects.filter(role='STUDENT').order_by('-id')
        students_data = [_serialize_admin_student(s) for s in students_qs]

        if search_query:
            students_data = [
                s for s in students_data
                if search_query in s['name'].lower()
                or search_query in s['course'].lower()
                or search_query in s['email'].lower()
                or search_query in s['phone'].lower()
            ]

        if batch_filter and batch_filter.lower() != 'all':
            students_data = [s for s in students_data if s['batch'].lower() == batch_filter.lower()]

        return Response({
            "total_count": len(students_data),
            "students": students_data
        })

    def post(self, request):
        """Add new student from admin dashboard"""
        name = (request.data.get('name') or '').strip()
        email = (request.data.get('email') or '').strip()
        phone = (request.data.get('phone') or '').strip()
        college = (request.data.get('college') or '').strip()
        student_id_code = (request.data.get('student_id_code') or '').strip()
        password = request.data.get('password') or ''
        course_id = request.data.get('course_id')
        course_name = request.data.get('course', '')
        batch_id = request.data.get('batch_id')
        batch_name = request.data.get('batch', 'Morning')

        if not name or not email:
            return Response({"error": "Name and Email are required."}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email__iexact=email,
            defaults={
                "email": email,
                "full_name": name,
                "role": "STUDENT",
                "phone": phone,
                "college": college,
                "student_id_code": student_id_code,
            }
        )
        if not created:
            user.full_name = name
            user.phone = phone
            user.college = college
            if student_id_code:
                user.student_id_code = student_id_code
            if password:
                user.set_password(password)
            user.save()
        elif password:
            user.set_password(password)
            user.save()

        # Enroll in course & batch if specified or available
        course = None
        if course_id:
            course = Course.objects.filter(id=course_id).first()
        elif course_name:
            course = Course.objects.filter(title__icontains=course_name).first()

        if course:
            batch = None
            if batch_id:
                batch = Batch.objects.filter(id=batch_id, course=course).first()
            elif batch_name:
                batch = Batch.objects.filter(name__iexact=batch_name, course=course).first()
            if not batch:
                batch = Batch.objects.filter(course=course).first()

            enrollment, _ = CourseEnrollment.objects.get_or_create(
                student=user,
                course=course,
                defaults={"batch": batch, "status": "active"}
            )
            if batch and enrollment.batch != batch:
                enrollment.batch = batch
                enrollment.save()
            first_mod = course.modules.order_by('sequence_number').first()
            if first_mod:
                mp, _ = ModuleProgress.objects.get_or_create(student=user, module=first_mod)
                mp.is_unlocked = True
                mp.save()

        return Response({
            "message": "Student added successfully.",
            "student": _serialize_admin_student(user)
        }, status=status.HTTP_201_CREATED)


def _verify_admin_password(admin_user, admin_password: str) -> bool:
    """Verify the current admin user's password against DB or configured admin credentials."""
    if not admin_password:
        return False
    if admin_user and admin_user.check_password(admin_password):
        return True
    try:
        from accounts.admin_config import authenticate_configured_admin
        if admin_user and authenticate_configured_admin(admin_user.email, admin_password) is not None:
            return True
    except Exception:
        pass
    return False


def _apply_admin_password_reset(admin_user, target_user, new_password: str, admin_password: str | None, require_admin_password: bool = True):
    """Validate new_password + admin_password and update target_user's password; return error Response or None."""
    if not new_password or len(str(new_password)) < 6:
        msg = "New password must be at least 6 characters."
        return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
    if require_admin_password or admin_password is not None:
        if not admin_password:
            msg = "Admin password is required to change this user's password."
            return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
        if not _verify_admin_password(admin_user, str(admin_password)):
            msg = "Incorrect admin password. Password was not changed."
            return Response({"detail": msg, "error": msg}, status=status.HTTP_403_FORBIDDEN)
    target_user.set_password(str(new_password))
    target_user.save()
    return None


class AdminStudentDetailView(views.APIView):
    """Edit or delete a specific student."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, student_id):
        student = get_object_or_404(User, id=student_id, role='STUDENT')
        if request.data.get('password'):
            admin_pw = request.data.get('admin_password') if 'admin_password' in request.data else None
            err_res = _apply_admin_password_reset(
                request.user,
                student,
                request.data['password'],
                admin_pw,
                require_admin_password=('admin_password' in request.data),
            )
            if err_res is not None:
                return err_res
        if 'name' in request.data and request.data['name']:
            student.full_name = request.data['name'].strip()
        if 'email' in request.data and request.data['email']:
            student.email = request.data['email'].strip()
        if 'phone' in request.data:
            student.phone = (request.data['phone'] or '').strip()
        if 'college' in request.data:
            student.college = (request.data['college'] or '').strip()
        if 'student_id_code' in request.data:
            student.student_id_code = (request.data['student_id_code'] or '').strip()
        if 'is_active' in request.data:
            student.is_active = bool(request.data['is_active'])
        student.save()

        course_id = request.data.get('course_id')
        batch_id = request.data.get('batch_id')
        if course_id:
            course = Course.objects.filter(id=course_id).first()
            if course:
                batch = Batch.objects.filter(id=batch_id).first() if batch_id else Batch.objects.filter(course=course).first()
                enr, _ = CourseEnrollment.objects.get_or_create(student=student, course=course, defaults={'batch': batch, 'status': 'active'})
                if batch:
                    enr.batch = batch
                    enr.save()

        return Response({
            "message": "Student updated successfully.",
            "student": _serialize_admin_student(student)
        })

    def put(self, request, student_id):
        return self.patch(request, student_id)

    def delete(self, request, student_id):
        student = get_object_or_404(User, id=student_id, role='STUDENT')
        student.delete()
        return Response({"message": "Student deleted successfully."}, status=status.HTTP_200_OK)


class AdminStudentResetPasswordView(views.APIView):
    """Allow an authenticated LMS Admin to reset a student's password after confirming the admin password."""
    permission_classes = [IsLMSAdmin]

    def post(self, request, student_id):
        student = get_object_or_404(User, id=student_id, role='STUDENT')
        new_password = request.data.get('new_password') or request.data.get('password') or ''
        admin_password = request.data.get('admin_password') or ''
        err_res = _apply_admin_password_reset(
            request.user,
            student,
            new_password,
            admin_password,
            require_admin_password=True,
        )
        if err_res is not None:
            return err_res
        return Response({
            "message": f"Password changed for {student.full_name} ({student.email}).",
            "student_id": student.id,
        }, status=status.HTTP_200_OK)


class AdminEnrollmentsView(views.APIView):
    """List all course enrollments and enroll students into courses/batches."""
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        course_id = request.query_params.get('course_id')
        status_filter = request.query_params.get('status')
        qs = CourseEnrollment.objects.select_related(
            'student', 'course', 'batch', 'course__assigned_instructor', 'batch__trainer'
        ).order_by('-enrolled_at')
        if course_id:
            qs = qs.filter(course_id=course_id)
        if status_filter and status_filter != 'all':
            qs = qs.filter(status=status_filter)

        items = []
        for enr in qs:
            inst = enr.course.assigned_instructor or (enr.batch.trainer if enr.batch else None)
            inst_name = inst.full_name if inst else (enr.course.trainer_name or "Mr. Arun Kumar")
            inst_email = inst.email if inst else "trainer@hamotech.com"
            prog = _get_student_course_progress(enr.student, enr.course)
            items.append({
                "id": enr.id,
                "student_id": enr.student.id,
                "student_name": enr.student.full_name,
                "student_email": enr.student.email,
                "student_phone": enr.student.phone or "",
                "student_gender": getattr(enr.student, 'gender', '') or "",
                "student_education": getattr(enr.student, 'education_level', '') or "",
                "student_college": enr.student.college or "",
                "student_id_code": enr.student.student_id_code or f"HAMO-STD-2026-{enr.student.id:03d}",
                "course_id": enr.course.id,
                "course_title": enr.course.title,
                "batch_id": enr.batch.id if enr.batch else None,
                "batch_name": enr.batch.name if enr.batch else "Unassigned",
                "batch_timing": enr.batch.timing if enr.batch else "",
                "assigned_instructor_name": inst_name,
                "assigned_instructor_email": inst_email,
                "completed_topics": prog["completed_topics"],
                "total_topics": prog["total_topics"],
                "progress_percentage": prog["progress_percentage"],
                "quiz_best_score": prog["quiz_best_score"],
                "status": enr.status,
                "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d %H:%M") if enr.enrolled_at else "",
            })
        return Response({"total_count": len(items), "enrollments": items})

    def post(self, request):
        student_id = request.data.get('student_id')
        course_id = request.data.get('course_id')
        batch_id = request.data.get('batch_id')
        status_val = request.data.get('status', 'active')

        if not student_id or not course_id:
            return Response({"error": "student_id and course_id are required."}, status=status.HTTP_400_BAD_REQUEST)

        student = get_object_or_404(User, id=student_id, role='STUDENT')
        course = get_object_or_404(Course, id=course_id)
        batch = Batch.objects.filter(id=batch_id, course=course).first() if batch_id else Batch.objects.filter(course=course).first()

        enr, created = CourseEnrollment.objects.update_or_create(
            student=student,
            course=course,
            defaults={"batch": batch, "status": status_val}
        )
        first_mod = course.modules.order_by('sequence_number').first()
        if first_mod:
            mp, _ = ModuleProgress.objects.get_or_create(student=student, module=first_mod)
            mp.is_unlocked = True
            mp.save()

        inst = course.assigned_instructor or (batch.trainer if batch else None)
        inst_name = inst.full_name if inst else (course.trainer_name or "Mr. Arun Kumar")
        inst_email = inst.email if inst else "trainer@hamotech.com"

        return Response({
            "message": "Enrollment saved successfully.",
            "enrollment": {
                "id": enr.id,
                "student_id": student.id,
                "student_name": student.full_name,
                "student_email": student.email,
                "student_phone": student.phone or "",
                "student_college": student.college or "",
                "student_id_code": student.student_id_code or f"HAMO-STD-2026-{student.id:03d}",
                "course_id": course.id,
                "course_title": course.title,
                "batch_id": batch.id if batch else None,
                "batch_name": batch.name if batch else "Unassigned",
                "batch_timing": batch.timing if batch else "",
                "assigned_instructor_name": inst_name,
                "assigned_instructor_email": inst_email,
                "status": enr.status,
                "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d %H:%M") if enr.enrolled_at else "",
            }
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class AdminEnrollmentDetailView(views.APIView):
    """Update or remove a course enrollment."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, enrollment_id):
        enr = get_object_or_404(CourseEnrollment, id=enrollment_id)
        if 'status' in request.data and request.data['status'] in ('active', 'completed', 'dropped'):
            enr.status = request.data['status']
        if 'batch_id' in request.data:
            enr.batch = Batch.objects.filter(id=request.data['batch_id']).first() if request.data['batch_id'] else None
        enr.save()
        return Response({"message": "Enrollment updated successfully.", "status": enr.status})

    def delete(self, request, enrollment_id):
        enr = get_object_or_404(CourseEnrollment, id=enrollment_id)
        enr.delete()
        return Response({"message": "Enrollment removed successfully."})

def _serialize_admin_trainer(t):
    batches = Batch.objects.filter(trainer=t).select_related('course')
    batch_list = [f"{b.course.title} ({b.name})" for b in batches]
    students_count = CourseEnrollment.objects.filter(batch__in=batches).count()
    name_parts = t.full_name.split()
    initials = "".join([p[0].upper() for p in name_parts[:2]]) if name_parts else "TR"
    return {
        "id": t.id,
        "initials": initials,
        "name": t.full_name,
        "email": t.email,
        "login_id": t.student_id_code or "",
        "phone": t.phone or "",
        "specialization": t.specialization or "Software Development",
        "experience": t.experience or "5+ years",
        "batches": batch_list,
        "students_count": students_count,
        "rating": "4.9 / 5.0",
        "status": "Active" if t.is_active else "Inactive",
        "is_active": t.is_active,
    }


class AdminTrainersListView(views.APIView):
    """
    Manage trainers: list trainers, specializations, batches, student counts, and add new trainers.
    """
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        trainers_qs = User.objects.filter(role='TRAINER').order_by('-id')
        trainers_data = [_serialize_admin_trainer(t) for t in trainers_qs]
        return Response({
            "total_count": len(trainers_data),
            "trainers": trainers_data
        })

    def post(self, request):
        """Add new trainer and generate login credentials for the instructor"""
        import secrets
        name = (request.data.get('name') or '').strip()
        email = (request.data.get('email') or '').strip()
        login_id = (request.data.get('login_id') or '').strip()
        phone = (request.data.get('phone') or '').strip()
        specialization = (request.data.get('specialization') or 'Software Development').strip()
        experience = (request.data.get('experience') or '5+ years').strip()
        password = request.data.get('password') or f"Hamo@{secrets.randbelow(900000) + 100000}"

        if not name or not email:
            return Response({"error": "Trainer name and email are required."}, status=status.HTTP_400_BAD_REQUEST)
        if login_id and User.objects.filter(student_id_code__iexact=login_id).exclude(email__iexact=email).exists():
            msg = "This Login ID is already in use by another account."
            return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email__iexact=email,
            defaults={
                "email": email,
                "full_name": name,
                "role": "TRAINER",
                "phone": phone,
                "student_id_code": login_id,
                "specialization": specialization,
                "experience": experience,
            }
        )
        user.full_name = name
        user.phone = phone
        if login_id:
            user.student_id_code = login_id
        user.specialization = specialization
        user.experience = experience
        user.role = "TRAINER"
        user.is_active = True
        user.set_password(password)
        user.save()

        return Response({
            "message": "Instructor account created successfully with login credentials.",
            "credentials": {
                "email": user.email,
                "login_id": user.student_id_code or "",
                "temporary_password": password,
                "role": "Trainer / Instructor",
                "login_url": "/login"
            },
            "trainer": _serialize_admin_trainer(user)
        }, status=status.HTTP_201_CREATED)


class AdminTrainerDetailView(views.APIView):
    """Edit, reset password, or delete a trainer."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, trainer_id):
        trainer = get_object_or_404(User, id=trainer_id, role='TRAINER')
        admin_password = request.data.get('admin_password') or ''
        if not admin_password:
            msg = "Admin password is required to update trainer details or credentials."
            return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
        if not _verify_admin_password(request.user, str(admin_password)):
            msg = "Incorrect admin password. Trainer changes were not saved."
            return Response({"detail": msg, "error": msg}, status=status.HTTP_403_FORBIDDEN)

        old_name = trainer.full_name
        new_password = request.data.get('password')
        if new_password is not None and str(new_password).strip() != '':
            if len(str(new_password)) < 6:
                msg = "New password must be at least 6 characters."
                return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
            trainer.set_password(str(new_password))
        else:
            new_password = None

        if 'email' in request.data and request.data['email']:
            new_email = request.data['email'].strip()
            if User.objects.filter(email__iexact=new_email).exclude(id=trainer.id).exists():
                msg = "Another user already uses this email address."
                return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
            trainer.email = new_email

        if 'login_id' in request.data:
            new_login_id = (request.data.get('login_id') or '').strip()
            if new_login_id and User.objects.filter(student_id_code__iexact=new_login_id).exclude(id=trainer.id).exists():
                msg = "Another user already uses this Login ID."
                return Response({"detail": msg, "error": msg}, status=status.HTTP_400_BAD_REQUEST)
            trainer.student_id_code = new_login_id

        if 'name' in request.data and request.data['name']:
            trainer.full_name = request.data['name'].strip()
        if 'phone' in request.data:
            trainer.phone = (request.data['phone'] or '').strip()
        if 'specialization' in request.data:
            trainer.specialization = (request.data['specialization'] or '').strip()
        if 'experience' in request.data:
            trainer.experience = (request.data['experience'] or '').strip()
        if 'is_active' in request.data:
            trainer.is_active = bool(request.data['is_active'])

        trainer.save()

        # Sync trainer_name & experience across assigned courses, batch-linked courses, and legacy name-matched courses
        batch_course_ids = list(Batch.objects.filter(trainer=trainer).values_list('course_id', flat=True))
        exp_val = trainer.experience or '8+ years experience'
        Course.objects.filter(assigned_instructor=trainer).update(
            trainer_name=trainer.full_name,
            trainer_experience=exp_val,
        )
        if batch_course_ids:
            Course.objects.filter(id__in=batch_course_ids, assigned_instructor__isnull=True).update(
                assigned_instructor=trainer,
                trainer_name=trainer.full_name,
                trainer_experience=exp_val,
            )
        if old_name and old_name != trainer.full_name:
            Course.objects.filter(assigned_instructor__isnull=True, trainer_name__iexact=old_name).update(
                trainer_name=trainer.full_name,
            )

        resp = {
            "message": "Trainer updated successfully.",
            "trainer": _serialize_admin_trainer(trainer),
        }
        if new_password:
            resp["credentials"] = {
                "email": trainer.email,
                "login_id": trainer.student_id_code or "",
                "temporary_password": str(new_password),
                "role": "Trainer / Instructor",
                "login_url": "/login",
            }
        return Response(resp)

    def put(self, request, trainer_id):
        return self.patch(request, trainer_id)

    def delete(self, request, trainer_id):
        trainer = get_object_or_404(User, id=trainer_id, role='TRAINER')
        trainer.delete()
        return Response({"message": "Trainer removed successfully."})


class AdminBatchesListView(views.APIView):
    """
    Manage Batches: list batches and create batches.
    """
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        batches = Batch.objects.all().select_related('course', 'trainer').order_by('-id')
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
        if not course:
            return Response({"error": "Please create a course before adding a batch."}, status=status.HTTP_400_BAD_REQUEST)

        trainer = User.objects.filter(id=trainer_id, role='TRAINER').first() if trainer_id else None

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
                "course_id": course.id,
                "course_title": course.title,
                "timing": batch.timing,
                "trainer_name": trainer.full_name if trainer else "Unassigned",
                "trainer_id": trainer.id if trainer else None,
                "students_count": 0,
                "is_active": True
            }
        }, status=status.HTTP_201_CREATED)


class AdminBatchDetailView(views.APIView):
    """Edit or delete a batch."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, batch_id):
        batch = get_object_or_404(Batch, id=batch_id)
        if 'name' in request.data and request.data['name']:
            batch.name = request.data['name'].strip()
        if 'timing' in request.data:
            batch.timing = (request.data['timing'] or '').strip()
        if 'course_id' in request.data and request.data['course_id']:
            course = Course.objects.filter(id=request.data['course_id']).first()
            if course:
                batch.course = course
        if 'trainer_id' in request.data:
            batch.trainer = User.objects.filter(id=request.data['trainer_id'], role='TRAINER').first() if request.data['trainer_id'] else None
        if 'is_active' in request.data:
            batch.is_active = bool(request.data['is_active'])
        batch.save()
        return Response({"message": "Batch updated successfully."})

    def delete(self, request, batch_id):
        batch = get_object_or_404(Batch, id=batch_id)
        batch.delete()
        return Response({"message": "Batch deleted successfully."})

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
                "image": "/assets/courses/python.jpg",
                "badge": "Featured Program",
                "rating": "4.9",
                "students_count": "New Batch",
                "skills": ["Software Engineering"],
                "level": "Job Ready Track",
                "tagline": "Comprehensive hands-on training with mentor feedback."
            })
            skills = c.tools_learned if (isinstance(c.tools_learned, list) and len(c.tools_learned) > 0) else meta["skills"]
            course_tagline = c.description.strip() if c.description and c.description.strip() else meta["tagline"]
            popular_courses_data.append({
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "duration": c.duration_text,
                "icon_letter": c.icon_letter or (c.title[:1].upper() if c.title else "C"),
                "color": "red",
                "image": meta["image"],
                "badge": meta["badge"],
                "rating": meta["rating"],
                "students_count": meta["students_count"],
                "skills": skills,
                "level": meta["level"],
                "tagline": course_tagline,
                "fee_amount": str(c.fee_amount),
                "trainer_name": c.assigned_instructor.full_name if c.assigned_instructor else (c.trainer_name or "Instructor TBA"),
                "modules_count": c.modules.count(),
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
            "address": profile.address if profile else "Guduvanchery, Chennai, Tamil Nadu – 603202",
            "phone": profile.phone if profile else "+91 9884166198",
            "email": profile.email if profile else "hamotechitsolution@gmail.com",
            "map_location_url": profile.map_location_url if profile else "https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6",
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

class PublicStudentEventsView(views.APIView):
    """
    Publicly accessible endpoint returning dynamic webinars and workshops for the Student Portal.
    Also returns the authenticated student's enrolled event keys when Bearer token is provided.
    """
    permission_classes = []

    def get(self, request):
        profile, _ = InstituteProfile.objects.get_or_create(id=1)
        enrolled_events = []
        if request.user and request.user.is_authenticated:
            enrolled_events = [
                f"{e.event_type}:{e.event_id}"
                for e in EventEnrollment.objects.filter(student=request.user)
            ]
        return Response({
            "webinars": profile.webinars_list or [],
            "workshops": profile.workshops_list or [],
            "enrolled_events": enrolled_events,
        })


class StudentEventEnrollView(views.APIView):
    """
    Enroll a student into a Live Webinar / Masterclass or Hands-on Workshop / Bootcamp
    after verifying their account password.
    """
    permission_classes = []

    def post(self, request):
        event_type = (request.data.get('event_type') or '').strip().lower()
        event_id = str(request.data.get('event_id') or '').strip()
        event_title = (request.data.get('event_title') or '').strip()
        full_name = (request.data.get('full_name') or '').strip()
        phone = (request.data.get('phone') or '').strip()
        email = (request.data.get('email') or '').strip()
        password = request.data.get('password') or ''

        if event_type not in ('webinar', 'workshop') or not event_id or not event_title:
            return Response(
                {"error": "event_type ('webinar' or 'workshop'), event_id, and event_title are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not email or not password:
            return Response(
                {"error": "Email and account password are required to enroll."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = None
        if request.user and request.user.is_authenticated and request.user.email.lower() == email.lower():
            user = request.user
        else:
            user = User.objects.filter(email__iexact=email).first()

        if not user or not user.check_password(password):
            return Response(
                {"error": "Invalid password. Please enter your valid account password to enroll."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        enr, created = EventEnrollment.objects.update_or_create(
            email=user.email,
            event_type=event_type,
            event_id=event_id,
            defaults={
                "student": user,
                "event_title": event_title,
                "full_name": full_name or user.full_name,
                "phone": phone or user.phone or "",
            },
        )

        return Response(
            {
                "message": f"Successfully enrolled in {event_title}!",
                "enrollment": {
                    "id": enr.id,
                    "event_type": enr.event_type,
                    "event_id": enr.event_id,
                    "event_title": enr.event_title,
                    "full_name": enr.full_name,
                    "email": enr.email,
                    "phone": enr.phone,
                    "event_key": f"{enr.event_type}:{enr.event_id}",
                    "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d %H:%M") if enr.enrolled_at else "",
                },
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


def _serialize_event_enrollment(enr):
    return {
        "id": enr.id,
        "student_id": enr.student_id,
        "event_type": enr.event_type,
        "event_id": enr.event_id,
        "event_title": enr.event_title,
        "full_name": enr.full_name,
        "email": enr.email,
        "phone": enr.phone or "",
        "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d %H:%M") if enr.enrolled_at else "",
    }


class AdminEventEnrollmentsView(views.APIView):
    """Super Admin endpoint returning enrolled students for Webinars & Workshops."""
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        event_type = request.query_params.get('event_type')
        event_id = request.query_params.get('event_id')
        qs = EventEnrollment.objects.select_related('student').order_by('-enrolled_at')
        if event_type:
            qs = qs.filter(event_type=event_type)
        if event_id:
            qs = qs.filter(event_id=event_id)

        all_items = [_serialize_event_enrollment(e) for e in qs]
        webinar_enrollments = [item for item in all_items if item['event_type'] == 'webinar']
        workshop_enrollments = [item for item in all_items if item['event_type'] == 'workshop']

        counts = {}
        for item in EventEnrollment.objects.all():
            key = f"{item.event_type}:{item.event_id}"
            counts[key] = counts.get(key, 0) + 1

        return Response({
            "total_count": len(all_items),
            "webinar_enrollments": webinar_enrollments,
            "workshop_enrollments": workshop_enrollments,
            "counts": counts,
        })


class AdminEventEnrollmentDetailView(views.APIView):
    permission_classes = [IsLMSAdmin]

    def delete(self, request, enrollment_id):
        enr = get_object_or_404(EventEnrollment, id=enrollment_id)
        enr.delete()
        return Response({"message": "Event enrollment removed."})

def _serialize_admin_course(c):
    total_topics = Topic.objects.filter(module__course=c).count()
    published_topics = Topic.objects.filter(module__course=c, content_status='published').count()
    readiness = int((published_topics / total_topics) * 100) if total_topics > 0 else 0

    modules_data = []
    for m in c.modules.all().order_by('sequence_number'):
        topics_data = []
        for t in m.topics.all().order_by('order_number'):
            topics_data.append({
                "id": t.id,
                "order_number": t.order_number,
                "name": t.name,
                "summary": t.summary,
                "content_status": t.content_status
            })
        modules_data.append({
            "id": m.id,
            "sequence_number": m.sequence_number,
            "name": m.name,
            "topics": topics_data
        })

    return {
        "id": c.id,
        "title": c.title,
        "slug": c.slug,
        "description": c.description,
        "category": c.category,
        "duration_text": c.duration_text,
        "fee_amount": str(c.fee_amount),
        "emi_available": c.emi_available,
        "is_live_plus_recorded": c.is_live_plus_recorded,
        "is_popular": c.is_popular,
        "is_active": c.is_active,
        "icon_letter": c.icon_letter,
        "tools_learned": c.tools_learned or [],
        "brochure_file": c.brochure_file,
        "trainer_name": c.assigned_instructor.full_name if c.assigned_instructor else c.trainer_name,
        "assigned_instructor": {
            "id": c.assigned_instructor.id,
            "name": c.assigned_instructor.full_name,
            "email": c.assigned_instructor.email
        } if c.assigned_instructor else None,
        "enrollments_count": CourseEnrollment.objects.filter(course=c).count(),
        "modules_count": c.modules.count(),
        "topics_count": total_topics,
        "published_topics_count": published_topics,
        "readiness_percentage": readiness,
        "learning_path": modules_data
    }


def _sync_course_learning_path(course, learning_path):
    """Synchronize modules and topics skeleton for a course."""
    if learning_path is None:
        return
    Module.objects.filter(course=course, sequence_number__gt=len(learning_path)).delete()
    for mod_idx, mod in enumerate(learning_path, 1):
        module_name = (mod.get('name') or f"Module {mod_idx}").strip()
        module_obj, _ = Module.objects.update_or_create(
            course=course,
            sequence_number=mod_idx,
            defaults={"name": module_name}
        )
        topic_list = mod.get('topics', [])
        Topic.objects.filter(module=module_obj, order_number__gt=len(topic_list)).delete()
        for top_idx, top_item in enumerate(topic_list, 1):
            top_name = top_item if isinstance(top_item, str) else top_item.get('name', f"Topic {top_idx}")
            top_name = (top_name or f"Topic {top_idx}").strip()
            topic_obj = Topic.objects.filter(module=module_obj, order_number=top_idx).first()
            if topic_obj:
                if topic_obj.name != top_name:
                    topic_obj.name = top_name
                    topic_obj.save()
            else:
                Topic.objects.create(
                    module=module_obj,
                    order_number=top_idx,
                    name=top_name,
                    content_status="skeleton"
                )


class AdminCoursesManageView(views.APIView):
    """
    Super Admin Course & Learning Path Management:
    - Lists all courses with full details, pricing, syllabus, assigned trainer, and public visibility.
    - Allows Super Admin to create a course that immediately reflects on the main website & syllabus.
    """
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        courses = Course.objects.all().order_by('id')
        data = [_serialize_admin_course(c) for c in courses]
        return Response({"total_count": len(data), "courses": data})

    def post(self, request):
        """Super Admin creates course with full details, pricing, trainer, and syllabus"""
        import re
        title = (request.data.get('title') or '').strip()
        slug = (request.data.get('slug') or '').strip()
        description = (request.data.get('description') or '').strip() or f"Master {title} with real-time projects and mentor guidance."
        category = (request.data.get('category') or 'Software Development').strip()
        duration_text = (request.data.get('duration_text') or '4 months').strip()
        fee_amount = request.data.get('fee_amount', 25000.00)
        emi_available = bool(request.data.get('emi_available', True))
        is_live_plus_recorded = bool(request.data.get('is_live_plus_recorded', True))
        is_popular = bool(request.data.get('is_popular', True))
        is_active = bool(request.data.get('is_active', True))
        tools_learned = request.data.get('tools_learned', [])
        if isinstance(tools_learned, str):
            tools_learned = [t.strip() for t in tools_learned.split(',') if t.strip()]
        instructor_id = request.data.get('assigned_instructor_id')
        learning_path = request.data.get('learning_path', [])

        if not title:
            return Response({"error": "Course title is required."}, status=status.HTTP_400_BAD_REQUEST)

        if not slug:
            slug = re.sub(r'[^a-zA-Z0-9]+', '-', title.lower()).strip('-')

        instructor = None
        if instructor_id:
            instructor = User.objects.filter(id=instructor_id, role='TRAINER').first()

        trainer_name = instructor.full_name if instructor else (request.data.get('trainer_name') or 'Instructor TBA')
        trainer_exp = (instructor.experience if instructor and instructor.experience else request.data.get('trainer_experience') or '10+ years experience')
        icon_letter = (request.data.get('icon_letter') or title[:1].upper() or 'C')[:5]

        course, created = Course.objects.get_or_create(
            slug=slug,
            defaults={
                "title": title,
                "description": description,
                "category": category,
                "duration_text": duration_text,
                "fee_amount": fee_amount,
                "emi_available": emi_available,
                "is_live_plus_recorded": is_live_plus_recorded,
                "is_popular": is_popular,
                "is_active": is_active,
                "icon_letter": icon_letter,
                "tools_learned": tools_learned,
                "assigned_instructor": instructor,
                "trainer_name": trainer_name,
                "trainer_experience": trainer_exp,
            }
        )
        if not created:
            course.title = title
            course.description = description
            course.category = category
            course.duration_text = duration_text
            course.fee_amount = fee_amount
            course.emi_available = emi_available
            course.is_live_plus_recorded = is_live_plus_recorded
            course.is_popular = is_popular
            course.is_active = is_active
            course.icon_letter = icon_letter
            course.tools_learned = tools_learned
            course.assigned_instructor = instructor
            course.trainer_name = trainer_name
            course.trainer_experience = trainer_exp
            course.save()

        if learning_path:
            _sync_course_learning_path(course, learning_path)

        return Response({
            "message": "Course and learning path saved successfully.",
            "course_id": course.id,
            "title": course.title,
            "slug": course.slug,
            "fee_amount": str(course.fee_amount),
            "assigned_instructor": instructor.full_name if instructor else "Unassigned",
            "course": _serialize_admin_course(course),
        }, status=status.HTTP_201_CREATED)


class AdminCourseDetailManageView(views.APIView):
    """Edit or delete an existing course and its syllabus."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        if 'title' in request.data and request.data['title']:
            course.title = request.data['title'].strip()
        if 'slug' in request.data and request.data['slug']:
            course.slug = request.data['slug'].strip()
        if 'description' in request.data:
            course.description = (request.data['description'] or '').strip()
        if 'category' in request.data:
            course.category = (request.data['category'] or '').strip()
        if 'duration_text' in request.data:
            course.duration_text = (request.data['duration_text'] or '').strip()
        if 'fee_amount' in request.data:
            course.fee_amount = request.data['fee_amount']
        if 'emi_available' in request.data:
            course.emi_available = bool(request.data['emi_available'])
        if 'is_live_plus_recorded' in request.data:
            course.is_live_plus_recorded = bool(request.data['is_live_plus_recorded'])
        if 'is_popular' in request.data:
            course.is_popular = bool(request.data['is_popular'])
        if 'is_active' in request.data:
            course.is_active = bool(request.data['is_active'])
        if 'icon_letter' in request.data and request.data['icon_letter']:
            course.icon_letter = str(request.data['icon_letter'])[:5]
        if 'tools_learned' in request.data:
            tools = request.data['tools_learned']
            if isinstance(tools, str):
                tools = [t.strip() for t in tools.split(',') if t.strip()]
            course.tools_learned = tools

        if 'assigned_instructor_id' in request.data:
            inst_id = request.data['assigned_instructor_id']
            instructor = User.objects.filter(id=inst_id, role='TRAINER').first() if inst_id else None
            course.assigned_instructor = instructor
            if instructor:
                course.trainer_name = instructor.full_name
                if instructor.experience:
                    course.trainer_experience = instructor.experience
            else:
                course.trainer_name = 'Instructor TBA'

        course.save()

        if 'learning_path' in request.data and isinstance(request.data['learning_path'], list):
            _sync_course_learning_path(course, request.data['learning_path'])

        return Response({
            "message": "Course updated successfully.",
            "course": _serialize_admin_course(course)
        })

    def put(self, request, course_id):
        return self.patch(request, course_id)

    def delete(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        course.delete()
        return Response({"message": "Course deleted successfully."})


class AdminCourseParseDocumentView(views.APIView):
    """
    Screen / Action: Parse course syllabus and material from uploaded PDF, Word (.docx/.doc),
    or text notes. Automatically extracts Modules, Topics, Explanations, Code Examples, and Exercises.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request):
        from courses.curriculum_parser import extract_raw_text, parse_curriculum_text
        uploaded_file = request.FILES.get('document') or request.FILES.get('file')
        raw_text = (request.data.get('text') or '').strip()
        filename = "uploaded_document"

        if uploaded_file:
            filename = uploaded_file.name
            try:
                file_bytes = uploaded_file.read()
                raw_text = extract_raw_text(file_bytes, filename)
            except Exception as e:
                return Response(
                    {"error": f"Failed to extract text from document: {str(e)}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not raw_text:
            return Response(
                {"error": "Please upload a valid PDF, Word (.docx), or text document containing curriculum content."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            curriculum = parse_curriculum_text(raw_text, filename=filename)
            return Response({
                "message": f"Successfully parsed curriculum from {filename}",
                "curriculum": curriculum
            })
        except Exception as e:
            return Response(
                {"error": f"Curriculum extraction error: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminCourseImportCurriculumView(views.APIView):
    """
    Dumps structured curriculum data into the database:
    - Course & Learning Path
    - Modules & Sequences
    - Topics with explanations
    - LocalizedLessons (en) with syntax samples
    - RealUseCases
    - PracticeExercises with starter code & prompts
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request):
        from courses.curriculum_parser import dump_curriculum_to_database
        curriculum_data = request.data.get('curriculum') or request.data
        course_id = request.data.get('course_id')
        instructor_id = request.data.get('assigned_instructor_id')
        publish_immediately = bool(request.data.get('publish_immediately', True))

        if not curriculum_data or not isinstance(curriculum_data, dict):
            return Response(
                {"error": "Valid curriculum data dictionary required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            result = dump_curriculum_to_database(
                data=curriculum_data,
                course_id=course_id,
                assigned_instructor_id=instructor_id,
                user=request.user,
                publish_immediately=publish_immediately
            )
            return Response(result, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {"error": f"Failed to dump curriculum: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminCourseMatchTopicsContentView(views.APIView):
    """
    Topic-Specific Content Matching from Document:
    Extracts content from an uploaded PDF/DOCX for existing course topics (e.g. 1.1 Variables, 1.2 Input/Output).
    Returns a preview showing each topic matched to its corresponding notes, explanations, and code examples.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, course_id):
        from courses.curriculum_parser import extract_raw_text, match_document_to_course_topics

        uploaded_file = request.FILES.get('document') or request.FILES.get('file')
        raw_text = (request.data.get('text') or '').strip()
        filename = "uploaded_notes"

        if uploaded_file:
            filename = uploaded_file.name
            try:
                file_bytes = uploaded_file.read()
                raw_text = extract_raw_text(file_bytes, filename)
            except Exception as e:
                return Response(
                    {"error": f"Failed to extract text from document: {str(e)}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not raw_text:
            return Response(
                {"error": "Please provide a valid PDF/Word document or paste training notes."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            matched_data = match_document_to_course_topics(raw_text, course_id=course_id, filename=filename)
            return Response(matched_data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminCourseApplyTopicsContentView(views.APIView):
    """
    Applies confirmed document content to the course topics:
    Populates LocalizedLesson, syntax sample code, real use case, and practice exercises,
    and sets topic status to 'published'.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, course_id):
        from courses.curriculum_parser import apply_topics_content_updates

        updates = request.data.get('updates')
        if not updates or not isinstance(updates, list):
            return Response(
                {"error": "List of topic updates required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            result = apply_topics_content_updates(
                course_id=course_id,
                updates=updates,
                user=request.user
            )
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Failed to update topics content: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminModuleMatchContentView(views.APIView):
    """
    Module-Specific Content Matching & Topic Ingestion from Document:
    Extracts content specifically for a single module from an uploaded PDF, DOCX, or text file.
    If the module has existing topics (e.g. 1.1 Variables, 1.2 Input/Output), matches sections to those topics.
    If the module has 0 topics, extracts all sections as new topics for this module.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, module_id):
        from courses.curriculum_parser import extract_raw_text, match_or_extract_module_content

        uploaded_file = request.FILES.get('document') or request.FILES.get('file')
        raw_text = (request.data.get('text') or '').strip()
        filename = "uploaded_module_notes"

        if uploaded_file:
            filename = uploaded_file.name
            try:
                file_bytes = uploaded_file.read()
                raw_text = extract_raw_text(file_bytes, filename)
            except Exception as e:
                return Response(
                    {"error": f"Failed to extract text from module document: {str(e)}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not raw_text:
            return Response(
                {"error": "Please provide a valid PDF/Word document or paste content notes for this module."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            matched_data = match_or_extract_module_content(raw_text, module_id=module_id, filename=filename)
            return Response(matched_data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminModuleApplyContentView(views.APIView):
    """
    Applies extracted module content directly into the module's topics:
    Saves summary, LocalizedLesson (en), RealUseCase, and PracticeExercise,
    creates any new detected topics, and marks topics as 'published'.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, module_id):
        from courses.curriculum_parser import apply_module_content_dump

        updates = request.data.get('updates')
        if not updates or not isinstance(updates, list):
            return Response(
                {"error": "List of module topic updates is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            result = apply_module_content_dump(
                module_id=module_id,
                updates=updates,
                user=request.user
            )
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Failed to dump module content: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )





class AdminEnquiriesView(views.APIView):
    """View all demo requests & enquiries submitted from Contact/Book Free Demo."""
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        status_filter = request.query_params.get('status')
        search = (request.query_params.get('search') or '').strip().lower()
        qs = ContactEnquiry.objects.all().order_by('-created_at')
        if status_filter and status_filter != 'all':
            qs = qs.filter(status=status_filter)

        items = AdminContactEnquiryUpdateSerializer(qs, many=True).data
        if search:
            items = [
                item for item in items
                if search in item['name'].lower()
                or search in item['mobile'].lower()
                or search in item['course_interested'].lower()
                or search in (item['message'] or '').lower()
            ]
        return Response({"total_count": len(items), "enquiries": items})


class AdminEnquiryDetailView(views.APIView):
    """Update enquiry follow-up status/notes or delete enquiry."""
    permission_classes = [IsLMSAdmin]

    def patch(self, request, enquiry_id):
        enquiry = get_object_or_404(ContactEnquiry, id=enquiry_id)
        serializer = AdminContactEnquiryUpdateSerializer(enquiry, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Follow-up updated successfully.", "enquiry": serializer.data})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, enquiry_id):
        enquiry = get_object_or_404(ContactEnquiry, id=enquiry_id)
        enquiry.delete()
        return Response({"message": "Enquiry deleted successfully."})


class AdminSiteSettingsView(views.APIView):
    """Super Admin CMS to modify main website / public dashboard hero, stats, and contact info."""
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        profile, _ = InstituteProfile.objects.get_or_create(id=1)
        return Response(InstituteProfileSerializer(profile).data)

    def put(self, request):
        profile, _ = InstituteProfile.objects.get_or_create(id=1)
        serializer = InstituteProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Main website content updated successfully.", "profile": serializer.data})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request):
        return self.put(request)


class AdminPlacementsView(views.APIView):
    """Super Admin CRUD for placement records shown on homepage and placements page."""
    permission_classes = [IsLMSAdmin]

    def get(self, request):
        records = PlacementRecord.objects.all().order_by('-id')
        return Response({"placements": PlacementRecordSerializer(records, many=True).data})

    def post(self, request):
        data = request.data.copy()
        if not data.get('avatar_initials') and data.get('student_name'):
            parts = data['student_name'].strip().split()
            data['avatar_initials'] = "".join([p[0].upper() for p in parts[:2]]) or "ST"
        serializer = PlacementRecordSerializer(data=data)
        if serializer.is_valid():
            rec = serializer.save()
            return Response({"message": "Placement added.", "placement": PlacementRecordSerializer(rec).data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminPlacementDetailView(views.APIView):
    permission_classes = [IsLMSAdmin]

    def delete(self, request, placement_id):
        rec = get_object_or_404(PlacementRecord, id=placement_id)
        rec.delete()
        return Response({"message": "Placement record removed."})

class InstructorAssignedCoursesView(views.APIView):
    """
    Instructor Portal:
    Returns courses assigned to the logged-in instructor so they can view the
    learning path skeleton created by the Super Admin, author content, and view
    all enrolled students actively learning the course.
    """
    permission_classes = [IsTrainerOrAdmin]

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

        from learning.models import TopicProgress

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
                        "notes_text": getattr(t, 'notes_text', ''),
                        "pdf_url": getattr(t, 'pdf_url', ''),
                        "content_status": t.content_status,
                        "has_lesson": has_lesson,
                        "has_exercises": has_exercises,
                        "has_game": has_game
                    })
                quiz_set = MCQSet.objects.filter(module=m, set_number=0).first()
                modules_list.append({
                    "id": m.id,
                    "sequence_number": m.sequence_number,
                    "name": m.name,
                    "quiz_questions_count": quiz_set.questions.count() if quiz_set else 0,
                    "topics": topics_list
                })

            total_top = Topic.objects.filter(module__course=c).count()
            pub_top = Topic.objects.filter(module__course=c, content_status='published').count()

            # Enrolled students actively learning this course
            enrollments = CourseEnrollment.objects.filter(course=c).select_related('student', 'batch').order_by('-enrolled_at')
            enrolled_students = []
            for enr in enrollments:
                st = enr.student
                prog = _get_student_course_progress(st, c)
                enrolled_students.append({
                    "id": st.id,
                    "name": st.full_name,
                    "email": st.email,
                    "phone": st.phone or "",
                    "gender": getattr(st, 'gender', '') or "",
                    "education_level": getattr(st, 'education_level', '') or "",
                    "college": st.college or "Institute Student",
                    "student_id_code": st.student_id_code or f"HAMO-STD-2026-{st.id:03d}",
                    "batch_id": enr.batch.id if enr.batch else None,
                    "batch_name": enr.batch.name if enr.batch else "Morning",
                    "batch_timing": enr.batch.timing if enr.batch else "09:00 AM - 11:00 AM",
                    "status": enr.status,
                    "enrolled_at": enr.enrolled_at.strftime("%Y-%m-%d") if enr.enrolled_at else "",
                    "completed_topics": prog["completed_topics"],
                    "total_topics": prog["total_topics"],
                    "progress_percentage": prog["progress_percentage"],
                    "quiz_best_score": prog["quiz_best_score"],
                })

            data.append({
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "category": c.category,
                "duration_text": c.duration_text,
                "fee_amount": str(c.fee_amount),
                "tools_learned": c.tools_learned,
                "trainer_name": trainer.full_name if trainer else (c.trainer_name or "Mr. Arun Kumar"),
                "trainer_email": trainer.email if trainer else "trainer@hamotech.com",
                "modules_count": len(modules_list),
                "topics_count": total_top,
                "published_topics_count": pub_top,
                "readiness_percentage": int((pub_top / total_top) * 100) if total_top > 0 else 0,
                "enrolled_students_count": len(enrolled_students),
                "enrolled_students": enrolled_students,
                "modules": modules_list
            })

        # All enrolled students aggregated across trainer's courses
        all_unique_students = {}
        for c_data in data:
            for s_item in c_data.get("enrolled_students", []):
                if s_item["id"] not in all_unique_students:
                    all_unique_students[s_item["id"]] = {
                        **s_item,
                        "course_title": c_data["title"],
                        "course_id": c_data["id"],
                    }

        return Response({
            "instructor_id": trainer.id if trainer else None,
            "instructor_name": trainer.full_name if trainer else "Instructor",
            "instructor_email": trainer.email if trainer else "",
            "instructor_phone": getattr(trainer, 'phone', '') if trainer else '',
            "instructor_specialization": getattr(trainer, 'specialization', 'Software Development') if trainer else 'Software Development',
            "assigned_courses": data,
            "all_enrolled_students": list(all_unique_students.values()),
            "total_students_count": len(all_unique_students)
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
    permission_classes = [IsTrainerOrAdmin]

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

        # Module End Quiz Questions (set_number=0)
        quiz_questions = _serialize_module_quiz_questions(module)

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
            "questions": quiz_questions,
            "quiz_questions": quiz_questions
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
            existing_te = LocalizedLesson.objects.filter(topic=topic, language_code='te').first()
            te_defaults = {
                "title": (lesson_te.get('title') or (existing_te.title if existing_te else '') or topic.name)[:200],
                "what_and_why": lesson_te.get('what_and_why', ''),
                "syntax_sample": lesson_te.get('syntax_sample', ''),
                "line_by_line_explanation": lesson_te.get('line_by_line_explanation', ''),
                "common_mistakes": lesson_te.get('common_mistakes', '')
            }
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='te',
                defaults=te_defaults,
            )

        # 4. Tamil Lesson
        lesson_ta = data.get('lesson_ta')
        if lesson_ta:
            existing_ta = LocalizedLesson.objects.filter(topic=topic, language_code='ta').first()
            ta_defaults = {
                "title": (lesson_ta.get('title') or (existing_ta.title if existing_ta else '') or topic.name)[:200],
                "what_and_why": lesson_ta.get('what_and_why', ''),
                "syntax_sample": lesson_ta.get('syntax_sample', ''),
                "line_by_line_explanation": lesson_ta.get('line_by_line_explanation', ''),
                "common_mistakes": lesson_ta.get('common_mistakes', '')
            }
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='ta',
                defaults=ta_defaults,
            )

        # 4b. Melayu Lesson
        lesson_ms = data.get('lesson_ms')
        if lesson_ms:
            existing_ms = LocalizedLesson.objects.filter(topic=topic, language_code='ms').first()
            ms_defaults = {
                "title": (lesson_ms.get('title') or (existing_ms.title if existing_ms else '') or topic.name)[:200],
                "what_and_why": lesson_ms.get('what_and_why', ''),
                "syntax_sample": lesson_ms.get('syntax_sample', ''),
                "line_by_line_explanation": lesson_ms.get('line_by_line_explanation', ''),
                "common_mistakes": lesson_ms.get('common_mistakes', '')
            }
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='ms',
                defaults=ms_defaults,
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

        # 7b. Module End Quiz Questions (dumped to student end-of-module quiz)
        if 'quiz_questions' in data and isinstance(data.get('quiz_questions'), list):
            _sync_module_quiz_questions(topic.module, data.get('quiz_questions'), default_topic=topic)

        # 8. Sync Topic lesson title & rich modular blocks for immediate student reflection
        title_val = ''
        if lesson_en and lesson_en.get('title'):
            title_val = str(lesson_en.get('title')).strip()
        if title_val:
            topic.lesson_title = title_val
            topic.name = title_val

        from courses.views import build_blocks_from_localized_lesson
        if not data.get('preserve_existing_blocks'):
            blocks = build_blocks_from_localized_lesson(topic, 'en')
            if blocks:
                topic.content_blocks = blocks
                LocalizedLesson.objects.filter(topic=topic, language_code='en').update(
                    content_blocks=blocks
                )
        topic.save()

        # 9. Auto-generate multilingual explanations & blocks for Telugu, Tamil, and Melayu
        # while preserving non-empty manual translations provided in the request.
        try:
            from courses.translation_service import (
                is_poor_translation,
                schedule_multilingual_generation,
            )
            manual_langs = {
                'te': lesson_te,
                'ta': lesson_ta,
                'ms': lesson_ms,
            }
            missing_langs = [
                code for code, payload in manual_langs.items()
                if not payload or (
                    not (payload.get('what_and_why') or '').strip()
                    and not (payload.get('title') or '').strip()
                )
            ]
            if missing_langs:
                schedule_multilingual_generation(
                    topic,
                    english_data=lesson_en,
                    target_langs=missing_langs,
                    invalidate_cached_blocks=False,
                )
            if topic.content_blocks:
                for code in ('te', 'ta', 'ms'):
                    if code not in missing_langs:
                        loc_obj = LocalizedLesson.objects.filter(topic=topic, language_code=code).first()
                        if loc_obj and (not loc_obj.content_blocks or any(
                            is_poor_translation(b.get('text', ''), code)
                            for b in loc_obj.content_blocks
                            if isinstance(b, dict) and b.get('text')
                        )):
                            loc_obj.content_blocks = []
                            loc_obj.save(update_fields=['content_blocks'])
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"Instructor multilingual sync warning: {e}")

        return Response({
            "message": f"Topic content {'published to students' if content_status == 'published' else 'saved as draft'}.",
            "topic_id": topic.id,
            "content_status": topic.content_status
        }, status=status.HTTP_200_OK)


class InstructorAddModuleView(views.APIView):
    """Allows an instructor to add a new module to their allocated course."""
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        name = (request.data.get('name') or '').strip()
        description = (request.data.get('description') or '').strip()
        if not name:
            return Response({"error": "Module name is required."}, status=status.HTTP_400_BAD_REQUEST)

        seq = request.data.get('sequence_number')
        if not seq:
            max_seq = course.modules.aggregate(models.Max('sequence_number'))['sequence_number__max'] or 0
            seq = max_seq + 1
        else:
            seq = int(seq)

        module, _ = Module.objects.update_or_create(
            course=course,
            sequence_number=seq,
            defaults={"name": name, "description": description}
        )
        return Response({
            "message": "Module created successfully.",
            "module": {
                "id": module.id,
                "sequence_number": module.sequence_number,
                "name": module.name,
                "description": module.description,
                "topics": []
            }
        }, status=status.HTTP_201_CREATED)


class InstructorAddTopicView(views.APIView):
    """Allows an instructor to add a new topic to a module."""
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        name = (request.data.get('name') or '').strip()
        summary = (request.data.get('summary') or '').strip()
        notes_text = (request.data.get('notes_text') or '').strip()
        pdf_url = (request.data.get('pdf_url') or '').strip()
        content_status = request.data.get('content_status', 'published')

        if not name:
            return Response({"error": "Topic name is required."}, status=status.HTTP_400_BAD_REQUEST)

        order = request.data.get('order_number')
        if not order:
            max_order = module.topics.aggregate(models.Max('order_number'))['order_number__max'] or 0
            order = max_order + 1
        else:
            order = int(order)

        topic, _ = Topic.objects.update_or_create(
            module=module,
            order_number=order,
            defaults={
                "name": name,
                "summary": summary,
                "notes_text": notes_text,
                "pdf_url": pdf_url,
                "content_status": content_status
            }
        )

        if notes_text:
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='en',
                defaults={
                    "title": name,
                    "what_and_why": notes_text,
                    "syntax_sample": request.data.get('syntax_sample', f"# Code notes for {name}\nprint('Hamotech Learning Notes')"),
                    "line_by_line_explanation": "Lecture notes and key concepts provided by instructor."
                }
            )

        # Auto-generate multilingual explanations (Telugu, Tamil, Melayu)
        try:
            from courses.translation_service import auto_generate_multilingual_lessons_for_topic
            auto_generate_multilingual_lessons_for_topic(topic)
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"Add topic auto-translate warning: {e}")

        return Response({
            "message": "Topic created successfully.",
            "topic": {
                "id": topic.id,
                "order_number": topic.order_number,
                "name": topic.name,
                "summary": topic.summary,
                "notes_text": topic.notes_text,
                "pdf_url": topic.pdf_url,
                "content_status": topic.content_status,
                "has_lesson": bool(notes_text),
                "has_exercises": False,
                "has_game": False
            }
        }, status=status.HTTP_201_CREATED)


class InstructorUploadMaterialView(views.APIView):
    """Allows an instructor to upload notes and PDF material for a topic."""
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        name = (request.data.get('name') or topic.name).strip()
        summary = (request.data.get('summary') or topic.summary).strip()
        notes_text = request.data.get('notes_text')
        pdf_url = request.data.get('pdf_url')
        content_status = request.data.get('content_status', topic.content_status)

        # Handle uploaded PDF file if provided as multipart
        uploaded_file = request.FILES.get('pdf_file') or request.FILES.get('document')
        if uploaded_file:
            import os
            from django.conf import settings
            upload_dir = os.path.join(settings.BASE_DIR, 'media', 'trainer_materials')
            os.makedirs(upload_dir, exist_ok=True)
            file_path = os.path.join(upload_dir, uploaded_file.name)
            with open(file_path, 'wb+') as dest:
                for chunk in uploaded_file.chunks():
                    dest.write(chunk)
            pdf_url = f"/media/trainer_materials/{uploaded_file.name}"

        topic.name = name
        topic.summary = summary
        if notes_text is not None:
            topic.notes_text = notes_text
        if pdf_url:
            topic.pdf_url = pdf_url
        if content_status:
            topic.content_status = content_status
        topic.save()

        # Update LocalizedLesson English
        what_why = notes_text or topic.summary or f"Overview and notes for {topic.name}"
        syntax = request.data.get('syntax_sample', f"# Syntax for {topic.name}")
        LocalizedLesson.objects.update_or_create(
            topic=topic,
            language_code='en',
            defaults={
                "title": topic.name,
                "what_and_why": what_why,
                "syntax_sample": syntax,
                "line_by_line_explanation": "Lecture notes and key concepts uploaded by trainer."
            }
        )

        # Rebuild English modular blocks from uploaded material and schedule multilingual generation
        try:
            from courses.views import build_blocks_from_localized_lesson
            from courses.translation_service import schedule_multilingual_generation
            built = build_blocks_from_localized_lesson(topic, 'en')
            if built:
                topic.content_blocks = built
                topic.lesson_title = topic.name
                topic.save()
                LocalizedLesson.objects.filter(topic=topic, language_code='en').update(content_blocks=built)
            schedule_multilingual_generation(topic)
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"Upload material auto-translate warning: {e}")

        return Response({
            "message": "Topic notes and study materials updated successfully.",
            "topic": {
                "id": topic.id,
                "name": topic.name,
                "summary": topic.summary,
                "notes_text": topic.notes_text,
                "pdf_url": topic.pdf_url,
                "content_status": topic.content_status,
                "has_lesson": True
            }
        })


class InstructorDeleteModuleView(views.APIView):
    """Allows an instructor to remove a module from an allocated course."""
    permission_classes = [IsTrainerOrAdmin]

    def delete(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        module.delete()
        return Response({"message": "Module deleted successfully."})


class InstructorDeleteTopicView(views.APIView):
    """Allows an instructor to remove a topic."""
    permission_classes = [IsTrainerOrAdmin]

    def delete(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        topic.delete()
        return Response({"message": "Topic deleted successfully."})


class InstructorTopicAutoTranslateView(views.APIView):
    """
    POST /api/v1/operations/instructor/topic/<int:topic_id>/auto-translate/
    Allows instructors to preview and auto-generate multilingual explanations
    (Telugu, Tamil, Melayu) with one click in the Instructor Content Studio.
    """
    permission_classes = [IsTrainerOrAdmin]

    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        data = request.data or {}

        title = (data.get('title') or topic.lesson_title or topic.name).strip()
        what_and_why = (data.get('what_and_why') or topic.notes_text or topic.summary or f"Overview for {title}").strip()
        line_by_line = (data.get('line_by_line_explanation') or '').strip()
        common_mistakes = (data.get('common_mistakes') or '').strip()
        syntax_sample = (data.get('syntax_sample') or '').strip()

        from courses.translation_service import (
            get_multilingual_translations_payload,
            schedule_multilingual_generation,
        )
        should_persist = data.get('persist', True)
        translations = get_multilingual_translations_payload(
            title, what_and_why, line_by_line, common_mistakes, syntax_sample
        )
        if should_persist:
            for lcode, tdata in translations.items():
                LocalizedLesson.objects.update_or_create(
                    topic=topic,
                    language_code=lcode,
                    defaults={
                        "title": (tdata.get("title") or title)[:200],
                        "what_and_why": tdata.get("what_and_why") or what_and_why,
                        "line_by_line_explanation": tdata.get("line_by_line_explanation") or "",
                        "common_mistakes": tdata.get("common_mistakes") or "",
                        "syntax_sample": syntax_sample or "",
                        "content_blocks": [],
                    },
                )
            if topic.content_blocks:
                schedule_multilingual_generation(
                    topic,
                    english_data={
                        "title": title,
                        "what_and_why": what_and_why,
                        "line_by_line_explanation": line_by_line,
                        "common_mistakes": common_mistakes,
                        "syntax_sample": syntax_sample,
                    },
                    invalidate_cached_blocks=False,
                )

        return Response({
            "message": "Multilingual explanations successfully auto-generated for Telugu, Tamil, and Melayu.",
            "topic_id": topic.id,
            "title": title,
            "translations": translations
        }, status=status.HTTP_200_OK)


def _get_or_create_module_quiz_set(module):
    """Returns the dedicated End-of-Module Quiz MCQSet (set_number=0) for a module."""
    quiz_set, _ = MCQSet.objects.get_or_create(
        module=module,
        set_number=0,
        defaults={"title": f"Module {module.sequence_number} Quiz"}
    )
    return quiz_set


def _serialize_module_quiz_questions(module):
    """Serializes all trainer-uploaded quiz questions with answers for a module."""
    quiz_set = MCQSet.objects.filter(module=module, set_number=0).first()
    if not quiz_set:
        return []
    result = []
    for q in quiz_set.questions.all().order_by('id'):
        result.append({
            "id": q.id,
            "topic_id": q.topic.id if q.topic else None,
            "topic_name": q.topic.name if q.topic else None,
            "question_text": q.question_text,
            "code_snippet": q.code_snippet or "",
            "options": q.options or ["", "", "", ""],
            "correct_index": q.correct_index,
            "explanation": q.explanation or "",
            "difficulty": q.difficulty or "medium",
        })
    return result


def _sync_module_quiz_questions(module, questions_payload, default_topic=None):
    """Replaces/syncs trainer quiz questions into the module's End-of-Module Quiz set."""
    quiz_set = _get_or_create_module_quiz_set(module)
    quiz_set.questions.all().delete()

    created_count = 0
    for item in questions_payload:
        q_text = (item.get('question_text') or '').strip()
        if not q_text:
            continue
        raw_options = item.get('options') or []
        options = [str(opt).strip() for opt in raw_options if str(opt).strip()]
        if len(options) < 2:
            continue
        try:
            correct_idx = int(item.get('correct_index', 0))
        except (ValueError, TypeError):
            correct_idx = 0
        if correct_idx < 0 or correct_idx >= len(options):
            correct_idx = 0

        topic_obj = default_topic
        tid = item.get('topic_id')
        if tid:
            found_topic = Topic.objects.filter(id=tid, module=module).first()
            if found_topic:
                topic_obj = found_topic

        Question.objects.create(
            mcq_set=quiz_set,
            topic=topic_obj,
            question_text=q_text,
            code_snippet=(item.get('code_snippet') or '').strip(),
            options=options,
            correct_index=correct_idx,
            explanation=(item.get('explanation') or '').strip(),
            difficulty=(item.get('difficulty') or 'medium'),
        )
        created_count += 1
    return created_count


class InstructorModuleQuizView(views.APIView):
    """
    GET / POST /api/v1/operations/instructor/modules/<int:module_id>/quiz/
    Allows trainers/admins to view and upload quiz questions + answers for a module.
    Uploaded questions immediately dump into the student's End-of-Module Quiz.
    """
    permission_classes = [IsTrainerOrAdmin]

    def get(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        quiz_set = MCQSet.objects.filter(module=module, set_number=0).first()
        questions = _serialize_module_quiz_questions(module)
        return Response({
            "module_id": module.id,
            "module_number": module.sequence_number,
            "module_name": module.name,
            "title": quiz_set.title if quiz_set else f"Module {module.sequence_number} Quiz",
            "total_questions": len(questions),
            "questions": questions,
        })

    def post(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        data = request.data or {}
        questions_payload = data.get('questions', [])
        if not isinstance(questions_payload, list):
            return Response({"error": "questions must be a list."}, status=status.HTTP_400_BAD_REQUEST)

        quiz_set = _get_or_create_module_quiz_set(module)
        if data.get('title'):
            quiz_set.title = str(data.get('title')).strip()[:150]
            quiz_set.save()

        count = _sync_module_quiz_questions(module, questions_payload)
        updated = _serialize_module_quiz_questions(module)
        return Response({
            "message": f"Saved {count} quiz question(s) for {module.name}. Students can now take this quiz at the end of the module.",
            "module_id": module.id,
            "total_questions": count,
            "questions": updated,
        }, status=status.HTTP_200_OK)
