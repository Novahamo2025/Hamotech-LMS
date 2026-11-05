from django.db import models
from django.conf import settings
from courses.models import Course, Module

class FeeRecord(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='fees')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='fees')
    total_fee = models.DecimalField(max_digits=10, decimal_places=2, default=25000.00)
    paid_amount = models.DecimalField(max_digits=10, decimal_places=2, default=15000.00)
    next_instalment_amount = models.DecimalField(max_digits=10, decimal_places=2, default=5000.00)
    next_instalment_due_date = models.CharField(max_length=50, default="Due 05 Dec")

    @property
    def paid_percentage(self):
        if self.total_fee > 0:
            return int((self.paid_amount / self.total_fee) * 100)
        return 0

    def __str__(self):
        return f"Fee: {self.student.full_name} ({self.course.title}) - {self.paid_percentage}% paid"

class FeeInstalment(models.Model):
    STATUS_CHOICES = (
        ('paid', 'Paid'),
        ('due', 'Due'),
        ('upcoming', 'Upcoming'),
    )
    fee_record = models.ForeignKey(FeeRecord, on_delete=models.CASCADE, related_name='instalments')
    instalment_number = models.PositiveIntegerField()
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_month = models.CharField(max_length=50) # e.g. "Instalment 1 · Nov"
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='due')
    receipt_id = models.CharField(max_length=50, blank=True, default='')

    class Meta:
        ordering = ['instalment_number']

    def __str__(self):
        return f"{self.fee_record.student.full_name} - {self.due_month} ({self.status})"

class Certificate(models.Model):
    STATUS_CHOICES = (
        ('earned', 'Earned'),
        ('locked', 'Locked'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='certificates')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='certificates')
    module = models.ForeignKey(Module, on_delete=models.SET_NULL, null=True, blank=True)
    title = models.CharField(max_length=200, default="Certificate of completion")
    certificate_id = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='locked')
    issued_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.student.full_name} - {self.title} [{self.status}]"

class Assignment(models.Model):
    STATUS_CHOICES = (
        ('due', 'Due this week'),
        ('submitted', 'Submitted'),
        ('graded', 'Graded'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='assignments')
    title = models.CharField(max_length=200) # e.g. "Student result report", "String practice set", "Loops worksheet"
    due_date_text = models.CharField(max_length=50, default="Due 20 Nov")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='due')
    score = models.PositiveIntegerField(null=True, blank=True)
    max_score = models.PositiveIntegerField(default=10)
    trainer_feedback = models.TextField(blank=True, default='')
    github_link = models.URLField(blank=True, default='')
    submitted_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.student.full_name} - {self.title} [{self.status}]"

class PlacementRecord(models.Model):
    student_name = models.CharField(max_length=150)
    company = models.CharField(max_length=150)
    lpa_package = models.CharField(max_length=50) # e.g. "6.5 LPA"
    role = models.CharField(max_length=150, default="Python Full Stack Developer")
    avatar_initials = models.CharField(max_length=5, default="RK")

    def __str__(self):
        return f"{self.student_name} - {self.company} ({self.lpa_package})"
