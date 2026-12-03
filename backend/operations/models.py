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

class ContactEnquiry(models.Model):
    STATUS_CHOICES = (
        ('new', 'New'),
        ('contacted', 'Contacted'),
        ('converted', 'Converted'),
        ('closed', 'Closed'),
    )
    name = models.CharField(max_length=150)
    mobile = models.CharField(max_length=20)
    course_interested = models.CharField(max_length=150, default="Full Stack Development")
    message = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    follow_up_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Enquiry #{self.id} from {self.name} ({self.mobile}) - {self.course_interested}"

class InstituteProfile(models.Model):
    company_name = models.CharField(max_length=150, default="HAMOTECH IT Solutions")
    tagline = models.CharField(max_length=255, default="Software Training and Coaching Institute")
    badge_text = models.CharField(max_length=100, default="Software training and coaching")
    hero_title = models.CharField(max_length=200, default="Learn. Build. Get hired.")
    hero_subtitle = models.TextField(default="Live classes, real projects, mentor support and placement training.")
    
    # Trust statistics (Screen W1)
    students_trained = models.CharField(max_length=50, default="500+")
    hiring_partners_count = models.CharField(max_length=50, default="50+")
    placement_rate = models.CharField(max_length=50, default="90%")
    years_experience = models.CharField(max_length=50, default="8+")
    
    # Placements page stats (Screen W3)
    highest_package = models.CharField(max_length=50, default="Rs. 12 LPA")
    companies_visited = models.CharField(max_length=50, default="50+")
    hiring_partners_list = models.JSONField(
        default=list,
        help_text="e.g. ['TCS', 'Infosys', 'Wipro', 'Cognizant', 'HCL', 'Accenture', 'Tech Mahindra', 'Capgemini']"
    )

    # Contact Info (Screen W4)
    address = models.TextField(default="Plot 42, Hitech City Main Road, Madhapur, Hyderabad, Telangana 500081")
    phone = models.CharField(max_length=100, default="+91 98765 43210 / 040-23456789")
    email = models.EmailField(default="admissions@hamotech.com")
    map_location_url = models.URLField(default="https://maps.google.com/?q=Hitech+City+Hyderabad")

    # Dynamic Student Portal Events (Editable Webinars & Workshops)
    webinars_list = models.JSONField(
        default=list,
        blank=True,
        help_text="Editable webinars list for student portal"
    )
    workshops_list = models.JSONField(
        default=list,
        blank=True,
        help_text="Editable workshops list for student portal"
    )

    def __str__(self):
        return f"{self.company_name} - Settings"


class EventEnrollment(models.Model):
    EVENT_TYPE_CHOICES = (
        ('webinar', 'Webinar / Masterclass'),
        ('workshop', 'Workshop / Bootcamp'),
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_enrollments',
        null=True,
        blank=True,
    )
    event_type = models.CharField(max_length=20, choices=EVENT_TYPE_CHOICES)
    event_id = models.CharField(max_length=100, db_index=True)
    event_title = models.CharField(max_length=255)
    full_name = models.CharField(max_length=150)
    email = models.EmailField(db_index=True)
    phone = models.CharField(max_length=30, blank=True, default='')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('email', 'event_type', 'event_id')
        ordering = ['-enrolled_at']

    def __str__(self):
        return f"{self.full_name} -> [{self.event_type}] {self.event_title}"
