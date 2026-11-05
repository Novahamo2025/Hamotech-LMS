from rest_framework import serializers
from .models import (
    PracticeExercise, CodeAttempt, GameChallenge,
    GameAttempt, TopicProgress, ModuleProgress
)

class PracticeExerciseSerializer(serializers.ModelSerializer):
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = PracticeExercise
        fields = [
            'id', 'sequence_number', 'title', 'prompt', 'starter_code',
            'sample_input', 'sample_output', 'hint', 'difficulty', 'is_completed'
        ]

    def get_is_completed(self, obj):
        request = self.context.get('request')
        student = getattr(request, 'user', None) if request and request.user.is_authenticated else None
        if not student:
            from accounts.models import User
            student = User.objects.filter(role='STUDENT').first()
        if student:
            return CodeAttempt.objects.filter(student=student, exercise=obj, status='passed').exists()
        return False

class GameChallengeSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameChallenge
        fields = ['id', 'title', 'question', 'code_snippet', 'options', 'hint', 'points']

class TopicProgressSerializer(serializers.ModelSerializer):
    topic_name = serializers.CharField(source='topic.name', read_only=True)
    order_number = serializers.IntegerField(source='topic.order_number', read_only=True)

    class Meta:
        model = TopicProgress
        fields = [
            'id', 'topic', 'topic_name', 'order_number', 'is_tutorial_read',
            'guided_programs_done', 'is_game_passed', 'is_completed',
            'reflection', 'completed_at'
        ]

class ModuleProgressSerializer(serializers.ModelSerializer):
    module_name = serializers.CharField(source='module.name', read_only=True)
    sequence_number = serializers.IntegerField(source='module.sequence_number', read_only=True)

    class Meta:
        model = ModuleProgress
        fields = [
            'id', 'module', 'module_name', 'sequence_number', 'is_unlocked',
            'is_completed', 'official_best_score', 'live_project_approved',
            'unlocked_at', 'completed_at'
        ]
