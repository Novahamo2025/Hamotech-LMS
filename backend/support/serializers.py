from rest_framework import serializers
from .models import VideoResource, DoubtTicket, Notification, Feedback

class VideoResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoResource
        fields = ['id', 'title', 'language', 'duration_text', 'video_url', 'created_at']

class DoubtTicketSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    topic_name = serializers.CharField(source='topic.name', read_only=True)

    class Meta:
        model = DoubtTicket
        fields = [
            'id', 'student', 'student_name', 'topic', 'topic_name',
            'question', 'code_context', 'status', 'trainer_reply',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'student', 'created_at', 'updated_at']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'category', 'title', 'message', 'is_read', 'created_at']

class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ['id', 'topic', 'rating', 'clarity', 'difficulty', 'suggestion', 'created_at']
        read_only_fields = ['id', 'created_at']
