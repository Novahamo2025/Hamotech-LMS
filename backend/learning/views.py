from rest_framework import status, views, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import (
    PracticeExercise, CodeAttempt, GameChallenge,
    GameAttempt, TopicProgress, ModuleProgress
)
from .serializers import (
    PracticeExerciseSerializer, GameChallengeSerializer,
    TopicProgressSerializer, ModuleProgressSerializer
)
from .runner import run_python_code, evaluate_tests
from .unlock_engine import get_module_status_details, evaluate_and_unlock_next_module
from courses.models import Topic, Module, Course
from accounts.models import User

def get_current_student(request):
    if request.user.is_authenticated:
        return request.user
    student_id = request.headers.get('X-Student-Id') or request.query_params.get('student_id')
    if student_id:
        return User.objects.filter(id=student_id).first()
    return User.objects.filter(role='STUDENT').first()

class TopicExercisesListView(views.APIView):
    """Screen S08: Guided coding practice - 5 programs per topic with editor and tests."""
    def get(self, request, topic_id):
        topic = get_object_or_404(Topic, pk=topic_id)
        exercises = topic.exercises.all().order_by('sequence_number')
        serializer = PracticeExerciseSerializer(exercises, many=True, context={'request': request})
        
        student = get_current_student(request)
        streak_days = student.streak_days if student else 7
        
        return Response({
            "topic_id": topic.id,
            "topic_name": topic.name,
            "module_number": topic.module.sequence_number,
            "streak_days": streak_days,
            "exercises": serializer.data
        })

class ExerciseRunCodeView(views.APIView):
    """Executes code against sample input without grading."""
    def post(self, request, pk):
        exercise = get_object_or_404(PracticeExercise, pk=pk)
        code = request.data.get('code', '')
        custom_input = request.data.get('input', exercise.sample_input)

        res = run_python_code(code, test_input=custom_input)
        return Response({
            "success": res['success'],
            "stdout": res['stdout'],
            "stderr": res['stderr'],
            "sample_passed": res['stdout'].strip() == exercise.sample_output.strip() if exercise.sample_output else res['success']
        })

class ExerciseSubmitCodeView(views.APIView):
    """Submits code, tests against sample + hidden test cases, records attempt and updates progress."""
    def post(self, request, pk):
        exercise = get_object_or_404(PracticeExercise, pk=pk)
        code = request.data.get('code', '')
        student = get_current_student(request)
        if not student:
            return Response({"detail": "Student account required"}, status=status.HTTP_401_UNAUTHORIZED)

        # Build complete test cases list: sample + hidden
        all_tests = []
        if exercise.sample_input or exercise.sample_output:
            all_tests.append({"input": exercise.sample_input, "expected": exercise.sample_output})
        if exercise.hidden_tests:
            all_tests.extend(exercise.hidden_tests)

        eval_result = evaluate_tests(code, all_tests)
        attempt_status = 'passed' if eval_result['passed'] else 'failed'

        # Record code attempt
        attempt = CodeAttempt.objects.create(
            student=student,
            exercise=exercise,
            submitted_code=code,
            status=attempt_status,
            passed_tests=eval_result['passed_count'],
            total_tests=eval_result['total_count'],
            execution_output=json_summary(eval_result)
        )

        # Update topic progress
        if eval_result['passed']:
            prog, _ = TopicProgress.objects.get_or_create(student=student, topic=exercise.topic)
            # Count how many distinct exercises are passed
            passed_count = CodeAttempt.objects.filter(
                student=student,
                exercise__topic=exercise.topic,
                status='passed'
            ).values('exercise').distinct().count()
            
            prog.guided_programs_done = passed_count
            prog.check_completion()
            prog.save()

        return Response({
            "status": attempt_status,
            "passed": eval_result['passed'],
            "passed_tests": eval_result['passed_count'],
            "total_tests": eval_result['total_count'],
            "test_results": eval_result['test_results'],
            "message": "All test cases passed!" if eval_result['passed'] else "Some tests failed. Check output and retry."
        })

def json_summary(eval_res):
    return f"Passed {eval_res['passed_count']}/{eval_res['total_count']} test cases."

class TopicGameChallengeView(views.APIView):
    """Screen S09: Mini coding game - predict output / bug fix."""
    def get(self, request, topic_id):
        topic = get_object_or_404(Topic, pk=topic_id)
        game = topic.game_challenges.first()
        if not game:
            # Fallback default game challenge
            game = GameChallenge.objects.create(
                topic=topic,
                title="Game: Predict the output",
                question="What is printed?",
                code_snippet="x = \"5\"\nprint(x + x)",
                options=["A. 10", "B. 55", "C. Error"],
                correct_answer="B. 55",
                hint="In Python, adding two strings concatenates them together.",
                points=100
            )

        student = get_current_student(request)
        best_attempt = GameAttempt.objects.filter(student=student, game=game).order_by('-score').first() if student else None

        return Response({
            "game_id": game.id,
            "topic_id": topic.id,
            "topic_name": topic.name,
            "title": game.title,
            "question": game.question,
            "code_snippet": game.code_snippet,
            "options": game.options,
            "hint": game.hint,
            "max_points": game.points,
            "current_score": best_attempt.score if best_attempt else 60,
            "is_passed": best_attempt.is_passed if best_attempt else False
        })

class TopicGameSubmitView(views.APIView):
    """Submits answer to mini coding game and validates server-side."""
    def post(self, request, pk):
        game = get_object_or_404(GameChallenge, pk=pk)
        selected_answer = request.data.get('selected_answer', '').strip()
        hints_used = int(request.data.get('hints_used', 0))
        student = get_current_student(request)

        # Check correct answer (supports exact match or starting letter e.g. "B" or "B. 55")
        is_correct = (
            selected_answer.lower() == game.correct_answer.lower() or
            selected_answer.split('.')[0].strip() == game.correct_answer.split('.')[0].strip() or
            selected_answer.split('.')[-1].strip() == game.correct_answer.split('.')[-1].strip()
        )

        score = max(50, game.points - (hints_used * 20)) if is_correct else 0

        if student:
            GameAttempt.objects.create(
                student=student,
                game=game,
                selected_answer=selected_answer,
                is_passed=is_correct,
                score=score,
                hints_used=hints_used
            )
            if is_correct:
                prog, _ = TopicProgress.objects.get_or_create(student=student, topic=game.topic)
                prog.is_game_passed = True
                prog.check_completion()
                prog.save()

        return Response({
            "is_correct": is_correct,
            "score_awarded": score,
            "correct_answer": game.correct_answer,
            "explanation": game.hint or "Adding two string variables performs string concatenation in Python."
        })

class TopicCompletionView(views.APIView):
    """
    Screen S10: Topic completion checklist before the next topic.
    Checks:
    1. Read the tutorial
    2. 5 guided programs
    3. Mini game
    4. Topic check quiz
    """
    def get(self, request, pk):
        topic = get_object_or_404(Topic, pk=pk)
        student = get_current_student(request)
        prog, _ = TopicProgress.objects.get_or_create(student=student, topic=topic) if student else (None, False)

        tutorial_read = prog.is_tutorial_read if prog else True
        programs_done = prog.guided_programs_done if prog else 5
        game_passed = prog.is_game_passed if prog else True
        quiz_done = prog.is_completed if prog else False

        # Next topic
        next_topic = Topic.objects.filter(
            module=topic.module,
            order_number=topic.order_number + 1
        ).first()

        return Response({
            "topic_id": topic.id,
            "module_id": topic.module.id,
            "title": f"Topic {topic.module.sequence_number}.{topic.order_number} completed?",
            "checklist": {
                "read_tutorial": "Done" if tutorial_read else "Pending",
                "guided_programs": f"{programs_done} of 5",
                "mini_game": "Passed" if game_passed else "Pending",
                "topic_check_quiz": "Done" if quiz_done else "Pending"
            },
            "all_satisfied": tutorial_read and (programs_done >= 5) and game_passed,
            "reflection": prog.reflection if prog else "",
            "next_topic": {
                "id": next_topic.id,
                "order_number": next_topic.order_number,
                "name": next_topic.name
            } if next_topic else None
        })

    def post(self, request, pk):
        topic = get_object_or_404(Topic, pk=pk)
        student = get_current_student(request)
        reflection = request.data.get('reflection', 'Confident')

        if student:
            prog, _ = TopicProgress.objects.get_or_create(student=student, topic=topic)
            prog.reflection = reflection
            prog.is_completed = True
            prog.completed_at = timezone.now()
            prog.save()

        next_topic = Topic.objects.filter(module=topic.module, order_number=topic.order_number + 1).first()
        return Response({
            "message": f"Topic {topic.name} marked as complete!",
            "next_topic_id": next_topic.id if next_topic else None
        })

class LockedModuleStateView(views.APIView):
    """
    Screen S27: Locked module state
    What the student sees when a module is still locked:
    - Requirements: All Module 1 topics (4 of 6), Mock exam 70+ (Best 64), Live project approved (Pending)
    - Do this next: Finish topics 1.5 and 1.6, then retake the mock exam.
    - [Continue Module 1]
    """
    def get(self, request, pk):
        module = get_object_or_404(Module, pk=pk)
        student = get_current_student(request)
        
        # Check preceding module (Module N - 1)
        prev_module = Module.objects.filter(
            course=module.course,
            sequence_number=module.sequence_number - 1
        ).first()

        if not prev_module:
            return Response({"detail": "This is the first module and is unlocked by default."})

        details = get_module_status_details(student, prev_module)

        return Response({
            "module_id": module.id,
            "sequence_number": module.sequence_number,
            "name": module.name,
            "is_locked": not details["is_eligible_to_unlock_next"],
            "preceding_module_id": prev_module.id,
            "preceding_module_name": prev_module.name,
            "header_message": f"Module {module.sequence_number} is locked",
            "instruction": f"Complete Module {prev_module.sequence_number} and score {prev_module.pass_mark}/100 or more to unlock it.",
            "requirements": {
                "topics_completed": f"{details['completed_topics_count']} of {details['total_topics_count']}",
                "mock_exam_best_score": details['best_score'],
                "mock_exam_required": prev_module.pass_mark,
                "mock_exam_status": f"Best {details['best_score']}" if details['best_score'] > 0 else "Not attempted",
                "live_project_status": "Approved" if details['project_approved'] else "Pending"
            },
            "do_this_next": {
                "message": "Finish remaining topics, submit your project, and score 70+ on the mock exam.",
                "missing_topics": details["missing_topics"],
                "cta_button_text": f"Continue Module {prev_module.sequence_number}",
                "cta_module_id": prev_module.id
            }
        })

class StudentProgressReportView(views.APIView):
    """
    Screen S16: Progress and reports
    Topics, programs, MCQs, scores, and learning time.
    """
    def get(self, request):
        student = get_current_student(request)
        module_1 = Module.objects.filter(sequence_number=1).first()

        # Detailed metrics
        topics_done = TopicProgress.objects.filter(student=student, is_completed=True).count() if student else 4
        programs_solved = CodeAttempt.objects.filter(student=student, status='passed').values('exercise').distinct().count() if student else 19
        mcq_sets_done = 7
        learning_time = "12h"

        return Response({
            "title": "My progress",
            "subtitle": "Module 1 - all learning activity",
            "topics": {"done": topics_done, "total": 6, "display": f"{topics_done} / 6"},
            "programs": {"done": programs_solved, "total": 30, "display": f"{programs_solved} / 30"},
            "mcq_sets": {"done": mcq_sets_done, "total": 20, "display": f"{mcq_sets_done} / 20"},
            "learning_time": learning_time,
            "scores": {
                "mock_exam_1": 64,
                "best_mcq_set": 90,
                "game_best": 80
            },
            "project_feedback": "Good logic. Add input checks for marks above 100."
        })


class SandboxExecuteView(views.APIView):
    """
    Direct code sandbox runner for student playground and Monaco editor.
    Runs Python safely and returns stdout/stderr with execution timing.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get('code', '')
        stdin = request.data.get('stdin', '')
        start_time = timezone.now()
        res = run_python_code(code, test_input=stdin)
        duration_ms = int((timezone.now() - start_time).total_seconds() * 1000)

        return Response({
            "stdout": res.get("stdout", ""),
            "stderr": res.get("stderr", ""),
            "exitCode": 0 if res.get("success") else 1,
            "executionTimeMs": duration_ms,
            "testsPassed": 1 if res.get("success") else 0,
            "totalTests": 1,
            "testDetails": []
        })
