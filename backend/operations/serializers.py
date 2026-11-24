from rest_framework import serializers
from .models import (
    FeeRecord, FeeInstalment, Certificate, Assignment,
    PlacementRecord, ContactEnquiry, InstituteProfile
)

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

class ContactEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactEnquiry
        fields = ['id', 'name', 'mobile', 'course_interested', 'message', 'status', 'follow_up_notes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'status', 'follow_up_notes', 'created_at', 'updated_at']

    def validate_name(self, value):
        if not value or len(value.strip()) < 2:
            raise serializers.ValidationError("Please provide your full name.")
        return value.strip()

    def validate_mobile(self, value):
        cleaned = value.strip().replace(' ', '').replace('-', '')
        if len(cleaned) < 10:
            raise serializers.ValidationError("Please enter a valid 10-digit mobile number.")
        return value.strip()


class AdminContactEnquiryUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactEnquiry
        fields = ['id', 'name', 'mobile', 'course_interested', 'message', 'status', 'follow_up_notes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class InstituteProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstituteProfile
        fields = '__all__'
