from django.urls import path
from .views import (
    TopicExercisesListView, ExerciseRunCodeView, ExerciseSubmitCodeView,
    TopicGameChallengeView, TopicGameSubmitView, TopicCompletionView,
    LockedModuleStateView, StudentProgressReportView
)

urlpatterns = [
    path('topics/<int:topic_id>/exercises/', TopicExercisesListView.as_view(), name='topic-exercises'),
    path('exercises/<int:pk>/run/', ExerciseRunCodeView.as_view(), name='exercise-run'),
    path('exercises/<int:pk>/submit/', ExerciseSubmitCodeView.as_view(), name='exercise-submit'),
    path('topics/<int:topic_id>/game/', TopicGameChallengeView.as_view(), name='topic-game'),
    path('games/<int:pk>/attempt/', TopicGameSubmitView.as_view(), name='game-attempt'),
    path('topics/<int:pk>/completion/', TopicCompletionView.as_view(), name='topic-completion'),
    path('modules/<int:pk>/locked-state/', LockedModuleStateView.as_view(), name='module-locked-state'),
    path('reports/progress/', StudentProgressReportView.as_view(), name='student-progress-report'),
]
