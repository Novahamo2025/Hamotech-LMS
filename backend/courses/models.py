from django.db import models
from django.conf import settings

class Course(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    duration_text = models.CharField(max_length=50, default="6 months")
    category = models.CharField(max_length=100, default="Software Development")
    tools_learned = models.JSONField(default=list, help_text="e.g. ['Python', 'Django', 'HTML', 'CSS', 'JavaScript', 'Git', 'MySQL']")
    fee_amount = models.DecimalField(max_digits=10, decimal_places=2, default=25000.00)
    emi_available = models.BooleanField(default=True)
    is_live_plus_recorded = models.BooleanField(default=True)
    brochure_file = models.CharField(max_length=255, blank=True, default='/media/brochures/course-brochure.pdf')
    assigned_instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_courses')
    trainer_name = models.CharField(max_length=150, default='Mr. Arun Kumar')
    trainer_experience = models.CharField(max_length=100, default='8+ years experience')
    pass_score_default = models.PositiveIntegerField(default=70)
    is_popular = models.BooleanField(default=True)
    icon_letter = models.CharField(max_length=5, default="P")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class Batch(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='batches')
    name = models.CharField(max_length=100)  # e.g., "Morning", "Evening"
    timing = models.CharField(max_length=100) # e.g., "Starts 10 Nov", "09:00 AM - 11:00 AM"
    trainer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='trainer_batches')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.course.title} - {self.name} ({self.timing})"

class CourseEnrollment(models.Model):
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('dropped', 'Dropped'),
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='enrollments')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    batch = models.ForeignKey(Batch, on_delete=models.SET_NULL, null=True, blank=True, related_name='enrollments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'course')

    def __str__(self):
        return f"{self.student.full_name} enrolled in {self.course.title}"

class Module(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='modules')
    sequence_number = models.PositiveIntegerField()
    name = models.CharField(max_length=150) # e.g. "Basics", "Control flow", "Functions"
    description = models.TextField(blank=True, default='')
    pass_mark = models.PositiveIntegerField(default=70)
    is_required = models.BooleanField(default=True)

    class Meta:
        unique_together = ('course', 'sequence_number')
        ordering = ['sequence_number']

    def __str__(self):
        return f"Module {self.sequence_number}: {self.name} ({self.course.title})"

class Topic(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='topics')
    order_number = models.PositiveIntegerField()
    name = models.CharField(max_length=150) # e.g. "Variables and data types", "Input and output"
    summary = models.TextField(blank=True, default='')
    is_mandatory = models.BooleanField(default=True)
    expected_outcomes = models.TextField(blank=True, default='')
    notes_text = models.TextField(blank=True, default='')
    pdf_url = models.CharField(max_length=500, blank=True, default='')
    lesson_title = models.CharField(max_length=255, blank=True, default='')
    content_blocks = models.JSONField(default=list, blank=True)
    content_status = models.CharField(
        max_length=20, 
        default='skeleton', 
        choices=(
            ('skeleton', 'Outline Only (Pending Instructor Content)'),
            ('draft', 'Instructor Drafting'),
            ('published', 'Published to Students')
        )
    )

    class Meta:
        unique_together = ('module', 'order_number')
        ordering = ['order_number']

    def __str__(self):
        return f"{self.module.sequence_number}.{self.order_number} {self.name}"

class LocalizedLesson(models.Model):
    LANGUAGE_CHOICES = (
        ('en', 'English'),
        ('te', 'Andhra Telugu'),
        ('ta', 'Chennai Tamil'),
        ('ms', 'Melayu / Malay'),
    )
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='localized_lessons')
    language_code = models.CharField(max_length=10, choices=LANGUAGE_CHOICES)
    title = models.CharField(max_length=200)
    what_and_why = models.TextField(help_text="Definition, why it matters, practical purpose")
    syntax_sample = models.TextField(help_text="Code snippet")
    line_by_line_explanation = models.TextField(blank=True, default='')
    common_mistakes = models.TextField(blank=True, default='')
    content_blocks = models.JSONField(default=list, blank=True)

    class Meta:
        unique_together = ('topic', 'language_code')

    def __str__(self):
        return f"{self.topic.name} [{self.get_language_code_display()}]"

class RealUseCase(models.Model):
    topic = models.OneToOneField(Topic, on_delete=models.CASCADE, related_name='real_use_case')
    feature_name = models.CharField(max_length=150) # e.g. "Billing app: input item price -> add tax -> print the bill"
    project_context = models.TextField()
    input_description = models.TextField()
    business_logic = models.TextField()
    output_description = models.TextField()
    sample_code = models.TextField()

    def __str__(self):
        return f"Real Use Case: {self.feature_name} ({self.topic.name})"
