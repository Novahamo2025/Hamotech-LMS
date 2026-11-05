from rest_framework import status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import LiveProject, ProjectSubmission
from .serializers import LiveProjectSerializer, ProjectSubmissionSerializer
from courses.models import Module
from learning.unlock_engine import evaluate_and_unlock_next_module
from accounts.models import User

def get_current_user(request):
    if request.user.is_authenticated:
        return request.user
    student_id = request.headers.get('X-Student-Id') or request.query_params.get('student_id')
    if student_id:
        return User.objects.filter(id=student_id).first()
    return User.objects.filter(role='STUDENT').first()

class ModuleLiveProjectView(views.APIView):
    """Screen S13: Live project task - use case, milestones, rubric."""
    def get(self, request, module_id):
        module = get_object_or_404(Module, pk=module_id)
        project, _ = LiveProject.objects.get_or_create(
            module=module,
            defaults={
                "title": "Live project: Student Result Report",
                "use_case": "Build a console app that takes marks for 3 subjects and prints total, average and grade.",
                "milestones": [
                    {"id": 1, "title": "Milestone 1: Input marks", "status": "Done"},
                    {"id": 2, "title": "Milestone 2: Calculations", "status": "In progress"},
                    {"id": 3, "title": "Milestone 3: Grade output", "status": "Open"}
                ],
                "rubric": {
                    "correct_output": 40,
                    "code_clarity": 30,
                    "handles_bad_input": 30
                },
                "due_date_text": "Due 20 Nov"
            }
        )
        serializer = LiveProjectSerializer(project, context={'request': request})
        return Response(serializer.data)

class ProjectSubmitWorkView(views.APIView):
    """Submits GitHub repo link or code for live project."""
    def post(self, request, pk):
        project = get_object_or_404(LiveProject, pk=pk)
        student = get_current_user(request)
        if not student:
            return Response({"detail": "Student account required"}, status=status.HTTP_401_UNAUTHORIZED)

        github_link = request.data.get('github_link', '').strip()
        code = request.data.get('code', '').strip()

        submission, created = ProjectSubmission.objects.get_or_create(
            student=student,
            project=project,
            defaults={
                'github_link': github_link,
                'submitted_code': code,
                'status': 'pending'
            }
        )
        if not created:
            submission.github_link = github_link or submission.github_link
            submission.submitted_code = code or submission.submitted_code
            submission.status = 'pending'
            submission.save()

        return Response({
            "message": "Project submitted successfully for trainer review.",
            "submission_id": submission.id,
            "status": "pending"
        })

class TrainerPendingSubmissionsView(views.APIView):
    """Screen T1 / T2: List of student submissions waiting for evaluation."""
    def get(self, request):
        submissions = ProjectSubmission.objects.all().order_by('-submitted_at')
        serializer = ProjectSubmissionSerializer(submissions, many=True)
        return Response(serializer.data)

class TrainerEvaluateSubmissionView(views.APIView):
    """
    Screen T2: Trainer evaluation
    Review student submission with rubric and feedback.
    Inputs: correct_output (/40), code_clarity (/30), handles_bad_input (/30), feedback.
    """
    def post(self, request, pk):
        submission = get_object_or_404(ProjectSubmission, pk=pk)
        trainer = get_current_user(request)

        rubric_scores = request.data.get('rubric_scores', {
            "correct_output": 36,
            "code_clarity": 24,
            "handles_bad_input": 20
        })
        feedback = request.data.get('feedback', 'Good logic. Add input checks for marks above 100.')
        status_choice = request.data.get('status', 'approved')

        total_score = sum(rubric_scores.values())

        submission.rubric_scores = rubric_scores
        submission.score = total_score
        submission.trainer_feedback = feedback
        submission.status = status_choice
        submission.reviewed_by = trainer
        submission.reviewed_at = timezone.now()
        submission.save()

        # If approved, re-evaluate sequential unlock for student!
        if status_choice == 'approved':
            evaluate_and_unlock_next_module(submission.student, submission.project.module)

        return Response({
            "message": "Evaluation and grade saved successfully.",
            "total_score": total_score,
            "status": submission.status
        })

class StudentProjectsOverviewView(views.APIView):
    """
    Screen S21: Projects
    Project levels: Mini project, Major project, Capstone.
    Review timeline: Submitted -> Under review -> Changes requested -> Approved.
    """
    def get(self, request):
        student = get_current_user(request)
        return Response({
            "project_levels": [
                {
                    "level": "Mini project",
                    "title": "Billing app · Module 1",
                    "status": "Approved",
                    "badge_color": "green"
                },
                {
                    "level": "Major project",
                    "title": "Quiz app · Module 3",
                    "status": "In progress",
                    "badge_color": "orange"
                },
                {
                    "level": "Capstone",
                    "title": "Full stack LMS lite",
                    "status": "Locked",
                    "badge_color": "gray"
                }
            ],
            "review_timeline": [
                {"step": "Submitted", "is_active": False, "is_done": True},
                {"step": "Under review", "is_active": False, "is_done": True},
                {"step": "Changes requested", "is_active": False, "is_done": False},
                {"step": "Approved", "is_active": True, "is_done": True}
            ],
            "milestones": [
                {"title": "Milestone 1 · Plan", "status": "Done"},
                {"title": "Milestone 2 · Build", "status": "Due 25 Nov"}
            ]
        })
