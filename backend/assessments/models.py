from django.db import models
from django.conf import settings
from courses.models import Module, Topic

class MCQSet(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='mcq_sets')
    set_number = models.PositiveIntegerField(help_text="1 to 20")
    title = models.CharField(max_length=150) # e.g. "Set 1: Variables & Operations"

    class Meta:
        unique_together = ('module', 'set_number')
        ordering = ['set_number']

    def __str__(self):
        return f"M{self.module.sequence_number} Set {self.set_number}: {self.title}"

class Question(models.Model):
    mcq_set = models.ForeignKey(MCQSet, on_delete=models.CASCADE, related_name='questions')
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name='questions')
    question_text = models.TextField()
    code_snippet = models.TextField(blank=True, default='')
    options = models.JSONField(default=list, help_text="List of 4 choices e.g. ['str(\"5\")', 'int(\"5\")', 'float(5)', 'None']")
    correct_index = models.PositiveIntegerField(help_text="0-indexed correct option (0, 1, 2, or 3)")
    explanation = models.TextField(help_text="Reason why this answer is correct")
    difficulty = models.CharField(max_length=20, default='medium')

    def __str__(self):
        return f"Q ({self.mcq_set}): {self.question_text[:50]}"

class PracticeAttempt(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='practice_attempts')
    mcq_set = models.ForeignKey(MCQSet, on_delete=models.CASCADE, related_name='attempts')
    score = models.PositiveIntegerField(help_text="Percentage score e.g. 90")
    total_questions = models.PositiveIntegerField(default=5)
    correct_count = models.PositiveIntegerField(default=0)
    answers_data = models.JSONField(default=dict, help_text="Map of question_id to selected_index")
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']

    def __str__(self):
        return f"{self.student.full_name} - Set {self.mcq_set.set_number}: {self.score}%"

class MockExam(models.Model):
    module = models.OneToOneField(Module, on_delete=models.CASCADE, related_name='mock_exam')
    title = models.CharField(max_length=150, default="Module Mock Exam")
    total_questions = models.PositiveIntegerField(default=25)
    duration_minutes = models.PositiveIntegerField(default=45)
    pass_score = models.PositiveIntegerField(default=70)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.module.name} - {self.title}"

class MockAttempt(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='mock_attempts')
    mock_exam = models.ForeignKey(MockExam, on_delete=models.CASCADE, related_name='attempts')
    score = models.PositiveIntegerField(help_text="Score out of 100")
    is_passed = models.BooleanField(default=False)
    is_official = models.BooleanField(default=True)
    missed_concepts = models.JSONField(default=list, help_text="[{'concept': 'Type conversion', 'wrong': 3}, {'concept': 'Operators', 'wrong': 2}]")
    answers_data = models.JSONField(default=dict)
    time_spent_seconds = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']

    def __str__(self):
        return f"{self.student.full_name} - Mock {self.mock_exam.module.sequence_number}: {self.score}/100 (passed={self.is_passed})"
