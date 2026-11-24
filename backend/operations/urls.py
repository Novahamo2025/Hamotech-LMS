from django.urls import path
from .views import (
    StudentDashboardView, StudentAssignmentsView, StudentLeaderboardView,
    StudentCertificatesView, StudentFeesView, TrainerDashboardView,
    AdminDashboardView, AdminStudentsListView, AdminStudentDetailView,
    AdminEnrollmentsView, AdminEnrollmentDetailView,
    AdminTrainersListView, AdminTrainerDetailView,
    AdminBatchesListView, AdminBatchDetailView,
    AdminCoursesManageView, AdminCourseDetailManageView,
    AdminEnquiriesView, AdminEnquiryDetailView,
    AdminSiteSettingsView, AdminPlacementsView, AdminPlacementDetailView,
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

    # Trainer Views
    path('trainer/dashboard/', TrainerDashboardView.as_view(), name='trainer-dashboard'),
    path('instructor/assigned-courses/', InstructorAssignedCoursesView.as_view(), name='instructor-assigned-courses'),
    path('instructor/topic/<int:topic_id>/content/', InstructorTopicContentView.as_view(), name='instructor-topic-content'),

    # Hamotech LMS Super Admin Views
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/students/', AdminStudentsListView.as_view(), name='admin-students'),
    path('admin/students/<int:student_id>/', AdminStudentDetailView.as_view(), name='admin-student-detail'),
    path('admin/enrollments/', AdminEnrollmentsView.as_view(), name='admin-enrollments'),
    path('admin/enrollments/<int:enrollment_id>/', AdminEnrollmentDetailView.as_view(), name='admin-enrollment-detail'),
    path('admin/trainers/', AdminTrainersListView.as_view(), name='admin-trainers'),
    path('admin/trainers/<int:trainer_id>/', AdminTrainerDetailView.as_view(), name='admin-trainer-detail'),
    path('admin/batches/', AdminBatchesListView.as_view(), name='admin-batches'),
    path('admin/batches/<int:batch_id>/', AdminBatchDetailView.as_view(), name='admin-batch-detail'),
    path('admin/courses-manage/', AdminCoursesManageView.as_view(), name='admin-courses-manage'),
    path('admin/courses-manage/<int:course_id>/', AdminCourseDetailManageView.as_view(), name='admin-course-detail-manage'),
    path('admin/enquiries/', AdminEnquiriesView.as_view(), name='admin-enquiries'),
    path('admin/enquiries/<int:enquiry_id>/', AdminEnquiryDetailView.as_view(), name='admin-enquiry-detail'),
    path('admin/site-settings/', AdminSiteSettingsView.as_view(), name='admin-site-settings'),
    path('admin/placements/', AdminPlacementsView.as_view(), name='admin-placements'),
    path('admin/placements/<int:placement_id>/', AdminPlacementDetailView.as_view(), name='admin-placement-detail'),

    # Public Website Views (W1, W3, W4)
    path('public/website/', PublicWebsiteDataView.as_view(), name='public-website-data'),
    path('public/home/', PublicWebsiteDataView.as_view(), name='public-home-data'),
    path('public/placements/', PublicPlacementsPageView.as_view(), name='public-placements-data'),
    path('public/contact/', PublicContactPageView.as_view(), name='public-contact-page'),
    path('public/contact-enquiry/', PublicContactEnquiryView.as_view(), name='public-contact-enquiry'),
]
