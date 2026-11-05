from rest_framework import serializers
from .models import FeeRecord, FeeInstalment, Certificate, Assignment, PlacementRecord

class FeeInstalmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeeInstalment
        fields = ['id', 'instalment_number', 'amount', 'due_month', 'status', 'receipt_id']

class FeeRecordSerializer(serializers.ModelSerializer):
    instalments = FeeInstalmentSerializer(many=True, read_only=True)
    paid_percentage = serializers.ReadOnlyField()

    class Meta:
        model = FeeRecord
        fields = [
            'id', 'course', 'total_fee', 'paid_amount', 'paid_percentage',
            'next_instalment_amount', 'next_instalment_due_date', 'instalments'
        ]

class CertificateSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = Certificate
        fields = ['id', 'title', 'certificate_id', 'status', 'student_name', 'course_title', 'issued_at']

class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = ['id', 'title', 'due_date_text', 'status', 'score', 'max_score', 'trainer_feedback', 'github_link']

class PlacementRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlacementRecord
        fields = ['id', 'student_name', 'company', 'lpa_package', 'role', 'avatar_initials']
