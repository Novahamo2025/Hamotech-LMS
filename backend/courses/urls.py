from django.urls import path
from .views import (
    CourseListView, CourseDetailView, CourseSyllabusLandingView,
    EnrollCourseView, MyEnrolledCoursesView, ModuleDetailView,
    TopicTutorialReaderView, CourseModulesListView, TopicCompleteToggleView,
    TopicLessonManageView, TopicAutoTranslateView
)

urlpatterns = [
    path('', CourseListView.as_view(), name='course-list'),
    path('enrolled/', MyEnrolledCoursesView.as_view(), name='my-enrolled-courses'),
    path('<int:pk>/syllabus/', CourseSyllabusLandingView.as_view(), name='course-syllabus'),
    path('<int:pk>/enroll/', EnrollCourseView.as_view(), name='course-enroll'),
    path('modules/<int:pk>/', ModuleDetailView.as_view(), name='module-detail'),
    path('topics/<str:pk>/tutorial/', TopicTutorialReaderView.as_view(), name='topic-tutorial'),
    path('topics/<str:pk>/tutorial', TopicTutorialReaderView.as_view(), name='topic-tutorial-noslash'),
    path('topics/<str:pk>/lesson/', TopicLessonManageView.as_view(), name='topic-lesson-manage'),
    path('topics/<str:pk>/lesson', TopicLessonManageView.as_view(), name='topic-lesson-manage-noslash'),
    path('topics/<str:pk>/auto-translate/', TopicAutoTranslateView.as_view(), name='topic-auto-translate'),
    path('topics/<str:pk>/auto-translate', TopicAutoTranslateView.as_view(), name='topic-auto-translate-noslash'),
    path('topics/<str:pk>/complete/', TopicCompleteToggleView.as_view(), name='topic-complete-toggle'),
    path('topics/<str:pk>/complete', TopicCompleteToggleView.as_view(), name='topic-complete-toggle-noslash'),
    path('<str:pk_or_slug>/modules/', CourseModulesListView.as_view(), name='course-modules-list'),
    path('<str:pk_or_slug>/modules', CourseModulesListView.as_view(), name='course-modules-list-noslash'),
    path('<str:pk_or_slug>/', CourseDetailView.as_view(), name='course-detail'),
]
