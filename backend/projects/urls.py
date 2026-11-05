from django.urls import path
from .views import (
    ModuleLiveProjectView, ProjectSubmitWorkView,
    TrainerPendingSubmissionsView, TrainerEvaluateSubmissionView,
    StudentProjectsOverviewView
)

urlpatterns = [
    path('modules/<int:module_id>/live-project/', ModuleLiveProjectView.as_view(), name='module-live-project'),
    path('live-projects/<int:pk>/submit/', ProjectSubmitWorkView.as_view(), name='project-submit'),
    path('student/overview/', StudentProjectsOverviewView.as_view(), name='student-projects-overview'),
    # Trainer routes
    path('trainer/submissions/', TrainerPendingSubmissionsView.as_view(), name='trainer-submissions'),
    path('trainer/submissions/<int:pk>/evaluate/', TrainerEvaluateSubmissionView.as_view(), name='trainer-evaluate-submission'),
]
