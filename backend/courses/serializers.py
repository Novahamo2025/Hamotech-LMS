from rest_framework import serializers
from .models import Course, Batch, CourseEnrollment, Module, Topic, LocalizedLesson, RealUseCase

class BatchSerializer(serializers.ModelSerializer):
    trainer_name = serializers.CharField(source='trainer.full_name', read_only=True)

    class Meta:
        model = Batch
        fields = ['id', 'name', 'timing', 'trainer_name', 'is_active']

class RealUseCaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = RealUseCase
        fields = ['id', 'feature_name', 'project_context', 'input_description', 'business_logic', 'output_description', 'sample_code']

class LocalizedLessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = LocalizedLesson
        fields = ['id', 'language_code', 'title', 'what_and_why', 'syntax_sample', 'line_by_line_explanation', 'common_mistakes']

class TopicListSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = ['id', 'order_number', 'name', 'lesson_title', 'content_status', 'summary', 'is_mandatory', 'expected_outcomes', 'status']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.lesson_title:
            data['lesson_title'] = instance.lesson_title
            if data.get('name') == 'Topic 1' or not data.get('name'):
                data['name'] = instance.lesson_title
        return data

    def get_status(self, obj):
        # We can dynamically pass request.user topic progress
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            # Fallback for preview/demo
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()

        if student:
            from learning.models import TopicProgress
            tp = TopicProgress.objects.filter(student=student, topic=obj).first()
            if tp:
                if tp.is_completed:
                    return 'Done'
                if tp.guided_programs_done > 0 or tp.is_tutorial_read:
                    return 'In progress'
        # Default topic 1.1 or 1.2 status
        if obj.order_number == 1:
            return 'Done'
        elif obj.order_number == 2:
            return 'In progress'
        elif obj.order_number == 3:
            return 'Open'
        return 'Locked'

class TopicDetailSerializer(serializers.ModelSerializer):
    real_use_case = RealUseCaseSerializer(read_only=True)
    localized_lessons = LocalizedLessonSerializer(many=True, read_only=True)
    status = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = ['id', 'order_number', 'name', 'lesson_title', 'content_status', 'summary', 'is_mandatory', 'expected_outcomes', 'status', 'real_use_case', 'localized_lessons']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.lesson_title:
            data['lesson_title'] = instance.lesson_title
            if data.get('name') == 'Topic 1' or not data.get('name'):
                data['name'] = instance.lesson_title
        return data

    def get_status(self, obj):
        return TopicListSerializer(context=self.context).get_status(obj)

class ModuleListSerializer(serializers.ModelSerializer):
    topic_count = serializers.IntegerField(source='topics.count', read_only=True)
    status = serializers.SerializerMethodField()
    completion_percentage = serializers.SerializerMethodField()
    best_score = serializers.SerializerMethodField()

    class Meta:
        model = Module
        fields = [
            'id', 'sequence_number', 'name', 'description', 'pass_mark',
            'is_required', 'topic_count', 'status', 'completion_percentage', 'best_score'
        ]

    def _get_student(self):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return request.user
        from accounts.models import User
        return User.objects.filter(role='STUDENT').first()

    def get_status(self, obj):
        student = self._get_student()
        if student:
            from learning.models import ModuleProgress
            mp = ModuleProgress.objects.filter(student=student, module=obj).first()
            if mp:
                if mp.is_completed:
                    return 'PASSED'
                if mp.is_unlocked:
                    return 'IN_PROGRESS'
                return 'LOCKED'
        return 'AVAILABLE' if obj.sequence_number == 1 else 'LOCKED'

    def get_completion_percentage(self, obj):
        student = self._get_student()
        if student:
            from learning.models import TopicProgress
            total = obj.topics.filter(is_mandatory=True).count()
            if total == 0:
                return 0
            done = TopicProgress.objects.filter(student=student, topic__module=obj, is_completed=True).count()
            return int((done / total) * 100)
        return 60 if obj.sequence_number == 1 else 0

    def get_best_score(self, obj):
        student = self._get_student()
        if student:
            from assessments.models import MockAttempt
            att = MockAttempt.objects.filter(student=student, mock_exam__module=obj, is_official=True).order_by('-score').first()
            if att:
                return att.score
        return None

class ModuleDetailSerializer(serializers.ModelSerializer):
    topics = TopicListSerializer(many=True, read_only=True)
    status = serializers.SerializerMethodField()
    completion_percentage = serializers.SerializerMethodField()
    best_score = serializers.SerializerMethodField()

    class Meta:
        model = Module
        fields = [
            'id', 'sequence_number', 'name', 'description', 'pass_mark',
            'is_required', 'topics', 'status', 'completion_percentage', 'best_score'
        ]

    def get_status(self, obj):
        return ModuleListSerializer(context=self.context).get_status(obj)

    def get_completion_percentage(self, obj):
        return ModuleListSerializer(context=self.context).get_completion_percentage(obj)

    def get_best_score(self, obj):
        return ModuleListSerializer(context=self.context).get_best_score(obj)

class CourseListSerializer(serializers.ModelSerializer):
    batches = BatchSerializer(many=True, read_only=True)
    modules_count = serializers.IntegerField(source='modules.count', read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    trainer_name = serializers.SerializerMethodField()
    trainer_experience = serializers.SerializerMethodField()
    assigned_instructor = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'description', 'duration_text', 'category',
            'tools_learned', 'fee_amount', 'pass_score_default', 'is_popular',
            'icon_letter', 'trainer_name', 'trainer_experience', 'assigned_instructor',
            'batches', 'modules_count', 'is_enrolled'
        ]

    def get_trainer_name(self, obj):
        if obj.assigned_instructor:
            return obj.assigned_instructor.full_name
        return obj.trainer_name or 'Mr. Arun Kumar'

    def get_trainer_experience(self, obj):
        if obj.assigned_instructor and getattr(obj.assigned_instructor, 'experience', ''):
            return obj.assigned_instructor.experience
        return obj.trainer_experience or '8+ Years'

    def get_assigned_instructor(self, obj):
        inst = obj.assigned_instructor
        if inst:
            return {
                "id": inst.id,
                "name": inst.full_name,
                "email": inst.email,
                "phone": inst.phone or "",
                "specialization": getattr(inst, 'specialization', 'Software Development'),
            }
        return {
            "id": None,
            "name": obj.trainer_name or "Mr. Arun Kumar",
            "email": "trainer@hamotech.com",
            "phone": "+91 98765 43210",
            "specialization": "Software Development",
        }

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        if student:
            return CourseEnrollment.objects.filter(student=student, course=obj, status='active').exists()
        return False

class CourseDetailSerializer(serializers.ModelSerializer):
    batches = BatchSerializer(many=True, read_only=True)
    modules = ModuleListSerializer(many=True, read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    overall_progress = serializers.SerializerMethodField()
    syllabus_summary = serializers.SerializerMethodField()
    trainer_name = serializers.SerializerMethodField()
    trainer_experience = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'description', 'duration_text', 'category',
            'tools_learned', 'fee_amount', 'emi_available', 'is_live_plus_recorded',
            'brochure_file', 'trainer_name', 'trainer_experience',
            'pass_score_default', 'is_popular', 'icon_letter',
            'batches', 'modules', 'syllabus_summary', 'is_enrolled', 'overall_progress'
        ]

    def get_trainer_name(self, obj):
        if obj.assigned_instructor:
            return obj.assigned_instructor.full_name
        return obj.trainer_name or 'Instructor TBA'

    def get_trainer_experience(self, obj):
        if obj.assigned_instructor and getattr(obj.assigned_instructor, 'experience', ''):
            return obj.assigned_instructor.experience
        return obj.trainer_experience or ''

    def get_syllabus_summary(self, obj):
        result = []
        for mod in obj.modules.all().order_by('sequence_number'):
            topics_data = [
                {
                    "id": t.id,
                    "order_number": t.order_number,
                    "name": t.name,
                    "summary": t.summary,
                    "content_status": t.content_status
                }
                for t in mod.topics.all().order_by('order_number')
            ]
            result.append({
                "module_id": mod.id,
                "sequence_number": mod.sequence_number,
                "name": mod.name,
                "title": f"Module {mod.sequence_number} · {mod.name}",
                "topic_count": mod.topics.count(),
                "topic_count_text": f"{mod.topics.count()} topics",
                "topics": topics_data
            })
        return result

    def get_is_enrolled(self, obj):
        return CourseListSerializer(context=self.context).get_is_enrolled(obj)

    def get_overall_progress(self, obj):
        # Calculate percentage of completed topics
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        if student:
            from learning.models import TopicProgress
            total = Topic.objects.filter(module__course=obj, is_mandatory=True).count()
            if total > 0:
                done = TopicProgress.objects.filter(student=student, topic__module__course=obj, is_completed=True).count()
                return int((done / total) * 100)
        return 18
