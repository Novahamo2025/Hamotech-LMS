from django.urls import path
from .views import (
    CourseListView, CourseDetailView, CourseSyllabusLandingView,
    EnrollCourseView, MyEnrolledCoursesView, ModuleDetailView,
    TopicTutorialReaderView
)

urlpatterns = [
    path('', CourseListView.as_view(), name='course-list'),
    path('enrolled/', MyEnrolledCoursesView.as_view(), name='my-enrolled-courses'),
    path('<int:pk>/syllabus/', CourseSyllabusLandingView.as_view(), name='course-syllabus'),
    path('<int:pk>/enroll/', EnrollCourseView.as_view(), name='course-enroll'),
    path('modules/<int:pk>/', ModuleDetailView.as_view(), name='module-detail'),
    path('topics/<str:pk>/tutorial/', TopicTutorialReaderView.as_view(), name='topic-tutorial'),
    path('<str:pk_or_slug>/', CourseDetailView.as_view(), name='course-detail'),
]
