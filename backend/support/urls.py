from django.urls import path
from .views import (
    ModuleRecordingsAndDoubtsView, CreateDoubtTicketView,
    TrainerDoubtsQueueView, TrainerReplyDoubtView,
    NotificationsListView, SubmitTopicFeedbackView
)

urlpatterns = [
    path('modules/<int:module_id>/recordings/', ModuleRecordingsAndDoubtsView.as_view(), name='module-recordings'),
    path('doubts/', CreateDoubtTicketView.as_view(), name='create-doubt'),
    path('notifications/', NotificationsListView.as_view(), name='notifications-list'),
    path('topics/<int:topic_id>/feedback/', SubmitTopicFeedbackView.as_view(), name='topic-feedback'),
    # Trainer
    path('trainer/doubts/', TrainerDoubtsQueueView.as_view(), name='trainer-doubts'),
    path('trainer/doubts/<int:pk>/reply/', TrainerReplyDoubtView.as_view(), name='trainer-reply-doubt'),
]
