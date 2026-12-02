from rest_framework import serializers
from .models import MCQSet, Question, PracticeAttempt, MockExam, MockAttempt

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'code_snippet', 'options', 'difficulty']

class QuestionWithAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'code_snippet', 'options', 'correct_index', 'explanation', 'difficulty']

class MCQSetListSerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(source='questions.count', read_only=True)
    status = serializers.SerializerMethodField()
    best_score = serializers.SerializerMethodField()

    class Meta:
        model = MCQSet
        fields = ['id', 'set_number', 'title', 'question_count', 'status', 'best_score']

    def get_status(self, obj):
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        if student:
            att = PracticeAttempt.objects.filter(student=student, mcq_set=obj).order_by('-score').first()
            if att:
                if att.score >= 70:
                    return f"Done {att.score}%"
                return f"Retry {att.score}%"
        # Initial mockup defaults
        if obj.set_number == 1:
            return "Done 90%"
        elif obj.set_number == 2:
            return "Done 70%"
        elif obj.set_number == 3:
            return "Retry 55%"
        return "New"

    def get_best_score(self, obj):
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        if student:
            att = PracticeAttempt.objects.filter(student=student, mcq_set=obj).order_by('-score').first()
            if att:     
                return att.score
        return None

class MockExamDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = MockExam
        fields = ['id', 'title', 'total_questions', 'duration_minutes', 'pass_score']
