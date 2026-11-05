from django.db import models
from django.conf import settings
from courses.models import Topic, Module

class PracticeExercise(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='exercises')
    sequence_number = models.PositiveIntegerField(help_text="1 to 5")
    title = models.CharField(max_length=150) # e.g. "Program 2: Add two marks"
    prompt = models.TextField(help_text="Problem statement and context")
    starter_code = models.TextField(blank=True, default='')
    sample_input = models.TextField(blank=True, default='')
    sample_output = models.TextField(blank=True, default='')
    hidden_tests = models.JSONField(default=list, help_text="List of dicts: [{'input': '40 35', 'expected': '75'}]")
    hint = models.TextField(blank=True, default='')
    difficulty = models.CharField(max_length=20, default='beginner')

    class Meta:
        unique_together = ('topic', 'sequence_number')
        ordering = ['sequence_number']

    def __str__(self):
        return f"{self.topic.name} - Ex {self.sequence_number}: {self.title}"

class CodeAttempt(models.Model):
    STATUS_CHOICES = (
        ('passed', 'Passed'),
        ('failed', 'Failed'),
        ('error', 'Error'),
        ('timeout', 'Timeout'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='code_attempts')
    exercise = models.ForeignKey(PracticeExercise, on_delete=models.CASCADE, related_name='attempts')
    submitted_code = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    passed_tests = models.PositiveIntegerField(default=0)
    total_tests = models.PositiveIntegerField(default=0)
    execution_output = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.student.full_name} - {self.exercise.title} [{self.status}]"

class GameChallenge(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='game_challenges')
    title = models.CharField(max_length=150, default="Game: Predict the output")
    question = models.TextField()
    code_snippet = models.TextField(blank=True, default='')
    options = models.JSONField(default=list, help_text="e.g. ['A. 10', 'B. 55', 'C. Error']")
    correct_answer = models.CharField(max_length=100, help_text="Exact string or option letter, e.g. 'B. 55' or '55'")
    hint = models.TextField(blank=True, default='')
    points = models.PositiveIntegerField(default=100)

    def __str__(self):
        return f"Game for {self.topic.name}: {self.title}"

class GameAttempt(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='game_attempts')
    game = models.ForeignKey(GameChallenge, on_delete=models.CASCADE, related_name='attempts')
    selected_answer = models.CharField(max_length=100)
    is_passed = models.BooleanField(default=False)
    score = models.PositiveIntegerField(default=0)
    hints_used = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.full_name} - Game {self.game.id}: {self.score}pts (passed={self.is_passed})"

class TopicProgress(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='topic_progresses')
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='progresses')
    is_tutorial_read = models.BooleanField(default=False)
    guided_programs_done = models.PositiveIntegerField(default=0)
    is_game_passed = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    reflection = models.CharField(max_length=50, blank=True, default='') # 'Need help', 'Okay', 'Confident'
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('student', 'topic')

    def check_completion(self):
        # 1 tutorial read + 5 programs done + game passed
        if self.is_tutorial_read and self.guided_programs_done >= 5 and self.is_game_passed:
            self.is_completed = True
        return self.is_completed

    def __str__(self):
        return f"{self.student.full_name} - {self.topic.name} (completed={self.is_completed})"

class ModuleProgress(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='module_progresses')
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='progresses')
    is_unlocked = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    official_best_score = models.PositiveIntegerField(default=0)
    live_project_approved = models.BooleanField(default=False)
    unlocked_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('student', 'module')
        ordering = ['module__sequence_number']

    def __str__(self):
        return f"{self.student.full_name} - {self.module.name} (unlocked={self.is_unlocked}, best={self.official_best_score})"
