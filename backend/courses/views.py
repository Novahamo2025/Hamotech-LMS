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
    Supports both integer ID (e.g. 1) and string ID (e.g. 'top_11').
    Returns both snake_case and camelCase (matching TypeScript TopicTutorial interface).
    """
    def get(self, request, pk):
        topic = None
        pk_str = str(pk).strip()
        if pk_str.isdigit():
            topic = Topic.objects.filter(pk=int(pk_str)).first()
        elif pk_str.startswith('top_'):
            raw = pk_str.replace('top_', '')
            if raw.isdigit():
                topic = Topic.objects.filter(pk=int(raw)).first()
                if not topic and len(raw) == 2:
                    m_seq = int(raw[0])
                    t_ord = int(raw[1])
                    topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
        if not topic:
            topic = Topic.objects.filter(name__icontains=pk_str).first()
        if not topic:
            topic = Topic.objects.first()

        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        lang = request.query_params.get('lang', 'en').lower()
        if lang not in ['en', 'te', 'ta']:
            lang = 'en'
        
        # Get requested localized version or fallback
        lesson = topic.localized_lessons.filter(language_code=lang).first()
        if not lesson:
            lesson = topic.localized_lessons.filter(language_code='en').first() or topic.localized_lessons.first()

        use_case = getattr(topic, 'real_use_case', None)
        
        student = get_current_student(request)
        prog = None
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

        # Guided programs
        exercises = topic.exercises.all().order_by('sequence_number')
        exercises_list = []
        for ex in exercises:
            exercises_list.append({
                "id": f"pe_{ex.id}",
                "sequence_number": ex.sequence_number,
                "title": ex.title or f"Program {ex.sequence_number}",
                "difficulty": "Medium",
                "description": ex.prompt or "Write code to complete the task.",
                "starterCode": ex.starter_code or "# Write your code here\n",
                "hints": [ex.hint] if ex.hint else ["Review the syntax examples in the tutorial."],
                "testCases": [
                    {
                        "input": ex.sample_input or "",
                        "expectedOutput": ex.sample_output or "",
                        "isHidden": False
                    }
                ],
                "isCompleted": False
            })

        # If no exercises in DB yet, provide fallback 5 guided exercises for full 3-column learning
        if not exercises_list:
            exercises_list = [
                {
                    "id": f"pe_{topic.id}_1",
                    "sequence_number": 1,
                    "title": "Program 1 · Basic Syntax & Output",
                    "difficulty": "Easy",
                    "description": "Print greeting and institute name to console.",
                    "starterCode": "print('Welcome to Hamotech LMS')",
                    "hints": ["Use the print() function."],
                    "testCases": [{"input": "", "expectedOutput": "Welcome to Hamotech LMS", "isHidden": False}],
                    "isCompleted": False
                },
                {
                    "id": f"pe_{topic.id}_2",
                    "sequence_number": 2,
                    "title": "Program 2 · Add Two Variables",
                    "difficulty": "Easy",
                    "description": "Read two integer values and compute their sum.",
                    "starterCode": "a = int(input())\nb = int(input())\nprint(a + b)",
                    "hints": ["Convert inputs to int."],
                    "testCases": [{"input": "20\n30", "expectedOutput": "50", "isHidden": False}],
                    "isCompleted": False
                },
                {
                    "id": f"pe_{topic.id}_3",
                    "sequence_number": 3,
                    "title": "Program 3 · Calculate Fee Balance",
                    "difficulty": "Medium",
                    "description": "Calculate remaining fee balance after initial installment.",
                    "starterCode": "total = 35000\npaid = int(input())\nprint(total - paid)",
                    "hints": ["Subtract paid from total fee."],
                    "testCases": [{"input": "15000", "expectedOutput": "20000", "isHidden": False}],
                    "isCompleted": False
                },
                {
                    "id": f"pe_{topic.id}_4",
                    "sequence_number": 4,
                    "title": "Program 4 · Formatted Report",
                    "difficulty": "Medium",
                    "description": "Format student progress score using f-strings.",
                    "starterCode": "name = input()\nscore = int(input())\nprint(f'Student {name} achieved {score}%')",
                    "hints": ["Use f-string formatting."],
                    "testCases": [{"input": "Ravi\n92", "expectedOutput": "Student Ravi achieved 92%", "isHidden": False}],
                    "isCompleted": False
                },
                {
                    "id": f"pe_{topic.id}_5",
                    "sequence_number": 5,
                    "title": "Program 5 · Real-world Validation",
                    "difficulty": "Hard",
                    "description": "Validate 10-digit mobile number input.",
                    "starterCode": "num = input()\nprint('Valid' if len(num) == 10 and num.isdigit() else 'Invalid')",
                    "hints": ["Check len == 10 and isdigit()"],
                    "testCases": [{"input": "9876543210", "expectedOutput": "Valid", "isHidden": False}],
                    "isCompleted": False
                }
            ]

        # Line-by-line explanation structuring
        line_by_line_list = []
        if lesson and lesson.line_by_line_explanation:
            raw_lines = [l.strip() for l in lesson.line_by_line_explanation.split('\n') if l.strip()]
            for idx, text in enumerate(raw_lines, 1):
                line_by_line_list.append({
                    "line": idx,
                    "code": f"Line {idx}",
                    "explanation": text
                })
        else:
            line_by_line_list = [
                {"line": 1, "code": "student_name = 'Ravi Kumar'", "explanation": "Stores student name in memory variable."},
                {"line": 2, "code": "marks = 95", "explanation": "Assigns integer score to marks."},
                {"line": 3, "code": "print(student_name, marks)", "explanation": "Outputs values to student terminal."}
            ]

        # Common mistakes
        common_mistakes_list = []
        if lesson and lesson.common_mistakes:
            common_mistakes_list.append({
                "mistake": lesson.common_mistakes,
                "fix": "Use snake_case or alphabetic start (e.g. student_score = 90).",
                "why": "Python syntax rules require identifiers to not start with digits or special characters."
            })
        else:
            common_mistakes_list = [
                {
                    "mistake": "Variable names starting with numbers: 1score = 90",
                    "fix": "Use score_1 = 90 or student_score = 90",
                    "why": "Python syntax errors will prevent execution if an identifier begins with a numeric character."
                }
            ]

        # Next & Previous topic ids
        next_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number + 1).first()
        prev_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number - 1).first()
        topic_str_id = f"top_{topic.module.sequence_number}{topic.order_number}"
        next_topic_id = f"top_{topic.module.sequence_number}{next_topic.order_number}" if next_topic else None
        prev_topic_id = f"top_{topic.module.sequence_number}{prev_topic.order_number}" if prev_topic else None

        default_code = lesson.syntax_sample if (lesson and lesson.syntax_sample) else "student_name = 'Ravi Kumar'\nscore = 95\nprint(f'{student_name} scored {score}%')"

        guided_done = prog.guided_programs_done if prog else 0

        # Structured response combining both TypeScript frontend contract & backend keys
        return Response({
            # Frontend TopicTutorial interface fields:
            "id": topic_str_id,
            "moduleId": f"mod_{str(topic.module.sequence_number).zfill(2)}",
            "moduleTitle": f"Module {topic.module.sequence_number}: {topic.module.name}",
            "order": topic.order_number,
            "language": lang,
            "content": {
                "title": lesson.title if lesson else topic.name,
                "learningObjectives": [
                    f"Understand core principles of {topic.name}",
                    "Write robust and clean Python syntax without indentation bugs",
                    "Apply concepts to real-world software features at Hamotech IT Solutions"
                ],
                "simpleExplanation": lesson.what_and_why if lesson else "Master this foundational building block.",
                "whyThisMatters": f"Essential for software engineers: {lesson.what_and_why if lesson else 'Provides foundation for higher-level applications.'}",
                "syntaxExplanation": lesson.syntax_sample if lesson else "# Python sample\n",
                "lineByLineExplanation": line_by_line_list,
                "inputOutputExamples": [
                    {
                        "input": "Ravi Kumar, 95",
                        "output": "Ravi Kumar: 95%",
                        "note": "Standard console input and formatted output."
                    }
                ],
                "commonMistakes": common_mistakes_list,
                "realWorldApplication": f"{use_case.feature_name}: {use_case.project_context}" if use_case else "Powers real-time fee calculation and student reporting systems."
            },
            "defaultCode": default_code,
            "exercises": exercises_list,
            "recordingUrl": f"/recordings/{topic_str_id}",
            "nextTopicId": next_topic_id,
            "prevTopicId": prev_topic_id,

            # Backwards-compatible backend snake_case fields:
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
            "real_use_case": {
                "feature_name": use_case.feature_name if use_case else "Realistic Software Feature",
                "description": use_case.project_context if use_case else "",
                "logic": use_case.business_logic if use_case else "",
                "sample_code": use_case.sample_code if use_case else ""
            } if use_case else None,
            "practice_summary": {
                "programs_total": len(exercises_list),
                "programs_done": guided_done,
                "mini_game_unlocked": guided_done >= 1,
                "mini_game_passed": prog.is_game_passed if prog else False
            }
        })
