from django.db import models
from django.conf import settings
from courses.models import Module

class LiveProject(models.Model):
    module = models.OneToOneField(Module, on_delete=models.CASCADE, related_name='live_project')
    title = models.CharField(max_length=150) # e.g. "Live project: Student Result Report"
    use_case = models.TextField(help_text="Build a console app that takes marks for 3 subjects and prints total, average and grade.")
    milestones = models.JSONField(
        default=list,
        help_text="[{'id': 1, 'title': 'Input marks', 'status': 'Done'}, {'id': 2, 'title': 'Calculations', 'status': 'In progress'}, {'id': 3, 'title': 'Grade output', 'status': 'Open'}]"
    )
    rubric = models.JSONField(
        default=dict,
        help_text="{'correct_output': 40, 'code_clarity': 30, 'handles_bad_input': 30}"
    )
    due_date_text = models.CharField(max_length=50, default="Due 20 Nov")

    def __str__(self):
        return f"{self.module.name} - {self.title}"

class ProjectSubmission(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending Review'),
        ('under_review', 'Under Review'),
        ('changes_requested', 'Changes Requested'),
        ('approved', 'Approved'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='project_submissions')
    project = models.ForeignKey(LiveProject, on_delete=models.CASCADE, related_name='submissions')
    github_link = models.URLField(blank=True, default='')
    file_upload = models.FileField(upload_to='projects/', blank=True, null=True)
    submitted_code = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    score = models.PositiveIntegerField(default=0, help_text="Total score out of 100")
    rubric_scores = models.JSONField(
        default=dict,
        help_text="{'correct_output': 36, 'code_clarity': 24, 'handles_bad_input': 20}"
    )
    trainer_feedback = models.TextField(blank=True, default='')
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='evaluated_projects')
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f"{self.student.full_name} - {self.project.title} [{self.status}]"
