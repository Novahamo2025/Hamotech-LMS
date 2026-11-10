from django.urls import path
from .views import (
    StudentDashboardView, StudentAssignmentsView, StudentLeaderboardView,
    StudentCertificatesView, StudentFeesView, TrainerDashboardView,
    AdminDashboardView, AdminStudentsListView, AdminTrainersListView,
    AdminBatchesListView, AdminCourseBuilderView, AdminCoursesManageView,
    InstructorAssignedCoursesView, InstructorTopicContentView,
    PublicWebsiteDataView, PublicContactEnquiryView,
    PublicPlacementsPageView, PublicContactPageView
)

urlpatterns = [
    # Student Views
    path('student/dashboard/', StudentDashboardView.as_view(), name='student-dashboard'),
    path('student/assignments/', StudentAssignmentsView.as_view(), name='student-assignments'),
    path('student/leaderboard/', StudentLeaderboardView.as_view(), name='student-leaderboard'),
    path('student/certificates/', StudentCertificatesView.as_view(), name='student-certificates'),
    path('student/fees/', StudentFeesView.as_view(), name='student-fees'),
    
    # Trainer & Admin Views
    path('trainer/dashboard/', TrainerDashboardView.as_view(), name='trainer-dashboard'),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/students/', AdminStudentsListView.as_view(), name='admin-students'),
    path('admin/trainers/', AdminTrainersListView.as_view(), name='admin-trainers'),
    path('admin/batches/', AdminBatchesListView.as_view(), name='admin-batches'),
    path('admin/courses-manage/', AdminCoursesManageView.as_view(), name='admin-courses-manage'),
    path('admin/course-builder/', AdminCourseBuilderView.as_view(), name='admin-course-builder'),

    # Instructor Content Authoring Views
    path('instructor/assigned-courses/', InstructorAssignedCoursesView.as_view(), name='instructor-assigned-courses'),
    path('instructor/topic/<int:topic_id>/content/', InstructorTopicContentView.as_view(), name='instructor-topic-content'),

    # Public Website Views (W1, W3, W4)
    path('public/website/', PublicWebsiteDataView.as_view(), name='public-website-data'),
    path('public/home/', PublicWebsiteDataView.as_view(), name='public-home-data'),
    path('public/placements/', PublicPlacementsPageView.as_view(), name='public-placements-data'),
    path('public/contact/', PublicContactPageView.as_view(), name='public-contact-page'),
    path('public/contact-enquiry/', PublicContactEnquiryView.as_view(), name='public-contact-enquiry'),
]
