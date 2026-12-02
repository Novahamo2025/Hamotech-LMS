from django.urls import path
from .views import (
    ModuleMCQSetsListView, MCQSetQuestionsView, MCQSetSubmitView,
    ModuleMockExamView, MockExamSubmitView, ModuleResultRemediationView,
    ModuleEndQuizView, ModuleEndQuizSubmitView
)

urlpatterns = [
    path('modules/<int:module_id>/mcq-sets/', ModuleMCQSetsListView.as_view(), name='module-mcq-sets'),
    path('modules/<int:module_id>/quiz/', ModuleEndQuizView.as_view(), name='module-end-quiz'),
    path('modules/<int:module_id>/quiz/submit/', ModuleEndQuizSubmitView.as_view(), name='module-end-quiz-submit'),
    path('mcq-sets/<int:pk>/questions/', MCQSetQuestionsView.as_view(), name='mcq-set-questions'),
    path('mcq-sets/<int:pk>/submit/', MCQSetSubmitView.as_view(), name='mcq-set-submit'),
    path('modules/<int:module_id>/mock-exam/', ModuleMockExamView.as_view(), name='module-mock-exam'),
    path('mock-exams/<int:pk>/submit/', MockExamSubmitView.as_view(), name='mock-exam-submit'),
    path('modules/<int:module_id>/result/', ModuleResultRemediationView.as_view(), name='module-result'),
]
