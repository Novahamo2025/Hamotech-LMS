from rest_framework import status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Course, Batch, CourseEnrollment, Module, Topic, LocalizedLesson, RealUseCase
from .serializers import (
    CourseListSerializer, CourseDetailSerializer, ModuleListSerializer,
    ModuleDetailSerializer, TopicDetailSerializer, LocalizedLessonSerializer
)
from learning.models import ModuleProgress, TopicProgress
from accounts.models import User

def get_current_student(request):
    if request.user.is_authenticated:
        return request.user
    # Fallback to sample student for development/demo ease
    student_id = request.headers.get('X-Student-Id') or request.query_params.get('student_id')
    if student_id:
        return User.objects.filter(id=student_id).first()
    return User.objects.filter(role='STUDENT').first()

class CourseListView(views.APIView):
    def get(self, request):
        courses = Course.objects.filter(is_active=True).order_by('id')
        serializer = CourseListSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)

class CourseDetailView(views.APIView):
    def get(self, request, pk_or_slug):
        if pk_or_slug.isdigit():
            course = get_object_or_404(Course, pk=pk_or_slug)
        else:
            course = get_object_or_404(Course, slug=pk_or_slug)
        serializer = CourseDetailSerializer(course, context={'request': request})
        return Response(serializer.data)

class CourseSyllabusLandingView(views.APIView):
    """Screen S04: Course syllabus landing: Objective, progress, and syllabus overview."""
    def get(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        student = get_current_student(request)

        modules = course.modules.all().order_by('sequence_number')
        serialized_modules = ModuleListSerializer(modules, many=True, context={'request': request}).data

        # Overall progress
        total_topics = Topic.objects.filter(module__course=course, is_mandatory=True).count()
        completed_topics = 0
        if student:
            completed_topics = TopicProgress.objects.filter(student=student, topic__module__course=course, is_completed=True).count()

        overall_pct = int((completed_topics / total_topics) * 100) if total_topics > 0 else 0

        return Response({
            "course_id": course.id,
            "title": course.title,
            "subtitle": f"Mastery-based course · {modules.count()} modules",
            "course_objective": "Learn Python step by step with real project examples, five programs per topic, a game, MCQs, a mock exam and a live project.",
            "your_progress": f"{overall_pct}%",
            "current_status": "Module 1 in progress",
            "before_you_start": f"Only Module 1 is open. Module 2 unlocks after you finish Module 1 and score {course.pass_score_default}/100 or more.",
            "resources": "Class recordings, practice sets, mentor help.",
            "modules": serialized_modules
        })

class EnrollCourseView(views.APIView):
    def post(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        student = get_current_student(request)
        if not student:
            return Response({"detail": "Student account required"}, status=status.HTTP_401_UNAUTHORIZED)

        batch_id = request.data.get('batch_id')
        batch = Batch.objects.filter(id=batch_id, course=course).first() if batch_id else course.batches.first()

        enrollment, created = CourseEnrollment.objects.get_or_create(
            student=student, course=course,
            defaults={'batch': batch, 'status': 'active'}
        )

        # Unlock Module 1 by default upon enrollment
        first_module = course.modules.filter(sequence_number=1).first()
        if first_module:
            mp, _ = ModuleProgress.objects.get_or_create(student=student, module=first_module)
            mp.is_unlocked = True
            mp.save()

        return Response({
            "message": f"Successfully enrolled in {course.title}",
            "course_id": course.id,
            "batch": batch.name if batch else "Standard"
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

class MyEnrolledCoursesView(views.APIView):
    """Screen S03: Course selector (choose or join a course)."""
    def get(self, request):
        student = get_current_student(request)
        all_courses = Course.objects.filter(is_active=True).order_by('id')
        
        enrolled_courses = []
        available_courses = []

        for course in all_courses:
            enr = CourseEnrollment.objects.filter(student=student, course=course, status='active').first() if student else None
            batch = enr.batch if enr else course.batches.first()
            data = {
                "id": course.id,
                "title": course.title,
                "slug": course.slug,
                "batch_name": batch.name if batch else "Standard",
                "batch_timing": batch.timing if batch else "Starting soon",
                "is_enrolled": enr is not None,
                "status": "Enrolled" if enr else "Join course"
            }
            if enr:
                enrolled_courses.append(data)
            else:
                available_courses.append(data)

        return Response({
            "enrolled_courses": enrolled_courses,
            "available_courses": available_courses
        })

class ModuleDetailView(views.APIView):
    """Screen S06: Module overview: Topic list, outcomes, and support."""
    def get(self, request, pk):
        module = get_object_or_404(Module, pk=pk)
        serializer = ModuleDetailSerializer(module, context={'request': request})
        return Response(serializer.data)

class TopicTutorialReaderView(views.APIView):
    """
    Screen S07: Topic tutorial reader
    Supports English/Telugu/Tamil switch via ?lang=en|te|ta
    """
    def get(self, request, pk):
        topic = get_object_or_404(Topic, pk=pk)
        lang = request.query_params.get('lang', 'en')
        
        # Get requested localized version or fallback
        lesson = topic.localized_lessons.filter(language_code=lang).first()
        if not lesson:
            lesson = topic.localized_lessons.first()

        use_case = getattr(topic, 'real_use_case', None)
        
        student = get_current_student(request)
        # Mark tutorial read
        if student:
            prog, _ = TopicProgress.objects.get_or_create(student=student, topic=topic)
            if not prog.is_tutorial_read:
                prog.is_tutorial_read = True
                prog.save()

        # Navigation: sibling topics in this module
        sibling_topics = topic.module.topics.all().order_by('order_number')
        topics_nav = []
        for st in sibling_topics:
            topics_nav.append({
                "id": st.id,
                "order_number": st.order_number,
                "name": st.name,
                "is_current": st.id == topic.id,
                "status": "Now" if st.id == topic.id else ("Done" if st.order_number < topic.order_number else "Open")
            })

        # Guided programs summary
        exercise_count = topic.exercises.count()
        guided_done = prog.guided_programs_done if student and 'prog' in locals() else 0

        return Response({
            "topic_id": topic.id,
            "module_id": topic.module.id,
            "module_number": topic.module.sequence_number,
            "module_name": topic.module.name,
            "order_number": topic.order_number,
            "title": topic.name,
            "current_language": lang,
            "available_languages": [
                {"code": "en", "label": "English"},
                {"code": "te", "label": "Telugu"},
                {"code": "ta", "label": "Tamil"}
            ],
            "topics_navigation": topics_nav,
            "content": {
                "title": lesson.title if lesson else topic.name,
                "what_and_why": lesson.what_and_why if lesson else "Learn how this concept operates.",
                "syntax_sample": lesson.syntax_sample if lesson else "# Python sample\n",
                "line_by_line": lesson.line_by_line_explanation if lesson else "",
                "common_mistakes": lesson.common_mistakes if lesson else ""
            },
            "real_use_case": {
                "feature_name": use_case.feature_name if use_case else "Realistic Software Feature",
                "description": use_case.project_context if use_case else "",
                "logic": use_case.business_logic if use_case else "",
                "sample_code": use_case.sample_code if use_case else ""
            } if use_case else None,
            "practice_summary": {
                "programs_total": exercise_count,
                "programs_done": guided_done,
                "mini_game_unlocked": guided_done >= 1,
                "mini_game_passed": prog.is_game_passed if student and 'prog' in locals() else False
            }
        })
