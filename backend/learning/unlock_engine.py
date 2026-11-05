"""
Sequential Unlock Engine for Hamotech LMS
Implements the core mastery-based progression:
can_unlock_next_module(student, module) = is_enrolled AND all_topics_completed AND official_best_score >= 70 AND live_project_approved
"""
from django.db import transaction
from django.utils import timezone
from courses.models import CourseEnrollment, Module, Topic
from learning.models import TopicProgress, ModuleProgress
from assessments.models import MockAttempt
from projects.models import ProjectSubmission

def check_topic_completion(student, topic: Topic) -> bool:
    """Verifies that the student has read the tutorial, completed all 5 programs, and passed the mini game."""
    progress, _ = TopicProgress.objects.get_or_create(student=student, topic=topic)
    return progress.is_completed

def get_module_status_details(student, module: Module) -> dict:
    """
    Returns an analytical breakdown of a student's progress in a given module,
    including exact requirements remaining, scores, and unlock eligibility.
    """
    # 1. Enrollment check
    is_enrolled = CourseEnrollment.objects.filter(
        student=student, course=module.course, status='active'
    ).exists()

    # 2. Topic completion check
    topics = module.topics.filter(is_mandatory=True)
    total_topics = topics.count()
    completed_topics_count = 0
    missing_topics = []

    for t in topics:
        prog = TopicProgress.objects.filter(student=student, topic=t, is_completed=True).first()
        if prog:
            completed_topics_count += 1
        else:
            missing_topics.append({
                "id": t.id,
                "order_number": t.order_number,
                "name": t.name
            })

    all_topics_done = (completed_topics_count == total_topics) if total_topics > 0 else True

    # 3. Official Mock Exam Score Check
    best_mock_attempt = MockAttempt.objects.filter(
        student=student,
        mock_exam__module=module,
        is_official=True
    ).order_by('-score').first()

    best_score = best_mock_attempt.score if best_mock_attempt else 0
    mock_passed = best_score >= module.pass_mark

    # 4. Live Project check
    project_sub = ProjectSubmission.objects.filter(
        student=student,
        project__module=module
    ).order_by('-submitted_at').first()

    project_status = project_sub.status if project_sub else "not_submitted"
    project_approved = (project_status == 'approved')

    # Overall eligibility to unlock Module N+1
    is_eligible_for_next = is_enrolled and all_topics_done and mock_passed and project_approved

    # Fetch or initialize ModuleProgress
    mod_prog, _ = ModuleProgress.objects.get_or_create(student=student, module=module)
    if mock_passed and all_topics_done and project_approved and not mod_prog.is_completed:
        mod_prog.is_completed = True
        mod_prog.completed_at = timezone.now()
    if best_score > mod_prog.official_best_score:
        mod_prog.official_best_score = best_score
    mod_prog.live_project_approved = project_approved
    mod_prog.save()

    return {
        "module_id": module.id,
        "sequence_number": module.sequence_number,
        "name": module.name,
        "is_unlocked": mod_prog.is_unlocked,
        "is_completed": mod_prog.is_completed,
        "is_enrolled": is_enrolled,
        "topics_progress": f"{completed_topics_count} of {total_topics}",
        "completed_topics_count": completed_topics_count,
        "total_topics_count": total_topics,
        "all_topics_done": all_topics_done,
        "missing_topics": missing_topics,
        "best_score": best_score,
        "pass_mark": module.pass_mark,
        "mock_passed": mock_passed,
        "score_deficit": max(0, module.pass_mark - best_score),
        "project_status": project_status,
        "project_approved": project_approved,
        "is_eligible_to_unlock_next": is_eligible_for_next
    }

def evaluate_and_unlock_next_module(student, current_module: Module):
    """
    Evaluates eligibility atomically. If eligible, unlocks Module N+1.
    """
    with transaction.atomic():
        details = get_module_status_details(student, current_module)
        if details["is_eligible_to_unlock_next"]:
            # Find Module N+1
            next_module = Module.objects.filter(
                course=current_module.course,
                sequence_number=current_module.sequence_number + 1
            ).first()

            if next_module:
                next_prog, _ = ModuleProgress.objects.get_or_create(
                    student=student, module=next_module
                )
                if not next_prog.is_unlocked:
                    next_prog.is_unlocked = True
                    next_prog.unlocked_at = timezone.now()
                    next_prog.save()
                    return True, next_module
        return False, None
