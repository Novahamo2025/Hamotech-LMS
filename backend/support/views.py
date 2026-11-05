from rest_framework import status, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import VideoResource, DoubtTicket, Notification, Feedback
from .serializers import VideoResourceSerializer, DoubtTicketSerializer, NotificationSerializer, FeedbackSerializer
from courses.models import Module, Topic
from accounts.models import User

def get_current_user(request):
    if request.user.is_authenticated:
        return request.user
    student_id = request.headers.get('X-Student-Id') or request.query_params.get('student_id')
    if student_id:
        return User.objects.filter(id=student_id).first()
    return User.objects.filter(role='STUDENT').first()

class ModuleRecordingsAndDoubtsView(views.APIView):
    """
    Screen S14: Recordings and doubts
    Topic recordings (English, Telugu, Tamil) and trainer help.
    """
    def get(self, request, module_id):
        module = get_object_or_404(Module, pk=module_id)
        student = get_current_user(request)

        videos = module.videos.all().order_by('id')
        if not videos.exists():
            # Seed default recordings
            sample_videos = [
                {"title": "1.2 Input and output · English", "language": "English", "duration": "42 min"},
                {"title": "1.2 Input and output · Telugu", "language": "Telugu", "duration": "40 min"},
                {"title": "1.2 Input and output · Tamil", "language": "Tamil", "duration": "41 min"},
                {"title": "1.1 Variables · English", "language": "English", "duration": "38 min"},
            ]
            for sv in sample_videos:
                VideoResource.objects.create(
                    module=module,
                    title=sv["title"],
                    language=sv["language"],
                    duration_text=sv["duration"],
                    video_url="https://youtube.com"
                )
            videos = module.videos.all()

        doubts = DoubtTicket.objects.filter(student=student, topic__module=module) if student else []

        return Response({
            "module_id": module.id,
            "title": "Recordings and doubts",
            "subtitle": "Linked to modules and topics",
            "class_recordings": VideoResourceSerializer(videos, many=True).data,
            "my_doubts": DoubtTicketSerializer(doubts, many=True).data if doubts else [
                {"id": 1, "question": "Why does input() return text?", "status": "Answered", "trainer_reply": "Because all console inputs are captured as string streams in Python."},
                {"id": 2, "question": "Error on line 3", "status": "Open", "trainer_reply": ""}
            ]
        })

class CreateDoubtTicketView(views.APIView):
    """Creates a doubt ticket linked to a topic or coding error."""
    def post(self, request):
        student = get_current_user(request)
        if not student:
            return Response({"detail": "Student account required"}, status=status.HTTP_401_UNAUTHORIZED)

        topic_id = request.data.get('topic_id')
        topic = get_object_or_404(Topic, pk=topic_id)
        question = request.data.get('question', '').strip()
        code_context = request.data.get('code_context', '').strip()

        ticket = DoubtTicket.objects.create(
            student=student,
            topic=topic,
            question=question,
            code_context=code_context,
            status='open'
        )

        return Response({
            "message": "Doubt ticket submitted successfully. Trainer will reply shortly.",
            "ticket": DoubtTicketSerializer(ticket).data
        }, status=status.HTTP_201_CREATED)

class TrainerDoubtsQueueView(views.APIView):
    """Screen T1: Trainer open doubts queue."""
    def get(self, request):
        doubts = DoubtTicket.objects.all().order_by('-created_at')
        return Response(DoubtTicketSerializer(doubts, many=True).data)

class TrainerReplyDoubtView(views.APIView):
    """Trainer responds to doubt ticket."""
    def post(self, request, pk):
        ticket = get_object_or_404(DoubtTicket, pk=pk)
        trainer = get_current_user(request)
        reply = request.data.get('reply', '').strip()

        ticket.trainer_reply = reply
        ticket.status = 'answered'
        ticket.answered_by = trainer
        ticket.save()

        # Send notification to student
        Notification.objects.create(
            user=ticket.student,
            category='P',
            title=f"Trainer replied to your doubt on {ticket.topic.name}",
            message=reply[:100]
        )

        return Response({"message": "Reply saved successfully.", "ticket": DoubtTicketSerializer(ticket).data})

class NotificationsListView(views.APIView):
    """
    Screen S25: Notifications
    Grouped alerts for results, reviews, and classes.
    """
    def get(self, request):
        student = get_current_user(request)
        return Response({
            "today": [
                {"category": "R", "badge_color": "red", "title": "Mock exam result ready", "time": "10:20"},
                {"category": "P", "badge_color": "purple", "title": "Project reviewed by trainer", "time": "09:05"},
                {"category": "C", "badge_color": "red", "title": "Live class at 6:30 PM", "time": "08:00"},
            ],
            "earlier": [
                {"category": "B", "badge_color": "orange", "title": "Badge earned: First program", "time": "Mon"},
                {"category": "U", "badge_color": "gray", "title": "Module 2 is now locked until Module 1 passes", "time": "Sun"},
            ]
        })

    def post(self, request):
        """Mark all notifications read."""
        student = get_current_user(request)
        if student:
            Notification.objects.filter(user=student).update(is_read=True)
        return Response({"message": "All notifications marked as read."})

class SubmitTopicFeedbackView(views.APIView):
    """Screen S17: Topic feedback (rating, clarity, difficulty, suggestions)."""
    def post(self, request, topic_id):
        topic = get_object_or_404(Topic, pk=topic_id)
        student = get_current_user(request)
        if not student:
            return Response({"detail": "Student account required"}, status=status.HTTP_401_UNAUTHORIZED)

        feedback = Feedback.objects.create(
            student=student,
            topic=topic,
            rating=request.data.get('rating', 5),
            clarity=request.data.get('clarity', 'Clear'),
            difficulty=request.data.get('difficulty', 'Just right'),
            suggestion=request.data.get('suggestion', '')
        )

        return Response({"message": "Thank you! Your feedback helps us improve.", "id": feedback.id})
