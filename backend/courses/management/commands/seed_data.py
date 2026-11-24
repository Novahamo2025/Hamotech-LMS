import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from accounts.models import User
from courses.models import Course, Batch, CourseEnrollment, Module, Topic, LocalizedLesson, RealUseCase
from learning.models import PracticeExercise, CodeAttempt, GameChallenge, GameAttempt, TopicProgress, ModuleProgress
from assessments.models import MCQSet, Question, PracticeAttempt, MockExam, MockAttempt
from projects.models import LiveProject, ProjectSubmission
from support.models import VideoResource, DoubtTicket, Notification, Feedback
from operations.models import FeeRecord, FeeInstalment, Certificate, Assignment, PlacementRecord, InstituteProfile

class Command(BaseCommand):
    help = "Seeds database with comprehensive Hamotech LMS data matching PRD and 36-screen mockups"

    def handle(self, *args, **options):
        self.stdout.write("Seeding Hamotech LMS initial data...")

        # 1. Create Users
        student_user, _ = User.objects.get_or_create(
            email="ravi@email.com",
            defaults={
                "full_name": "Ravi Kumar",
                "role": "STUDENT",
                "phone": "+91 98765 43210",
                "college": "SV University",
                "student_id_code": "HAMO-ST-101",
                "preferred_language": "en",
                "streak_days": 7,
                "batch_rank": 7
            }
        )
        student_user.set_password("password123")
        student_user.save()

        # Additional Students for Admin Dashboard (Screen A1 & A2)
        priya_user, _ = User.objects.get_or_create(
            email="priya@email.com",
            defaults={
                "full_name": "Priya S",
                "role": "STUDENT",
                "phone": "+91 98765 43211",
                "college": "JNTU Hyderabad",
                "student_id_code": "HAMO-ST-102",
                "preferred_language": "en",
                "streak_days": 12,
                "batch_rank": 1
            }
        )
        priya_user.set_password("password123")
        priya_user.save()

        karthik_user, _ = User.objects.get_or_create(
            email="karthik@email.com",
            defaults={
                "full_name": "Karthik M",
                "role": "STUDENT",
                "phone": "+91 98765 43212",
                "college": "Osmania University",
                "student_id_code": "HAMO-ST-103",
                "preferred_language": "en",
                "streak_days": 5,
                "batch_rank": 2
            }
        )
        karthik_user.set_password("password123")
        karthik_user.save()

        divya_user, _ = User.objects.get_or_create(
            email="divya@email.com",
            defaults={
                "full_name": "Divya N",
                "role": "STUDENT",
                "phone": "+91 98765 43213",
                "college": "CBIT Hyderabad",
                "student_id_code": "HAMO-ST-104",
                "preferred_language": "en",
                "streak_days": 9,
                "batch_rank": 3
            }
        )
        divya_user.set_password("password123")
        divya_user.save()

        # Trainers for Admin Management
        trainer_user, _ = User.objects.get_or_create(
            email="trainer@hamotech.com",
            defaults={
                "full_name": "Mr. Arun",
                "role": "TRAINER",
                "phone": "+91 91234 56789"
            }
        )
        trainer_user.set_password("password123")
        trainer_user.save()

        trainer_suresh, _ = User.objects.get_or_create(
            email="suresh@hamotech.com",
            defaults={
                "full_name": "Dr. Suresh Varma",
                "role": "TRAINER",
                "phone": "+91 91234 56790"
            }
        )
        trainer_suresh.set_password("password123")
        trainer_suresh.save()

        trainer_pooja, _ = User.objects.get_or_create(
            email="pooja@hamotech.com",
            defaults={
                "full_name": "Ms. Pooja Reddy",
                "role": "TRAINER",
                "phone": "+91 91234 56791"
            }
        )
        trainer_pooja.set_password("password123")
        trainer_pooja.save()

        trainer_rajesh, _ = User.objects.get_or_create(
            email="rajesh@hamotech.com",
            defaults={
                "full_name": "Mr. Rajesh Nair",
                "role": "TRAINER",
                "phone": "+91 91234 56792"
            }
        )
        trainer_rajesh.set_password("password123")
        trainer_rajesh.save()

        from accounts.admin_config import get_admin_env_config
        admin_email, admin_name, admin_password = get_admin_env_config()
        admin_user, created_admin = User.objects.get_or_create(
            email=admin_email,
            defaults={
                "full_name": admin_name,
                "role": "ADMIN",
                "is_staff": True,
                "is_superuser": True
            }
        )
        if admin_password:
            admin_user.set_password(admin_password)
        elif created_admin:
            admin_user.set_unusable_password()
        admin_user.save()

        # 2. Courses
        course_python, _ = Course.objects.get_or_create(
            slug="python-programming",
            defaults={
                "title": "Python Programming",
                "description": "Master Python step-by-step with real-world projects, multilingual explanations, guided coding, games and mock exams.",
                "duration_text": "4 months",
                "category": "Programming Languages",
                "tools_learned": ["Python", "OOP", "Data Structures", "APIs", "Git", "VS Code"],
                "fee_amount": 25000.00,
                "pass_score_default": 70,
                "icon_letter": "P",
                "is_popular": True
            }
        )

        course_fs, _ = Course.objects.get_or_create(
            slug="full-stack-development",
            defaults={
                "title": "Full Stack Development",
                "description": "HTML, CSS, JavaScript, Python, Django and databases with real projects.",
                "duration_text": "6 months",
                "category": "Full Stack Web Development",
                "tools_learned": ["Python", "Django", "HTML", "CSS", "JavaScript", "Git", "MySQL"],
                "fee_amount": 35000.00,
                "pass_score_default": 70,
                "icon_letter": "F",
                "is_popular": True
            }
        )

        course_java, _ = Course.objects.get_or_create(
            slug="java-programming",
            defaults={
                "title": "Java Programming",
                "description": "Core Java, OOP, Collections, Multithreading, and Spring Boot framework.",
                "duration_text": "4 months",
                "category": "Backend Engineering",
                "tools_learned": ["Java", "OOP", "Spring Boot", "MySQL", "Maven", "Git"],
                "fee_amount": 28000.00,
                "icon_letter": "J",
                "is_popular": True
            }
        )

        course_qa, _ = Course.objects.get_or_create(
            slug="software-testing",
            defaults={
                "title": "Software Testing",
                "description": "Manual testing, Automation with Selenium, Postman API testing, and JIRA.",
                "duration_text": "3 months",
                "category": "Quality Assurance",
                "tools_learned": ["Manual Testing", "Selenium", "Java", "Postman", "JIRA", "Git"],
                "fee_amount": 20000.00,
                "icon_letter": "S",
                "is_popular": True
            }
        )

        # 3. Batches & Assigned Instructors
        course_python.assigned_instructor = trainer_user
        course_python.save()
        course_fs.assigned_instructor = trainer_user
        course_fs.save()
        course_java.assigned_instructor = trainer_suresh
        course_java.save()
        course_qa.assigned_instructor = trainer_rajesh
        course_qa.save()

        batch_morning, _ = Batch.objects.get_or_create(
            course=course_python,
            name="Morning",
            defaults={"timing": "Starts 10 Nov · 09:00 AM", "trainer": trainer_user}
        )

        batch_evening, _ = Batch.objects.get_or_create(
            course=course_python,
            name="Evening",
            defaults={"timing": "Starts 25 Nov · 06:30 PM", "trainer": trainer_user}
        )

        # 4. Enrollments matching Screen A1 & A2
        CourseEnrollment.objects.get_or_create(
            student=student_user,
            course=course_python,
            defaults={"batch": batch_morning, "status": "active"}
        )
        CourseEnrollment.objects.get_or_create(
            student=priya_user,
            course=course_fs,
            defaults={"batch": batch_evening, "status": "active"}
        )
        CourseEnrollment.objects.get_or_create(
            student=karthik_user,
            course=course_java,
            defaults={"batch": batch_morning, "status": "active"}
        )
        CourseEnrollment.objects.get_or_create(
            student=divya_user,
            course=course_python,
            defaults={"batch": batch_evening, "status": "active"}
        )

        # Link batches to trainers
        batch_morning.trainer = trainer_user
        batch_morning.save()
        batch_evening.trainer = trainer_user
        batch_evening.save()

        # Additional batches
        batch_fs_morning, _ = Batch.objects.get_or_create(
            course=course_fs,
            name="Morning",
            defaults={"timing": "Starts 15 Nov · 10:00 AM", "trainer": trainer_user}
        )
        batch_java_morning, _ = Batch.objects.get_or_create(
            course=course_java,
            name="Morning",
            defaults={"timing": "Starts 20 Nov · 09:00 AM", "trainer": trainer_suresh}
        )
        batch_py_data, _ = Batch.objects.get_or_create(
            course=course_python,
            name="Weekend",
            defaults={"timing": "Saturday & Sunday · 11:00 AM", "trainer": trainer_pooja}
        )

        # 5. Modules for Python
        module_names = [
            ("Basics", 6, 70),
            ("Control flow", 7, 70),
            ("Functions", 6, 70),
            ("Lists and data", 7, 70),
            ("Files and errors", 5, 70),
            ("OOP", 8, 70)
        ]

        modules = []
        for seq, (m_name, t_count, pass_mark) in enumerate(module_names, start=1):
            mod, _ = Module.objects.get_or_create(
                course=course_python,
                sequence_number=seq,
                defaults={"name": m_name, "pass_mark": pass_mark}
            )
            modules.append(mod)

        m1 = modules[0] # Basics
        m2 = modules[1] # Control flow

        # Module progress for Ravi: Module 1 unlocked, Module 2 locked
        mp1, _ = ModuleProgress.objects.get_or_create(
            student=student_user,
            module=m1,
            defaults={
                "is_unlocked": True,
                "is_completed": False,
                "official_best_score": 64, # Matches mock exam score in S15 and S27!
                "live_project_approved": False
            }
        )

        mp2, _ = ModuleProgress.objects.get_or_create(
            student=student_user,
            module=m2,
            defaults={
                "is_unlocked": False,
                "is_completed": False,
                "official_best_score": 0
            }
        )

        # 6. Topics for Module 1
        m1_topics = [
            ("Variables and data types", "Store and print data, variables, integers, strings"),
            ("Input and output", "input() and print(), string inputs, console reading"),
            ("Operators", "Arithmetic, comparison, logical and identity operators"),
            ("Strings", "String slicing, indexing, formatting and methods"),
            ("Type conversion", "int(), float(), str() conversion and validation"),
            ("Formatted output", "f-strings, format specifiers and presentation")
        ]

        created_topics = []
        for o_num, (t_name, t_sum) in enumerate(m1_topics, start=1):
            top, _ = Topic.objects.get_or_create(
                module=m1,
                order_number=o_num,
                defaults={
                    "name": t_name,
                    "summary": t_sum,
                    "expected_outcomes": "Store and print data, take input, do calculations, and write small programs for a student marks report."
                }
            )
            created_topics.append(top)

        t1_1 = created_topics[0]
        t1_2 = created_topics[1]
        t1_1.content_status = 'published'
        t1_1.save()
        t1_2.content_status = 'published'
        t1_2.save()

        # Topic Progress for Ravi
        # Topic 1.1: Completed
        TopicProgress.objects.get_or_create(
            student=student_user,
            topic=t1_1,
            defaults={
                "is_tutorial_read": True,
                "guided_programs_done": 5,
                "is_game_passed": True,
                "is_completed": True,
                "reflection": "Confident"
            }
        )

        # Topic 1.2: In progress
        TopicProgress.objects.get_or_create(
            student=student_user,
            topic=t1_2,
            defaults={
                "is_tutorial_read": True,
                "guided_programs_done": 2,
                "is_game_passed": True,
                "is_completed": False,
                "reflection": "Okay"
            }
        )

        # 7. Multilingual Lessons for Topic 1.2 (Input and Output)
        LocalizedLesson.objects.get_or_create(
            topic=t1_2,
            language_code="en",
            defaults={
                "title": "Input and output",
                "what_and_why": "input() reads what the user types. print() shows results. Every form and report in real software uses them.",
                "syntax_sample": 'name = input("Name: ")\nprint("Hello", name)',
                "line_by_line_explanation": "Line 1 asks for user text. Line 2 formats and displays greeting.",
                "common_mistakes": "Remember that input() always returns text (a string). To do math, convert with int() or float()."
            }
        )

        LocalizedLesson.objects.get_or_create(
            topic=t1_2,
            language_code="te",
            defaults={
                "title": "Input and output",
                "what_and_why": "input() ante user type chesina value ni teesukodaniki use chestam. print() ante output screen meeda chupinchadaniki use chestam. Real-time apps lo student marks entry, billing forms lo idi chala common.",
                "syntax_sample": 'name = input("Peru emiti: ")\nprint("Namaskaram", name)',
                "line_by_line_explanation": "Line 1 user daggara nunchi peru teesukuntundi. Line 2 namaskaram ani display chestundi.",
                "common_mistakes": "Numbers teesukune tappudu int(input()) rayakapothe string gaane store avutundi."
            }
        )

        LocalizedLesson.objects.get_or_create(
            topic=t1_2,
            language_code="ta",
            defaults={
                "title": "Input and output",
                "what_and_why": "input() use panni user type panra value-va read pannalam. print() moolama result screen-la kaatalam. Real-world apps-la login form, marks report ellathukkum idhu thaan base.",
                "syntax_sample": 'name = input("Unga peyar: ")\nprint("Vanakkam", name)',
                "line_by_line_explanation": "Line 1 user kitta irunthu name vangum. Line 2 vanakkam nu screen-la print pannum.",
                "common_mistakes": "Number input vangum podhu int(input()) panna maranthudatheenga."
            }
        )

        # Real Use Case
        RealUseCase.objects.get_or_create(
            topic=t1_2,
            defaults={
                "feature_name": "Billing app: input item price -> add tax -> print the bill.",
                "project_context": "Retail store terminal where cashier enters unit price and system outputs invoice total.",
                "input_description": "Numeric price entered as console input.",
                "business_logic": "Convert string input to float, compute 5% tax, calculate grand total.",
                "output_description": "Formatted invoice total on screen.",
                "sample_code": 'price = float(input())\ntax = price * 0.05\ntotal = price + tax\nprint(f"Total: {total:.2f}")'
            }
        )

        # 8. Five Guided Programs for Topic 1.2
        exercises_data = [
            (1, "Program 1 · Display student biodata", "Take student name and college name as input and display biodata card.", "Ravi\nSVU", "Name: Ravi\nCollege: SVU", [], "Use two separate input() calls."),
            (2, "Program 2 · Add two marks", "Read two marks and print the total. Use case: student result slip.", "40 35", "75", [{"input": "50 50", "expected": "100"}, {"input": "12 18", "expected": "30"}], "Convert input to int before adding."),
            (3, "Program 3 · Convert age string to integer", "Read birth year as text, convert to integer, and calculate age assuming current year 2026.", "2000", "26", [{"input": "2005", "expected": "21"}], "Subtract birth year from 2026."),
            (4, "Program 4 · Calculate bill with decimal values", "Take item cost and quantity, compute 5% discount, and print final amount.", "100 2", "190.0", [{"input": "50 4", "expected": "190.0"}], "Multiply price by quantity first."),
            (5, "Program 5 · Generate formatted student summary", "Take 3 subject marks and display formatted summary: Total and Average.", "80 90 70", "Total: 240\nAverage: 80.0", [], "Use f-strings for formatting.")
        ]

        for s_num, title, prompt, s_in, s_out, h_tests, hint in exercises_data:
            PracticeExercise.objects.get_or_create(
                topic=t1_2,
                sequence_number=s_num,
                defaults={
                    "title": title,
                    "prompt": prompt,
                    "starter_code": "a = int(input())\nb = int(input())\nprint(a + b)" if s_num == 2 else "# Write your code here\n",
                    "sample_input": s_in,
                    "sample_output": s_out,
                    "hidden_tests": h_tests,
                    "hint": hint,
                    "difficulty": "beginner"
                }
            )

        # 9. Mini Coding Game for Topic 1.2
        GameChallenge.objects.get_or_create(
            topic=t1_2,
            defaults={
                "title": "Game: Predict the output",
                "question": "What is printed when running this code?",
                "code_snippet": 'x = "5"\nprint(x + x)',
                "options": ["A. 10", "B. 55", "C. Error"],
                "correct_answer": "B. 55",
                "hint": "In Python, adding two strings concatenates them together.",
                "points": 100
            }
        )

        # 10. 20 MCQ Sets for Module 1
        for i in range(1, 21):
            mcq_s, _ = MCQSet.objects.get_or_create(
                module=m1,
                set_number=i,
                defaults={"title": f"Set {i}: Module 1 Practice"}
            )
            # Add 2 questions per set
            if mcq_s.questions.count() == 0:
                Question.objects.create(
                    mcq_set=mcq_s,
                    topic=t1_2,
                    question_text="Which statement converts text to a whole number?",
                    code_snippet="",
                    options=['str("5")', 'int("5")', 'float(5)', 'None'],
                    correct_index=1,
                    explanation="int() parses and converts a string containing numeric digits into an integer."
                )
                Question.objects.create(
                    mcq_set=mcq_s,
                    topic=t1_2,
                    question_text="What is the default return type of input() function in Python 3?",
                    code_snippet="",
                    options=['int', 'str', 'float', 'bool'],
                    correct_index=1,
                    explanation="Python 3 input() always returns user input as a string (str)."
                )

        # Practice attempts for Ravi
        s1 = MCQSet.objects.filter(module=m1, set_number=1).first()
        if s1:
            PracticeAttempt.objects.get_or_create(
                student=student_user, mcq_set=s1,
                defaults={"score": 90, "total_questions": 5, "correct_count": 4}
            )
        s2 = MCQSet.objects.filter(module=m1, set_number=2).first()
        if s2:
            PracticeAttempt.objects.get_or_create(
                student=student_user, mcq_set=s2,
                defaults={"score": 70, "total_questions": 5, "correct_count": 3}
            )
        s3 = MCQSet.objects.filter(module=m1, set_number=3).first()
        if s3:
            PracticeAttempt.objects.get_or_create(
                student=student_user, mcq_set=s3,
                defaults={"score": 55, "total_questions": 5, "correct_count": 2}
            )

        # 11. Mock Exam for Module 1
        mock_ex, _ = MockExam.objects.get_or_create(
            module=m1,
            defaults={
                "title": "Module 1 mock exam",
                "total_questions": 25,
                "duration_minutes": 45,
                "pass_score": 70
            }
        )

        # Attempt record for Ravi: 64/100 (Pass mark 70)
        MockAttempt.objects.get_or_create(
            student=student_user,
            mock_exam=mock_ex,
            defaults={
                "score": 64,
                "is_passed": False,
                "is_official": True,
                "missed_concepts": [
                    {"concept": "Type conversion", "wrong": 3},
                    {"concept": "Operators", "wrong": 2}
                ],
                "time_spent_seconds": 1800
            }
        )

        # 12. Live Project for Module 1
        lp, _ = LiveProject.objects.get_or_create(
            module=m1,
            defaults={
                "title": "Live project: Student Result Report",
                "use_case": "Build a console app that takes marks for 3 subjects and prints total, average and grade.",
                "milestones": [
                    {"id": 1, "title": "Milestone 1: Input marks", "status": "Done"},
                    {"id": 2, "title": "Milestone 2: Calculations", "status": "In progress"},
                    {"id": 3, "title": "Milestone 3: Grade output", "status": "Open"}
                ],
                "rubric": {
                    "correct_output": 40,
                    "code_clarity": 30,
                    "handles_bad_input": 30
                },
                "due_date_text": "Due 20 Nov"
            }
        )

        ProjectSubmission.objects.get_or_create(
            student=student_user,
            project=lp,
            defaults={
                "github_link": "https://github.com/ravi/python-student-report",
                "submitted_code": "a = int(input())\nb = int(input())\nprint(a + b)",
                "status": "pending",
                "score": 0,
                "trainer_feedback": ""
            }
        )

        # 13. Video Recordings
        vid_data = [
            ("1.2 Input and output · English", "English", "42 min"),
            ("1.2 Input and output · Telugu", "Telugu", "40 min"),
            ("1.2 Input and output · Tamil", "Tamil", "41 min"),
            ("1.1 Variables · English", "English", "38 min"),
        ]
        for v_title, v_lang, v_dur in vid_data:
            VideoResource.objects.get_or_create(
                module=m1,
                title=v_title,
                language=v_lang,
                defaults={"duration_text": v_dur, "video_url": "https://youtube.com"}
            )

        # 14. Placements
        placements = [
            ("Ravi Kumar", "Infosys", "6.5 LPA", "Python Full Stack Developer", "RK"),
            ("Priya S", "TCS", "7.2 LPA", "Software Engineer", "PS"),
            ("Karthik M", "Wipro", "5.8 LPA", "Backend Python Developer", "KM")
        ]
        for p_name, p_comp, p_pkg, p_role, p_init in placements:
            PlacementRecord.objects.get_or_create(
                student_name=p_name,
                company=p_comp,
                defaults={"lpa_package": p_pkg, "role": p_role, "avatar_initials": p_init}
            )

        # 15. Fees
        fee_rec, _ = FeeRecord.objects.get_or_create(
            student=student_user,
            course=course_python,
            defaults={
                "total_fee": 25000.00,
                "paid_amount": 15000.00,
                "next_instalment_amount": 5000.00,
                "next_instalment_due_date": "Due 05 Dec"
            }
        )

        FeeInstalment.objects.get_or_create(
            fee_record=fee_rec,
            instalment_number=1,
            defaults={"amount": 15000.00, "due_month": "Instalment 1 · Nov", "status": "paid", "receipt_id": "REC-001"}
        )
        FeeInstalment.objects.get_or_create(
            fee_record=fee_rec,
            instalment_number=2,
            defaults={"amount": 5000.00, "due_month": "Instalment 2 · Dec", "status": "due", "receipt_id": "REC-002"}
        )
        FeeInstalment.objects.get_or_create(
            fee_record=fee_rec,
            instalment_number=3,
            defaults={"amount": 5000.00, "due_month": "Instalment 3 · Jan", "status": "upcoming"}
        )

        # 16. Certificates
        Certificate.objects.get_or_create(
            student=student_user,
            course=course_python,
            module=m1,
            defaults={
                "title": "Certificate of completion",
                "certificate_id": "HAMO-PY-2026-098",
                "status": "earned",
                "issued_at": timezone.now()
            }
        )

        # 17. Seed Modules for Full Stack Development (Matches Screen W2)
        fs_modules_data = [
            ("Programming basics", 6),
            ("Web development", 8),
            ("Databases", 6),
            ("Django and projects", 9)
        ]
        for seq, (m_name, t_count) in enumerate(fs_modules_data, start=1):
            fs_mod, _ = Module.objects.get_or_create(
                course=course_fs,
                sequence_number=seq,
                defaults={"name": m_name, "pass_mark": 70}
            )
            # Create placeholder topics
            if fs_mod.topics.count() < t_count:
                for t_num in range(fs_mod.topics.count() + 1, t_count + 1):
                    Topic.objects.create(
                        module=fs_mod,
                        order_number=t_num,
                        name=f"{m_name} Topic {t_num}",
                        summary=f"Core concepts of {m_name}"
                    )

        # 18. Institute Profile (Matches Screens W1, W3, W4)
        InstituteProfile.objects.get_or_create(
            id=1,
            defaults={
                "company_name": "HAMOTECH IT Solutions",
                "tagline": "Software Training and Coaching Institute",
                "badge_text": "Software training and coaching",
                "hero_title": "Learn. Build. Get hired.",
                "hero_subtitle": "Live classes, real projects, mentor support and placement training.",
                "students_trained": "1000+",
                "hiring_partners_count": "50+",
                "placement_rate": "90%",
                "years_experience": "10+",
                "highest_package": "Rs. 12 LPA",
                "companies_visited": "50+",
                "hiring_partners_list": [
                    "TCS", "Infosys", "Wipro", "Cognizant",
                    "HCL", "Accenture", "Tech Mahindra", "Capgemini"
                ],
                "address": "Guduvanchery, Chennai, Tamil Nadu – 603202",
                "phone": "+91 9884166198",
                "email": "hamotechitsolution@gmail.com",
                "map_location_url": "https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6"
            }
        )

        self.stdout.write(self.style.SUCCESS("Hamotech LMS data seeded successfully!"))
