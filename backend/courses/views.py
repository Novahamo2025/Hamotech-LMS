from rest_framework import status, views, permissions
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
        serialized_modules = ModuleDetailSerializer(modules, many=True, context={'request': request}).data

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


class CourseModulesListView(views.APIView):
    """
    Returns complete hierarchical learning track modules and topics for a course,
    with per-topic completion checkmarks, progress calculation, and Coursera/NxtWave player metadata.
    """
    def get(self, request, pk_or_slug):
        if str(pk_or_slug).isdigit():
            course = Course.objects.filter(pk=int(pk_or_slug)).first()
        else:
            course = Course.objects.filter(slug=pk_or_slug).first()
        if not course:
            course = Course.objects.first()
        if not course:
            return Response({"detail": "Course not found"}, status=status.HTTP_404_NOT_FOUND)

        from courses.translation_service import (
            repair_course_localized_titles,
            resolve_clean_title,
        )

        student = get_current_student(request)
        modules = course.modules.prefetch_related('topics__localized_lessons').order_by('sequence_number')
        repaired_titles_map = repair_course_localized_titles(course)

        modules_data = []
        total_topics = 0
        total_completed = 0

        for mod in modules:
            topics = mod.topics.all().order_by('order_number')
            mod_topics_data = []
            mod_completed = 0

            for top in topics:
                total_topics += 1
                is_completed = False
                status_str = "Open"
                if student:
                    tp = TopicProgress.objects.filter(student=student, topic=top).first()
                    if tp and tp.is_completed:
                        is_completed = True
                        mod_completed += 1
                        total_completed += 1
                        status_str = "Done"
                    elif tp and (tp.guided_programs_done > 0 or tp.is_tutorial_read):
                        status_str = "In progress"

                localized_titles = repaired_titles_map.get(top.id) or {
                    "en": top.lesson_title or top.name,
                }
                mod_topics_data.append({
                    "id": f"top_{mod.sequence_number}{top.order_number}",
                    "topic_id": top.id,
                    "moduleId": f"mod_{str(mod.sequence_number).zfill(2)}",
                    "module_id": mod.id,
                    "order": top.order_number,
                    "title": top.name,
                    "lesson_title": top.lesson_title or top.name,
                    "localized_titles": localized_titles,
                    "summary": top.summary or "",
                    "durationMinutes": 15,
                    "isCompleted": is_completed,
                    "status": status_str,
                    "hasPractice": True,
                    "hasGame": True,
                    "recordingUrl": f"/recordings/top_{mod.sequence_number}{top.order_number}"
                })

            from assessments.models import Question as QuizQuestion, MCQSet, PracticeAttempt
            quiz_set = MCQSet.objects.filter(module=mod, set_number=0).first()
            quiz_questions_count = quiz_set.questions.count() if quiz_set else 0
            quiz_best_score = None
            if quiz_set and student:
                best_attempt = PracticeAttempt.objects.filter(
                    student=student, mcq_set=quiz_set
                ).order_by('-score').first()
                if best_attempt:
                    quiz_best_score = best_attempt.score

            pct = int((mod_completed / len(topics)) * 100) if topics.exists() else 0
            mod_state = "AVAILABLE" if mod.sequence_number == 1 else "LOCKED"
            if mod_completed > 0 and mod_completed < len(topics):
                mod_state = "IN_PROGRESS"
            elif mod_completed == len(topics) and len(topics) > 0:
                mod_state = "PASSED"

            mod_clean_en = resolve_clean_title(mod.name, "en")
            mod_localized_names = {
                "en": mod_clean_en,
                "te": resolve_clean_title(mod.name, "te") or mod_clean_en,
                "ta": resolve_clean_title(mod.name, "ta") or mod_clean_en,
                "ms": resolve_clean_title(mod.name, "ms") or mod_clean_en,
            }

            modules_data.append({
                "id": f"mod_{str(mod.sequence_number).zfill(2)}",
                "module_id": mod.id,
                "courseId": str(course.id),
                "order": mod.sequence_number,
                "title": mod_clean_en,
                "localized_names": mod_localized_names,
                "description": mod.description,
                "state": mod_state,
                "completionPercentage": pct,
                "totalTopics": len(topics),
                "completedTopics": mod_completed,
                "quizQuestionsCount": quiz_questions_count,
                "quizBestScore": quiz_best_score,
                "topics": mod_topics_data
            })

        course_pct = int((total_completed / total_topics) * 100) if total_topics > 0 else 0
        course_localized_titles = {
            "en": course.title,
            "te": resolve_clean_title(course.title, "te") or course.title,
            "ta": resolve_clean_title(course.title, "ta") or course.title,
            "ms": resolve_clean_title(course.title, "ms") or course.title,
        }

        return Response({
            "course": {
                "id": course.id,
                "title": course.title,
                "localized_titles": course_localized_titles,
                "slug": course.slug,
                "total_topics": total_topics,
                "completed_topics": total_completed,
                "progress_percentage": course_pct,
            },
            "modules": modules_data
        })


class TopicCompleteToggleView(views.APIView):
    """
    Toggles or marks a topic completed for the student (Coursera / NxtWave checkmark tick).
    """
    def _resolve_topic(self, pk):
        topic = None
        pk_str = str(pk).strip()
        if pk_str.isdigit():
            topic = Topic.objects.filter(pk=int(pk_str)).first()
        elif '.' in pk_str and all(part.isdigit() for part in pk_str.split('.')):
            parts = pk_str.split('.')
            topic = Topic.objects.filter(module__sequence_number=int(parts[0]), order_number=int(parts[1])).first()
        elif pk_str.startswith('top_'):
            raw = pk_str.replace('top_', '')
            if raw.isdigit():
                topic = Topic.objects.filter(pk=int(raw)).first()
                if not topic and len(raw) == 2:
                    m_seq = int(raw[0])
                    t_ord = int(raw[1])
                    topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
                elif not topic and len(raw) >= 3:
                    m_seq = int(raw[0])
                    t_ord = int(raw[1:])
                    topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
            elif '_' in raw:
                parts = raw.split('_')
                if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
                    topic = Topic.objects.filter(module__sequence_number=int(parts[0]), order_number=int(parts[1])).first()
        if not topic:
            topic = Topic.objects.filter(name__icontains=pk_str).first()
        return topic

    def post(self, request, pk):
        topic = self._resolve_topic(pk)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        student = get_current_student(request)
        if not student:
            return Response({"detail": "Authentication required"}, status=status.HTTP_401_UNAUTHORIZED)

        from django.utils import timezone
        prog, _ = TopicProgress.objects.get_or_create(student=student, topic=topic)

        action = request.data.get('action')  # 'toggle' or 'complete' or 'uncomplete'
        if action == 'uncomplete':
            prog.is_completed = False
        elif action == 'toggle':
            prog.is_completed = not prog.is_completed
        else:
            prog.is_completed = True

        if prog.is_completed:
            prog.completed_at = timezone.now()
            prog.is_tutorial_read = True
        else:
            prog.completed_at = None
        prog.save()

        # Find next topic
        next_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number + 1).first()
        if not next_topic:
            next_mod = Module.objects.filter(course=topic.module.course, sequence_number=topic.module.sequence_number + 1).first()
            if next_mod:
                next_topic = next_mod.topics.order_by('order_number').first()

        next_topic_id = f"top_{next_topic.module.sequence_number}{next_topic.order_number}" if next_topic else None

        return Response({
            "success": True,
            "topic_id": topic.id,
            "string_id": f"top_{topic.module.sequence_number}{topic.order_number}",
            "is_completed": prog.is_completed,
            "next_topic_id": next_topic_id,
            "message": f"Topic '{topic.name}' {'completed ✓' if prog.is_completed else 'marked as pending'}."
        })

def build_blocks_from_localized_lesson(topic, lang='en'):
    """
    Builds rich W3Schools / GeeksforGeeks blocks directly from instructor-authored
    LocalizedLesson, RealUseCase, and PracticeExercise data with localized UI labels.
    """
    from courses.translation_service import BLOCK_LABELS_I18N

    lang_key = lang if lang in BLOCK_LABELS_I18N else 'en'
    lbl_i18n = BLOCK_LABELS_I18N[lang_key]

    lesson = None
    if hasattr(topic, 'localized_lessons'):
        lesson = topic.localized_lessons.filter(language_code=lang_key).first()
        if not lesson and lang_key != 'en':
            lesson = topic.localized_lessons.filter(language_code='en').first()
        if not lesson:
            lesson = topic.localized_lessons.first()

    if not lesson or (not lesson.what_and_why and not lesson.syntax_sample and not lesson.title):
        return None

    ex = topic.exercises.first() if hasattr(topic, 'exercises') else None
    seq = topic.module.sequence_number if topic.module else 1
    ord_num = topic.order_number or 1
    lesson_title = lesson.title or topic.lesson_title or topic.name
    blocks = []

    # 1. Main Heading
    blocks.append({
        "id": f"blk_h1_{topic.id}",
        "type": "heading",
        "level": 1,
        "text": f"{seq}.{ord_num} {lesson_title}"
    })

    # 2. Parse what_and_why paragraphs & sections with automatic Python code detection
    import re as _re

    def _is_python_code_line(raw_line, prev_code=False):
        t = raw_line.strip()
        if not t or t.lower() in ('for example:', 'example:', 'here:', 'output:', 'correct:', 'incorrect:'):
            return False
        if t.startswith(('- ', '• ', '* ')) or _re.match(r'^\d+[\.\)]\s+', t):
            return False
        if _re.match(r'^(?:Note|Important|Remember|Tip|Warning|Example|For example|Output|Correct|Incorrect):', t, _re.I):
            return False
        if _re.match(r'^#{2,6}\s+', t):
            return False
        if t.startswith('#'):
            return True
        if _re.match(r'^(?:if\s+.+:|elif\s+.+:|else\s*:|for\s+.+\s+in\s+.+:|while\s+.+:|def\s+[a-zA-Z_].*:|class\s+[a-zA-Z_].*:|return\b|import\s+\w+|from\s+\w+\s+import\s+)', t):
            return True
        if prev_code and (raw_line.startswith('    ') or raw_line.startswith('\t')):
            return True
        if _re.search(r'[\u0B80-\u0BFF\u0C00-\u0C7F]', t):
            return False
        if _re.match(r'^(?:print|input|len|type|int|float|str|bool|list|dict|set|tuple|range|sum)\s*\(.*\)\s*(?:#.*)?$', t) and not _re.search(r'\)\s+[a-zA-Z]{2,}', t):
            return True
        if _re.match(r'^(?:[a-zA-Z_][a-zA-Z0-9_]*|\d+[a-zA-Z_][a-zA-Z0-9_]*)\s*(?:\+|-|\*|\/|%|\/\/|\*\*)?=\s*.+$', t) and 'http' not in t.lower():
            return True
        return False

    raw_what_why = (lesson.what_and_why or "").strip()
    if raw_what_why:
        paragraphs = [p.strip() for p in raw_what_why.split('\n\n') if p.strip()]
        for idx, p in enumerate(paragraphs):
            if p.startswith('Why ') or p.endswith('?') or (len(p) < 60 and (p[0].isdigit() and p[1:3] in ['. ', ') '])):
                blocks.append({
                    "id": f"blk_h2_{topic.id}_{idx}",
                    "type": "heading",
                    "level": 2,
                    "text": p
                })
                continue

            # Split mixed paragraph lines into prose vs code segments
            lines = p.split('\n')
            seg_buf = []
            seg_type = None
            seg_idx = 0

            def _flush_seg():
                nonlocal seg_buf, seg_type, seg_idx
                joined = '\n'.join(seg_buf).strip()
                seg_buf = []
                if not joined:
                    seg_type = None
                    return
                if seg_type == 'code':
                    # Merge with immediately preceding code block if present
                    if blocks and blocks[-1].get('type') == 'code':
                        blocks[-1]['code'] = f"{blocks[-1]['code']}\n{joined}"
                    else:
                        blocks.append({
                            "id": f"blk_code_snippet_{topic.id}_{idx}_{seg_idx}",
                            "type": "code",
                            "title": lbl_i18n["example_title"],
                            "language": "python",
                            "code": joined,
                            "expected_output": "3000" if "price * quantity" in joined else ("15" if "score" in joined else "")
                        })
                else:
                    blocks.append({
                        "id": f"blk_p_{topic.id}_{idx}_{seg_idx}",
                        "type": "paragraph",
                        "text": joined
                    })
                seg_idx += 1
                seg_type = None

            for raw_l in lines:
                nxt = 'code' if _is_python_code_line(raw_l, seg_type == 'code') else 'prose'
                if seg_type != nxt:
                    _flush_seg()
                    seg_type = nxt
                seg_buf.append(raw_l if nxt == 'code' else raw_l.strip())
            _flush_seg()

    # 3. Syntax Sample Code Block
    syntax = (lesson.syntax_sample or "").strip()
    if syntax:
        blocks.append({
            "id": f"blk_h2_syntax_{topic.id}",
            "type": "heading",
            "level": 2,
            "text": lbl_i18n["syntax_heading"]
        })
        expected_output = "Ravi 20 85.5" if "student_name" in syntax else lbl_i18n["executed_ok"]
        blocks.append({
            "id": f"blk_code_main_{topic.id}",
            "type": "code",
            "title": f"{lesson_title} - {lbl_i18n['code_syntax_suffix']}",
            "language": "python",
            "code": syntax,
            "expected_output": expected_output
        })

    # 4. Line by line explanation Table
    lbl = (lesson.line_by_line_explanation or "").strip()
    if lbl:
        lbl_lines = [l.strip() for l in lbl.split('\n') if l.strip() and not l.startswith('Here:')]
        if lbl_lines:
            rows = []
            for idx, line in enumerate(lbl_lines, 1):
                if 'stores' in line:
                    parts = line.split('stores')
                    rows.append([parts[0].strip(), "Stores " + parts[1].strip()])
                else:
                    rows.append([f"{idx}", line])
            if rows:
                blocks.append({
                    "id": f"blk_tbl_lbl_{topic.id}",
                    "type": "table",
                    "title": lbl_i18n["table_title"],
                    "headers": [lbl_i18n["table_col_1"], lbl_i18n["table_col_2"]],
                    "rows": rows
                })

    # 5. Common Mistakes Callout Note
    mistakes = (lesson.common_mistakes or "").strip()
    if mistakes:
        blocks.append({
            "id": f"blk_note_mistakes_{topic.id}",
            "type": "note",
            "variant": "warning",
            "title": lbl_i18n["mistakes_title"],
            "text": mistakes
        })

    # 6. Practice Exercise
    if ex:
        starter = ex.starter_code or f"# Practice Exercise: {ex.title}\n"
        sol = starter
        if "remaining_fee = 0" in starter:
            sol = starter.replace("remaining_fee = 0", "remaining_fee = total_fee - paid_amount")
            sol = sol.replace('student_name = ""', 'student_name = "Ravi"')
            sol = sol.replace('course_name = ""', 'course_name = "Python Full Stack"')
            sol = sol.replace('total_fee = 0', 'total_fee = 50000')
            sol = sol.replace('paid_amount = 0', 'paid_amount = 20000')

        ex_title = ex.title or lesson_title
        ex_prompt = ex.prompt or "Write a Python program applying the concepts from this lesson."
        ex_hint = ex.hint or "Check variable assignments and mathematical operations."
        if lang_key != 'en':
            from courses.translation_service import translate_text
            ex_title = translate_text(ex_title, lang_key) or ex_title
            ex_prompt = translate_text(ex_prompt, lang_key) or ex_prompt
            ex_hint = translate_text(ex_hint, lang_key) or ex_hint

        blocks.append({
            "id": f"blk_practice_{topic.id}",
            "type": "practice",
            "title": (
                ex_title
                if ex_title.lower().startswith((lbl_i18n["practice_prefix"].lower(), "hands-on"))
                else f"{lbl_i18n['practice_prefix']}: {ex_title}"
            ),
            "prompt": ex_prompt,
            "starter_code": starter,
            "solution_code": sol,
            "hint": ex_hint,
            "explanation": ex_prompt
        })

    return blocks


def resolve_localized_lesson_and_blocks(topic, lang='en'):
    """
    Returns (lesson_obj, content_blocks, lesson_title) for the requested language.
    Translates & caches full modular content_blocks and prose in LocalizedLesson when lang != 'en'.
    """
    from courses.translation_service import (
        auto_generate_multilingual_lessons_for_topic,
        is_poor_translation,
        resolve_clean_title,
        strip_bilingual_english_glosses,
        translate_blocks,
        translate_text,
    )

    lang = (lang or 'en').lower().strip()
    if lang not in ('en', 'te', 'ta', 'ms'):
        lang = 'en'

    en_lesson = topic.localized_lessons.filter(language_code='en').first()
    base_blocks = topic.content_blocks if (isinstance(topic.content_blocks, list) and len(topic.content_blocks) > 0) else []

    if lang == 'en':
        blocks = base_blocks or build_blocks_from_localized_lesson(topic, 'en') or get_default_blocks_for_topic(topic, 'en')
        title = topic.lesson_title or (en_lesson.title if en_lesson else topic.name)
        return en_lesson, blocks, title

    lesson = topic.localized_lessons.filter(language_code=lang).first()
    needs_regen = (
        not lesson
        or is_poor_translation(lesson.title, lang)
        or (lesson.what_and_why and is_poor_translation(lesson.what_and_why, lang))
    )
    if needs_regen:
        try:
            auto_generate_multilingual_lessons_for_topic(topic)
            lesson = topic.localized_lessons.filter(language_code=lang).first()
        except Exception:
            pass

    if base_blocks:
        cached_blocks = lesson.content_blocks if (lesson and isinstance(lesson.content_blocks, list)) else []
        cache_valid = len(cached_blocks) == len(base_blocks) and len(cached_blocks) > 0
        if cache_valid:
            for b in cached_blocks:
                if not isinstance(b, dict) or b.get('type') not in ('paragraph', 'heading', 'subheading'):
                    continue
                txt = (b.get('text') or '').strip()
                if txt and is_poor_translation(txt, lang):
                    cache_valid = False
                    break

        if not cache_valid:
            translated_blocks = translate_blocks(base_blocks, lang)
            if lesson:
                lesson.content_blocks = translated_blocks
                lesson.save(update_fields=['content_blocks'])
            else:
                src_title = topic.lesson_title or topic.name
                trans_title = (translate_text(src_title, lang) or src_title)[:200]
                lesson = LocalizedLesson.objects.create(
                    topic=topic,
                    language_code=lang,
                    title=trans_title,
                    what_and_why=topic.notes_text or topic.summary or src_title,
                    syntax_sample='',
                    content_blocks=translated_blocks,
                )
            content_blocks = translated_blocks
        else:
            content_blocks = cached_blocks
    else:
        content_blocks = build_blocks_from_localized_lesson(topic, lang) or get_default_blocks_for_topic(topic, lang)

    raw_title = (lesson.title if lesson and lesson.title else None)
    if raw_title and not is_poor_translation(raw_title, lang):
        topic_lesson_title = strip_bilingual_english_glosses(raw_title, lang)
    else:
        topic_lesson_title = resolve_clean_title(topic.lesson_title or topic.name, lang) or topic.lesson_title or topic.name
    return lesson, content_blocks, topic_lesson_title


def resolve_topic_helper(pk, request=None):
    course_id = None
    if request:
        cid = request.query_params.get('course_id') or request.query_params.get('course')
        if cid and str(cid).isdigit():
            course_id = int(cid)

    topic = None
    pk_str = str(pk).strip()

    # 1. Decimal format e.g. "2.1"
    if '.' in pk_str and all(part.isdigit() for part in pk_str.split('.')):
        parts = pk_str.split('.')
        m_seq = int(parts[0])
        t_ord = int(parts[1])
        if course_id:
            topic = Topic.objects.filter(module__course_id=course_id, module__sequence_number=m_seq, order_number=t_ord).first()
        if not topic:
            # Default to Python Basics (course 1) if available
            topic = Topic.objects.filter(module__course_id=1, module__sequence_number=m_seq, order_number=t_ord).first()
        if not topic:
            topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
        if topic:
            return topic

    # 2. String format e.g. "top_21" or "top_2_1"
    if pk_str.startswith('top_'):
        raw = pk_str.replace('top_', '')
        if '_' in raw:
            parts = raw.split('_')
            if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
                m_seq = int(parts[0])
                t_ord = int(parts[1])
                if course_id:
                    topic = Topic.objects.filter(module__course_id=course_id, module__sequence_number=m_seq, order_number=t_ord).first()
                if not topic:
                    topic = Topic.objects.filter(module__course_id=1, module__sequence_number=m_seq, order_number=t_ord).first()
                if not topic:
                    topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
                if topic:
                    return topic
        elif len(raw) == 2 and raw.isdigit():
            m_seq = int(raw[0])
            t_ord = int(raw[1])
            if course_id:
                topic = Topic.objects.filter(module__course_id=course_id, module__sequence_number=m_seq, order_number=t_ord).first()
            if not topic:
                topic = Topic.objects.filter(module__course_id=1, module__sequence_number=m_seq, order_number=t_ord).first()
            if not topic:
                topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
            if topic:
                return topic
        elif len(raw) >= 3 and raw.isdigit() and not Topic.objects.filter(pk=int(raw)).exists():
            m_seq = int(raw[0])
            t_ord = int(raw[1:])
            if course_id:
                topic = Topic.objects.filter(module__course_id=course_id, module__sequence_number=m_seq, order_number=t_ord).first()
            if not topic:
                topic = Topic.objects.filter(module__course_id=1, module__sequence_number=m_seq, order_number=t_ord).first()
            if not topic:
                topic = Topic.objects.filter(module__sequence_number=m_seq, order_number=t_ord).first()
            if topic:
                return topic

    # 3. Numeric ID (PK) e.g. 59 or 1
    if pk_str.isdigit():
        topic = Topic.objects.filter(pk=int(pk_str)).first()
        if topic:
            return topic

    # 4. Search by name
    if not topic:
        topic = Topic.objects.filter(name__icontains=pk_str).first()
    if not topic:
        topic = Topic.objects.first()
    return topic


def get_default_blocks_for_topic(topic, lang='en'):
    """
    Returns rich W3Schools & GeeksforGeeks styled modular content blocks.
    Prioritizes localized lesson content authored by instructors (LocalizedLesson & PracticeExercise).
    Falls back to curated domain blocks if no instructor lesson exists yet.
    """
    # 1. Check if an instructor authored a localized lesson
    authored = build_blocks_from_localized_lesson(topic, lang)
    if authored:
        return authored
    topic_name = topic.name or "Lesson Overview"
    module_name = topic.module.name if topic.module else "Course Module"
    seq = topic.module.sequence_number if topic.module else 1
    order = topic.order_number or 1
    summary = topic.summary or topic.notes_text or f"In this lesson, we explore the fundamental concepts of {topic_name} and learn how to apply it in professional software development."

    name_lower = topic_name.lower()

    if "what is python" in name_lower or "intro" in name_lower or (seq == 1 and order == 1):
        return [
            {
                "id": "blk_h1_intro",
                "type": "heading",
                "level": 1,
                "text": "1.1 Introduction to Python & Architecture"
            },
            {
                "id": "blk_p_overview",
                "type": "paragraph",
                "text": "Python is a high-level, interpreted, general-purpose programming language designed with an emphasis on code readability and simplicity. Created by Guido van Rossum and first released in 1991, Python's design philosophy emphasizes programmer productivity and clean, readable code with its notable use of significant indentation."
            },
            {
                "id": "blk_note_highlight",
                "type": "note",
                "variant": "info",
                "title": "Why Python Dominates Modern Tech",
                "text": "Python consistently ranks as one of the most widely used programming languages worldwide. Its rich standard library and vibrant ecosystem power enterprise web backends, automated cloud pipelines, artificial intelligence, and data science platforms."
            },
            {
                "id": "blk_h2_first_code",
                "type": "heading",
                "level": 2,
                "text": "Writing Your First Python Code"
            },
            {
                "id": "blk_p_code_desc",
                "type": "paragraph",
                "text": "In Python, outputting text or computed results to the terminal requires just a single line using the built-in print() function. No class declarations or semicolons are needed."
            },
            {
                "id": "blk_code_sample",
                "type": "code",
                "title": "Python Hello World & Formatted String",
                "language": "python",
                "code": "# Hamotech LMS - First Python Lesson\nstudent_name = 'Alex Johnson'\ncourse_name = 'Full Stack Python Development'\n\nprint('Welcome to Hamotech Interactive Learning!')\nprint(f'Enrolled Student: {student_name}')\nprint(f'Learning Track: {course_name}')",
                "expected_output": "Welcome to Hamotech Interactive Learning!\nEnrolled Student: Alex Johnson\nLearning Track: Full Stack Python Development"
            },
            {
                "id": "blk_h2_comparison",
                "type": "heading",
                "level": 2,
                "text": "Feature Comparison: Python vs Traditional Languages"
            },
            {
                "id": "blk_table_compare",
                "type": "table",
                "title": "Language Architectural Comparison",
                "headers": ["Feature", "Python", "Java / C++"],
                "rows": [
                    ["Syntax Complexity", "Clean, concise, and close to English", "Verbose, boilerplate classes & strict semicolons"],
                    ["Type System", "Dynamically typed (inferred at runtime)", "Statically typed (must declare explicit types)"],
                    ["Execution Model", "Interpreted bytecode via CPython VM", "Compiled ahead of time or JVM JIT"],
                    ["Core Applications", "AI / ML, Django APIs, Automation Scripts", "Heavy enterprise systems, High-frequency trading"]
                ]
            },
            {
                "id": "blk_note_tip",
                "type": "note",
                "variant": "tip",
                "title": "Pro Tip for Clean Code",
                "text": "Always follow PEP 8 standards: use 4 spaces for indentation rather than tabs, and write descriptive variable names in snake_case (e.g. user_first_name)."
            },
            {
                "id": "blk_practice_1",
                "type": "practice",
                "title": "Practice Exercise: Format Your Welcome Card",
                "prompt": "Create two variables: `role` set to 'Software Engineer' and `company` set to 'Hamotech'. Use an f-string to print: `Role: Software Engineer at Hamotech`.",
                "starter_code": "# Declare your variables below\nrole = 'Software Engineer'\ncompany = 'Hamotech'\n\n# Print the formatted text using f-string\n",
                "solution_code": "role = 'Software Engineer'\ncompany = 'Hamotech'\nprint(f'Role: {role} at {company}')",
                "hint": "Use print(f'Role: {role} at {company}')",
                "explanation": "f-strings allow direct expression interpolation by enclosing variable names inside curly braces {} within a string prefixed by 'f'."
            }
        ]
    elif "variable" in name_lower or "data type" in name_lower or (seq == 2 and order == 1):
        return [
            {
                "id": "blk_h1_vars",
                "type": "heading",
                "level": 1,
                "text": f"{seq}.{order} {topic_name}"
            },
            {
                "id": "blk_p_vars_intro",
                "type": "paragraph",
                "text": "Variables in Python act as named references or containers for storing data values in computer memory. In Python, a variable is created the moment you first assign a value to it using the assignment operator (=). Python has no command for declaring a variable; it infers the data type dynamically."
            },
            {
                "id": "blk_note_vars_rule",
                "type": "note",
                "variant": "warning",
                "title": "Identifier Naming Rules",
                "text": "Variable names must start with a letter or an underscore (_). They cannot start with a number, and can only contain alphanumeric characters and underscores (A-z, 0-9, and _). Variable names are case-sensitive (age, Age, and AGE are three different variables)."
            },
            {
                "id": "blk_h2_datatypes",
                "type": "heading",
                "level": 2,
                "text": "Built-in Data Types in Python"
            },
            {
                "id": "blk_table_datatypes",
                "type": "table",
                "title": "Standard Python Primitive & Collection Types",
                "headers": ["Type", "Category", "Example", "Mutability"],
                "rows": [
                    ["int", "Numeric", "student_count = 45", "Immutable"],
                    ["float", "Numeric", "exam_average = 88.5", "Immutable"],
                    ["str", "Text Sequence", "course = 'Python 101'", "Immutable"],
                    ["bool", "Boolean", "is_certified = True", "Immutable"],
                    ["list", "Sequence", "marks = [85, 90, 95]", "Mutable"],
                    ["dict", "Mapping", "student = {'id': 101, 'name': 'Priya'}", "Mutable"]
                ]
            },
            {
                "id": "blk_code_vars_demo",
                "type": "code",
                "title": "Demonstration: Variable Assignment & Type Inspection",
                "language": "python",
                "code": "# Python Data Types & type() function\nstudent_id = 101          # int\nstudent_name = 'Priya'    # str\nfee_balance = 2500.50     # float\nis_enrolled = True        # bool\n\nprint(f'{student_name} (ID: {student_id})')\nprint(f'Fee Balance: ${fee_balance} | Enrolled: {is_enrolled}')\nprint('Types:', type(student_id).__name__, type(student_name).__name__, type(fee_balance).__name__)",
                "expected_output": "Priya (ID: 101)\nFee Balance: $2500.5 | Enrolled: True\nTypes: int str float"
            },
            {
                "id": "blk_practice_vars",
                "type": "practice",
                "title": "Practice Exercise: Calculate Course Total Price",
                "prompt": "Assign base_fee = 20000 and tax_rate = 0.18. Compute total_fee = base_fee * (1 + tax_rate). Print `Total Fee with Tax: 23600.0`.",
                "starter_code": "base_fee = 20000\ntax_rate = 0.18\n# Calculate total_fee and print\n",
                "solution_code": "base_fee = 20000\ntax_rate = 0.18\ntotal_fee = base_fee * (1 + tax_rate)\nprint(f'Total Fee with Tax: {total_fee}')",
                "hint": "total_fee = base_fee * (1 + tax_rate)\nprint(f'Total Fee with Tax: {total_fee}')",
                "explanation": "Multiplying an integer by a float results in a float in Python 3."
            }
        ]
    else:
        # Generic structured fallback for any topic
        return [
            {
                "id": "blk_h1_topic",
                "type": "heading",
                "level": 1,
                "text": f"{seq}.{order} {topic_name}"
            },
            {
                "id": "blk_p_topic_summary",
                "type": "paragraph",
                "text": summary
            },
            {
                "id": "blk_note_topic_key",
                "type": "note",
                "variant": "info",
                "title": "Core Learning Objective",
                "text": f"Understand the fundamental mechanics of {topic_name} and explore real-world use cases in production applications."
            },
            {
                "id": "blk_h2_code",
                "type": "heading",
                "level": 2,
                "text": "Code Implementation & Demonstration"
            },
            {
                "id": "blk_code_topic",
                "type": "code",
                "title": f"{topic_name} Implementation",
                "language": "python",
                "code": f"# Example code demonstrating {topic_name}\ndef execute_feature():\n    topic = '{topic_name}'\n    status = 'Completed'\n    return f'Module: {module_name} -> {topic} is {status}'\n\nprint(execute_feature())",
                "expected_output": f"Module: {module_name} -> {topic_name} is Completed"
            },
            {
                "id": "blk_practice_topic",
                "type": "practice",
                "title": f"Hands-on Exercise: {topic_name}",
                "prompt": f"Write a Python script that implements the principles of {topic_name} as discussed above.",
                "starter_code": f"# Hands-on practice for {topic_name}\ndef solve():\n    pass\n\nsolve()\n",
                "solution_code": f"# Solution for {topic_name}\ndef solve():\n    print('Solved: {topic_name}')\n\nsolve()",
                "hint": f"Review the example code above demonstrating {topic_name}.",
                "explanation": f"Understanding {topic_name} provides practical software engineering foundations."
            }
        ]


class TopicTutorialReaderView(views.APIView):
    """
    Screen S07: Topic tutorial reader
    Supports English/Telugu/Tamil switch via ?lang=en|te|ta
    Supports both integer ID (e.g. 1) and string ID (e.g. 'top_11').
    Returns both snake_case and camelCase (matching TypeScript TopicTutorial interface).
    Supports GET (read) and PUT / PATCH (admin/trainer live content updates).
    """
    def _resolve_topic(self, pk):
        return resolve_topic_helper(pk, getattr(self, 'request', None))

    def get(self, request, pk):
        topic = self._resolve_topic(pk)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        lang = request.query_params.get('lang', 'en').lower()
        if lang not in ['en', 'te', 'ta', 'ms']:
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
        next_topic_id = str(next_topic.id) if next_topic else None
        prev_topic_id = str(prev_topic.id) if prev_topic else None

        default_code = lesson.syntax_sample if (lesson and lesson.syntax_sample) else "student_name = 'Ravi Kumar'\nscore = 95\nprint(f'{student_name} scored {score}%')"

        guided_done = prog.guided_programs_done if prog else 0

        # Structured response combining both TypeScript frontend contract & backend keys
        lesson_resolved, content_blocks, topic_lesson_title = resolve_localized_lesson_and_blocks(topic, lang)
        if lesson_resolved:
            lesson = lesson_resolved
        return Response({
            # Frontend TopicTutorial interface fields:
            "id": topic_str_id,
            "moduleId": f"mod_{str(topic.module.sequence_number).zfill(2)}",
            "moduleTitle": f"Module {topic.module.sequence_number}: {topic.module.name}",
            "order": topic.order_number,
            "language": lang,
            "lesson_title": topic_lesson_title,
            "content_blocks": content_blocks,
            "content_status": topic.content_status or "published",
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
            "next_topic": {
                "id": next_topic.id,
                "order_number": next_topic.order_number,
                "name": next_topic.name,
                "order_display": f"{topic.module.sequence_number}.{next_topic.order_number}"
            } if next_topic else None,
            "prev_topic": {
                "id": prev_topic.id,
                "order_number": prev_topic.order_number,
                "name": prev_topic.name,
                "order_display": f"{topic.module.sequence_number}.{prev_topic.order_number}"
            } if prev_topic else None,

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
                {"code": "ta", "label": "Tamil"},
                {"code": "ms", "label": "Melayu"}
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

    def put(self, request, pk):
        """
        Updates topic tutorial content directly (explanation, syntax code, real-world scenario, exercises).
        """
        topic = self._resolve_topic(pk)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        lang = data.get('language') or request.query_params.get('lang', 'en').lower()
        if lang not in ['en', 'te', 'ta', 'ms']:
            lang = 'en'

        title = data.get('title')
        if title:
            topic.name = title.strip()
            topic.save()

        summary = data.get('summary')
        if summary:
            topic.summary = summary.strip()
            topic.save()

        # Update or create localized lesson
        what_and_why = data.get('what_and_why') or data.get('explanation')
        syntax_sample = data.get('syntax_sample') or data.get('code') or data.get('defaultCode')
        line_by_line = data.get('line_by_line_explanation')
        common_mistakes = data.get('common_mistakes')

        lesson, _ = LocalizedLesson.objects.get_or_create(topic=topic, language_code=lang)
        if title:
            lesson.title = title
        if what_and_why is not None:
            lesson.what_and_why = what_and_why
        if syntax_sample is not None:
            lesson.syntax_sample = syntax_sample
        if line_by_line is not None:
            lesson.line_by_line_explanation = line_by_line
        if common_mistakes is not None:
            lesson.common_mistakes = common_mistakes
        lesson.save()

        # Update or create real use case
        use_case_data = data.get('real_use_case')
        if use_case_data:
            from courses.models import RealUseCase
            use_case, _ = RealUseCase.objects.get_or_create(topic=topic)
            if 'feature_name' in use_case_data:
                use_case.feature_name = use_case_data['feature_name']
            if 'description' in use_case_data or 'project_context' in use_case_data:
                use_case.project_context = use_case_data.get('description') or use_case_data.get('project_context', '')
            if 'sample_code' in use_case_data:
                use_case.sample_code = use_case_data['sample_code']
            use_case.save()

        # Update practice exercise if provided
        exercise_data = data.get('exercise')
        if exercise_data:
            from learning.models import PracticeExercise
            ex = topic.exercises.first()
            if not ex:
                ex = PracticeExercise.objects.create(topic=topic, sequence_number=1)
            if 'title' in exercise_data:
                ex.title = exercise_data['title']
            if 'prompt' in exercise_data or 'description' in exercise_data:
                ex.prompt = exercise_data.get('prompt') or exercise_data.get('description', '')
            if 'starter_code' in exercise_data or 'starterCode' in exercise_data:
                ex.starter_code = exercise_data.get('starter_code') or exercise_data.get('starterCode', '')
            ex.save()

        # Update modular lesson blocks and metadata if provided
        if 'lesson_title' in data:
            topic.lesson_title = str(data['lesson_title']).strip()
        if 'content_status' in data:
            st = str(data['content_status']).strip().lower()
            if st in ['skeleton', 'draft', 'published']:
                topic.content_status = st
        if 'content_blocks' in data and isinstance(data['content_blocks'], list):
            topic.content_blocks = data['content_blocks']
        elif lang == 'en' or use_case_data or exercise_data:
            # Keep modular blocks synchronized when English notes/use-case/exercise are saved
            built_blocks = build_blocks_from_localized_lesson(topic, 'en')
            if built_blocks:
                topic.content_blocks = built_blocks
                LocalizedLesson.objects.filter(topic=topic, language_code='en').update(
                    content_blocks=built_blocks
                )
        topic.save()

        if lang == 'en':
            try:
                from courses.translation_service import schedule_multilingual_generation
                schedule_multilingual_generation(
                    topic,
                    english_data={
                        "title": topic.lesson_title or lesson.title or topic.name,
                        "what_and_why": lesson.what_and_why or topic.summary or topic.name,
                        "syntax_sample": lesson.syntax_sample or "",
                        "line_by_line_explanation": lesson.line_by_line_explanation or "",
                        "common_mistakes": lesson.common_mistakes or "",
                    },
                )
            except Exception as e:
                import logging
                logging.getLogger(__name__).warning(f"Tutorial PUT translation sync warning: {e}")

        return self.get(request, pk)

    def patch(self, request, pk):
        return self.put(request, pk)


class TopicLessonManageView(views.APIView):
    """
    Endpoint for Admin & Trainer to manage interactive modular lesson content
    (headings, subheadings, paragraphs, code examples + expected output,
    images, tables, callout notes, and practice exercises).
    """
    permission_classes = [permissions.AllowAny]

    def _resolve_topic(self, pk):
        return resolve_topic_helper(pk, getattr(self, 'request', None))

    def get(self, request, pk):
        topic = self._resolve_topic(pk)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        next_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number + 1).first()
        prev_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number - 1).first()

        lang = request.query_params.get('lang', 'en').lower()
        if lang not in ['en', 'te', 'ta', 'ms']:
            lang = 'en'
        _, content_blocks, topic_lesson_title = resolve_localized_lesson_and_blocks(topic, lang)

        return Response({
            "id": topic.id,
            "topic_id": topic.id,
            "module_id": topic.module.id,
            "module_number": topic.module.sequence_number,
            "module_name": topic.module.name,
            "order_number": topic.order_number,
            "order_display": f"{topic.module.sequence_number}.{topic.order_number}",
            "course_id": topic.module.course.id,
            "course_title": topic.module.course.title,
            "name": topic.name,
            "lesson_title": topic_lesson_title,
            "content_status": topic.content_status or "published",
            "content_blocks": content_blocks,
            "notes_text": topic.notes_text,
            "pdf_url": topic.pdf_url,
            "prev_topic": {
                "id": prev_topic.id,
                "name": prev_topic.name,
                "order_number": prev_topic.order_number,
                "order_display": f"{topic.module.sequence_number}.{prev_topic.order_number}"
            } if prev_topic else None,
            "next_topic": {
                "id": next_topic.id,
                "name": next_topic.name,
                "order_number": next_topic.order_number,
                "order_display": f"{topic.module.sequence_number}.{next_topic.order_number}"
            } if next_topic else None,
        })

    def put(self, request, pk):
        topic = self._resolve_topic(pk)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        if "lesson_title" in data:
            topic.lesson_title = str(data["lesson_title"]).strip()
        if "name" in data and not topic.lesson_title:
            topic.lesson_title = str(data["name"]).strip()
        if "content_status" in data:
            st = str(data["content_status"]).strip().lower()
            if st in ["skeleton", "draft", "published"]:
                topic.content_status = st
        if "content_blocks" in data and isinstance(data["content_blocks"], list):
            topic.content_blocks = data["content_blocks"]
        if "notes_text" in data:
            topic.notes_text = str(data["notes_text"]).strip()
        if "pdf_url" in data:
            topic.pdf_url = str(data["pdf_url"]).strip()

        topic.save()

        # Keep English LocalizedLesson synchronized with modular blocks
        en_prose_parts = [
            b.get("text", "").strip()
            for b in (topic.content_blocks or [])
            if isinstance(b, dict) and b.get("type") in ("paragraph", "note") and b.get("text")
        ]
        en_code_block = next(
            (b.get("code", "") for b in (topic.content_blocks or []) if isinstance(b, dict) and b.get("type") == "code" and b.get("code")),
            ""
        )
        en_defaults = {
            "title": (topic.lesson_title or topic.name)[:200],
            "content_blocks": topic.content_blocks or [],
        }
        if en_prose_parts:
            en_defaults["what_and_why"] = "\n\n".join(en_prose_parts[:6])
        if en_code_block:
            en_defaults["syntax_sample"] = en_code_block
        LocalizedLesson.objects.update_or_create(
            topic=topic,
            language_code="en",
            defaults=en_defaults,
        )

        # Optionally store pre-translated content_blocks if explicitly supplied, otherwise auto-generate
        localized_blocks_map = data.get("localized_content_blocks")
        if isinstance(localized_blocks_map, dict):
            for lcode, lblocks in localized_blocks_map.items():
                if lcode in ('te', 'ta', 'ms') and isinstance(lblocks, list):
                    existing_loc = LocalizedLesson.objects.filter(topic=topic, language_code=lcode).first()
                    LocalizedLesson.objects.update_or_create(
                        topic=topic,
                        language_code=lcode,
                        defaults={
                            "title": (existing_loc.title if existing_loc and existing_loc.title else (topic.lesson_title or topic.name))[:200],
                            "what_and_why": (existing_loc.what_and_why if existing_loc and existing_loc.what_and_why else (topic.notes_text or topic.summary or topic.name)),
                            "syntax_sample": existing_loc.syntax_sample if existing_loc else "",
                            "content_blocks": lblocks,
                        }
                    )
        else:
            # Schedule multilingual explanations & translated blocks cleanly without timing out the HTTP PUT
            try:
                from courses.translation_service import schedule_multilingual_generation
                schedule_multilingual_generation(topic)
            except Exception as e:
                import logging
                logging.getLogger(__name__).warning(f"Auto translation generation error: {e}")

        return self.get(request, pk)

    def post(self, request, pk):
        return self.put(request, pk)


class TopicAutoTranslateView(views.APIView):
    """
    POST /api/topics/<pk>/auto-translate/
    Automatically generates multilingual explanations in Telugu, Tamil, and Melayu
    from the current editorial notes and content.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        topic = resolve_topic_helper(pk, request)
        if not topic:
            return Response({"detail": "Topic not found"}, status=status.HTTP_404_NOT_FOUND)

        data = request.data or {}
        title = (data.get('title') or data.get('lesson_title') or topic.lesson_title or topic.name).strip()
        if isinstance(data.get('content_blocks'), list):
            topic.content_blocks = data['content_blocks']
            topic.lesson_title = title
            topic.save()
        what_and_why = (data.get('what_and_why') or data.get('notes_text') or topic.notes_text or topic.summary or f"Overview for {title}").strip()
        line_by_line = (data.get('line_by_line_explanation') or '').strip()
        common_mistakes = (data.get('common_mistakes') or '').strip()
        syntax_sample = (data.get('syntax_sample') or data.get('code') or '').strip()

        from courses.translation_service import (
            get_multilingual_translations_payload,
            schedule_multilingual_generation,
        )

        # Persist immediately for instant preview, and schedule full content_blocks translation asynchronously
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
            "message": "Multilingual explanations automatically generated for Telugu, Tamil, and Melayu.",
            "topic_id": topic.id,
            "title": title,
            "translations": translations
        }, status=status.HTTP_200_OK)
