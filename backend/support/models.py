from django.db import models
from django.conf import settings
from courses.models import Module, Topic

class VideoResource(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='videos')
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name='videos')
    language = models.CharField(max_length=20, default='English') # 'English', 'Telugu', 'Tamil'
    title = models.CharField(max_length=200) # e.g. "1.2 Input and output · English"
    duration_text = models.CharField(max_length=50, default="42 min")
    video_url = models.URLField(blank=True, default="https://youtube.com")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.language}) - {self.duration_text}"

class DoubtTicket(models.Model):
    STATUS_CHOICES = (
        ('open', 'Open'),
        ('answered', 'Answered'),
        ('closed', 'Closed'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='doubts')
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='doubts')
    question = models.TextField()
    code_context = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    trainer_reply = models.TextField(blank=True, default='')
    answered_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='answered_doubts')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Doubt #{self.id} by {self.student.full_name} on {self.topic.name} [{self.status}]"

class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    category = models.CharField(max_length=20, default='general', help_text="e.g. 'R' for Result, 'P' for Project, 'C' for Class, 'B' for Badge, 'U' for Unlock")
    title = models.CharField(max_length=200)
    message = models.TextField(blank=True, default='')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification ({self.user.full_name}): {self.title}"

class Feedback(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='feedbacks')
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='feedbacks')
    rating = models.PositiveSmallIntegerField(default=5)
    clarity = models.CharField(max_length=50, default='Clear')
    difficulty = models.CharField(max_length=50, default='Just right')
    suggestion = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Feedback by {self.student.full_name} for {self.topic.name}: {self.rating} stars"
