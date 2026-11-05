from rest_framework import serializers
from .models import LiveProject, ProjectSubmission

class LiveProjectSerializer(serializers.ModelSerializer):
    submission_status = serializers.SerializerMethodField()
    latest_submission = serializers.SerializerMethodField()

    class Meta:
        model = LiveProject
        fields = [
            'id', 'title', 'use_case', 'milestones', 'rubric',
            'due_date_text', 'submission_status', 'latest_submission'
        ]

    def _get_student(self):
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        return student

    def get_submission_status(self, obj):
        student = self._get_student()
        if student:
            sub = ProjectSubmission.objects.filter(student=student, project=obj).first()
            if sub:
                return sub.get_status_display()
        return "Not submitted"

    def get_latest_submission(self, obj):
        student = self._get_student()
        if student:
            sub = ProjectSubmission.objects.filter(student=student, project=obj).first()
            if sub:
                return {
                    "id": sub.id,
                    "github_link": sub.github_link,
                    "status": sub.status,
                    "score": sub.score,
                    "trainer_feedback": sub.trainer_feedback,
                    "submitted_at": sub.submitted_at
                }
        return None

class ProjectSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    batch_name = serializers.SerializerMethodField()

    class Meta:
        model = ProjectSubmission
        fields = [
            'id', 'student', 'student_name', 'batch_name', 'project',
            'github_link', 'submitted_code', 'status', 'score',
            'rubric_scores', 'trainer_feedback', 'submitted_at', 'reviewed_at'
        ]

    def get_batch_name(self, obj):
        enr = obj.student.enrollments.first()
        return enr.batch.name if enr and enr.batch else "Morning"
