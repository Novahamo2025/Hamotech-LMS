from django.http import JsonResponse, HttpResponse

def api_root_view(request):
    """
    Root view for Hamotech LMS backend.
    Renders an interactive Hamotech-branded API portal in browser,
    or returns JSON when requested via API client.
    """
    api_map = {
        "status": "online",
        "service": "Hamotech LMS Backend API",
        "company": "Hamotech IT Solutions - Software Training and Coaching Institute",
        "version": "1.0.0",
        "endpoints": {
            "public_website": {
                "home_page_w1": "/api/operations/public/home/",
                "course_detail_w2": "/api/courses/full-stack-development/",
                "placements_page_w3": "/api/operations/public/placements/",
                "contact_page_w4": "/api/operations/public/contact/",
                "course_catalog": "/api/courses/",
                "website_data": "/api/operations/public/website/",
                "contact_enquiry": "/api/operations/public/contact-enquiry/"
            },
            "auth": {
                "register": "/api/auth/register/",
                "login": "/api/auth/login/",
                "logout": "/api/auth/logout/",
                "forgot_password": "/api/auth/forgot-password/",
                "verify_otp": "/api/auth/verify-otp/",
                "current_user_profile": "/api/auth/me/"
            },
            "student_portal": {
                "dashboard_s19": "/api/operations/student/dashboard/",
                "enrolled_courses_s03": "/api/courses/enrolled/",
                "syllabus_landing_s04": "/api/courses/1/syllabus/",
                "module_overview_s06": "/api/courses/modules/1/",
                "locked_module_state_s27": "/api/learning/modules/2/locked-state/",
                "multilingual_tutorial_s07_en": "/api/courses/topics/2/tutorial/?lang=en",
                "multilingual_tutorial_s07_te": "/api/courses/topics/2/tutorial/?lang=te",
                "multilingual_tutorial_s07_ta": "/api/courses/topics/2/tutorial/?lang=ta",
                "guided_5_programs_s08": "/api/learning/topics/2/exercises/",
                "run_code_sandbox_s08": "/api/learning/exercises/2/run/",
                "submit_code_sandbox_s08": "/api/learning/exercises/2/submit/",
                "mini_coding_game_s09": "/api/learning/topics/2/game/",
                "topic_completion_s10": "/api/learning/topics/2/completion/",
                "mcq_20_sets_s11": "/api/assessments/modules/1/mcq-sets/",
                "mock_exam_s12": "/api/assessments/modules/1/mock-exam/",
                "result_remediation_s15": "/api/assessments/modules/1/result/",
                "live_project_s13": "/api/projects/modules/1/live-project/",
                "recordings_doubts_s14": "/api/support/modules/1/recordings/",
                "progress_reports_s16": "/api/learning/reports/progress/",
                "assignments_s20": "/api/operations/student/assignments/",
                "projects_overview_s21": "/api/projects/student/overview/",
                "leaderboard_s22": "/api/operations/student/leaderboard/",
                "certificates_s23": "/api/operations/student/certificates/",
                "fees_payments_s24": "/api/operations/student/fees/",
                "notifications_s25": "/api/support/notifications/"
            },
            "trainer_panel": {
                "dashboard_t1": "/api/operations/trainer/dashboard/",
                "evaluations_queue_t2": "/api/projects/trainer/submissions/",
                "doubts_queue": "/api/support/trainer/doubts/"
            },
            "admin_panel": {
                "dashboard_a1": "/api/operations/admin/dashboard/",
                "students_list_a2": "/api/operations/admin/students/",
                "course_builder_a3": "/api/operations/admin/course-builder/",
                "django_admin": "/admin/"
            }
        }
    }

    if request.headers.get('Accept') == 'application/json' or request.GET.get('format') == 'json':
        return JsonResponse(api_map)

    # Branded interactive HTML page for browser navigation
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hamotech LMS - API Portal</title>
    <style>
        :root {{
            --primary: #E52320;
            --primary-hover: #C51D1A;
            --bg: #F8FAFC;
            --card-bg: #FFFFFF;
            --text-main: #0F172A;
            --text-muted: #64748B;
            --border: #E2E8F0;
        }}
        * {{ margin: 0; padding: 0; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
        body {{ background-color: var(--bg); color: var(--text-main); line-height: 1.5; padding: 32px 16px; }}
        .container {{ max-width: 1040px; margin: 0 auto; }}
        header {{ text-align: center; margin-bottom: 40px; }}
        .logo-badge {{ display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; background: #FFF1F1; border-radius: 16px; border: 2px solid #FEE2E2; margin-bottom: 16px; }}
        .logo-badge svg {{ width: 36px; height: 36px; fill: var(--primary); }}
        h1 {{ font-size: 28px; font-weight: 800; color: #111827; letter-spacing: -0.5px; margin-bottom: 6px; }}
        p.subtitle {{ color: var(--text-muted); font-size: 15px; margin-bottom: 12px; }}
        .status-pill {{ display: inline-flex; align-items: center; gap: 6px; background: #DCFCE7; color: #166534; font-size: 13px; font-weight: 600; padding: 4px 12px; border-radius: 9999px; }}
        .status-dot {{ width: 8px; height: 8px; background: #22C55E; border-radius: 50%; }}
        .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 24px; margin-top: 24px; }}
        .card {{ background: var(--card-bg); border: 1px solid var(--border); border-radius: 14px; padding: 22px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); transition: transform 0.15s ease, box-shadow 0.15s ease; }}
        .card:hover {{ box-shadow: 0 4px 12px rgba(0,0,0,0.06); }}
        .card-header {{ display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #F1F5F9; }}
        .card-icon {{ width: 32px; height: 32px; border-radius: 8px; background: #FFF1F1; color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }}
        .card-title {{ font-size: 17px; font-weight: 700; color: #1E293B; }}
        ul.endpoint-list {{ list-style: none; display: flex; flex-direction: column; gap: 8px; }}
        li.endpoint-item {{ display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; }}
        .ep-label {{ color: var(--text-main); font-weight: 500; }}
        a.ep-link {{ display: inline-flex; align-items: center; background: #F1F5F9; color: #334155; text-decoration: none; padding: 3px 8px; border-radius: 6px; font-family: monospace; font-size: 12px; transition: background 0.15s, color 0.15s; word-break: break-all; }}
        a.ep-link:hover {{ background: #FEE2E2; color: var(--primary); font-weight: 600; }}
        .quick-note {{ background: #FFFBEB; border: 1px solid #FEF3C7; color: #92400E; padding: 16px; border-radius: 10px; font-size: 14px; margin-top: 32px; line-height: 1.6; }}
        footer {{ text-align: center; margin-top: 48px; color: var(--text-muted); font-size: 13px; }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div class="logo-badge">
                <svg viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.84L20.13 19H3.87L12 5.84zM11 10h2v4h-2zm0 6h2v2h-2z"/></svg>
            </div>
            <h1>Hamotech LMS Backend API</h1>
            <p class="subtitle">Hamotech IT Solutions — Software Training and Coaching Institute</p>
            <div class="status-pill"><span class="status-dot"></span> Django 5.0.3 Backend Live & Ready</div>
        </header>

        <div class="grid">
            <!-- Student Portal -->
            <div class="card">
                <div class="card-header">
                    <div class="card-icon">S</div>
                    <div class="card-title">Student Portal APIs (S01 - S27)</div>
                </div>
                <ul class="endpoint-list">
                    <li class="endpoint-item"><span class="ep-label">S19 Student Dashboard:</span> <a class="ep-link" href="/api/operations/student/dashboard/" target="_blank">/api/operations/student/dashboard/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S04 Syllabus Landing:</span> <a class="ep-link" href="/api/courses/1/syllabus/" target="_blank">/api/courses/1/syllabus/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S06 Module Overview:</span> <a class="ep-link" href="/api/courses/modules/1/" target="_blank">/api/courses/modules/1/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S27 Locked State (Mod 2):</span> <a class="ep-link" href="/api/learning/modules/2/locked-state/" target="_blank">/api/learning/modules/2/locked-state/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S07 Tutorial (English):</span> <a class="ep-link" href="/api/courses/topics/2/tutorial/?lang=en" target="_blank">/api/courses/topics/2/tutorial/?lang=en</a></li>
                    <li class="endpoint-item"><span class="ep-label">S07 Tutorial (Telugu):</span> <a class="ep-link" href="/api/courses/topics/2/tutorial/?lang=te" target="_blank">/api/courses/topics/2/tutorial/?lang=te</a></li>
                    <li class="endpoint-item"><span class="ep-label">S07 Tutorial (Tamil):</span> <a class="ep-link" href="/api/courses/topics/2/tutorial/?lang=ta" target="_blank">/api/courses/topics/2/tutorial/?lang=ta</a></li>
                    <li class="endpoint-item"><span class="ep-label">S08 5 Guided Programs:</span> <a class="ep-link" href="/api/learning/topics/2/exercises/" target="_blank">/api/learning/topics/2/exercises/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S09 Mini-Game:</span> <a class="ep-link" href="/api/learning/topics/2/game/" target="_blank">/api/learning/topics/2/game/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S10 Topic Checklist:</span> <a class="ep-link" href="/api/learning/topics/2/completion/" target="_blank">/api/learning/topics/2/completion/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S11 20 MCQ Sets:</span> <a class="ep-link" href="/api/assessments/modules/1/mcq-sets/" target="_blank">/api/assessments/modules/1/mcq-sets/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S12 Timed Mock Exam:</span> <a class="ep-link" href="/api/assessments/modules/1/mock-exam/" target="_blank">/api/assessments/modules/1/mock-exam/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S15 Result & Remediation:</span> <a class="ep-link" href="/api/assessments/modules/1/result/" target="_blank">/api/assessments/modules/1/result/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S13 Live Project Task:</span> <a class="ep-link" href="/api/projects/modules/1/live-project/" target="_blank">/api/projects/modules/1/live-project/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S14 Topic Recordings:</span> <a class="ep-link" href="/api/support/modules/1/recordings/" target="_blank">/api/support/modules/1/recordings/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S16 Progress & Reports:</span> <a class="ep-link" href="/api/learning/reports/progress/" target="_blank">/api/learning/reports/progress/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S22 Batch Leaderboard:</span> <a class="ep-link" href="/api/operations/student/leaderboard/" target="_blank">/api/operations/student/leaderboard/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S23 Certificates:</span> <a class="ep-link" href="/api/operations/student/certificates/" target="_blank">/api/operations/student/certificates/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S24 Fees & Receipts:</span> <a class="ep-link" href="/api/operations/student/fees/" target="_blank">/api/operations/student/fees/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S25 Notifications:</span> <a class="ep-link" href="/api/support/notifications/" target="_blank">/api/support/notifications/</a></li>
                </ul>
            </div>

            <!-- Trainer & Admin Panels -->
            <div class="card">
                <div class="card-header">
                    <div class="card-icon">T</div>
                    <div class="card-title">Trainer & Admin Panels</div>
                </div>
                <ul class="endpoint-list">
                    <li class="endpoint-item"><span class="ep-label">T1 Trainer Dashboard:</span> <a class="ep-link" href="/api/operations/trainer/dashboard/" target="_blank">/api/operations/trainer/dashboard/</a></li>
                    <li class="endpoint-item"><span class="ep-label">T2 Pending Submissions:</span> <a class="ep-link" href="/api/projects/trainer/submissions/" target="_blank">/api/projects/trainer/submissions/</a></li>
                    <li class="endpoint-item"><span class="ep-label">T1 Open Doubts Queue:</span> <a class="ep-link" href="/api/support/trainer/doubts/" target="_blank">/api/support/trainer/doubts/</a></li>
                    <li class="endpoint-item"><span class="ep-label">A1 Admin Dashboard:</span> <a class="ep-link" href="/api/operations/admin/dashboard/" target="_blank">/api/operations/admin/dashboard/</a></li>
                    <li class="endpoint-item"><span class="ep-label">A2 Student Management:</span> <a class="ep-link" href="/api/operations/admin/students/" target="_blank">/api/operations/admin/students/</a></li>
                    <li class="endpoint-item"><span class="ep-label">A3 Course Builder:</span> <a class="ep-link" href="/api/operations/admin/course-builder/" target="_blank">/api/operations/admin/course-builder/</a></li>
                    <li class="endpoint-item"><span class="ep-label">Django Admin:</span> <a class="ep-link" href="/admin/" target="_blank">/admin/</a></li>
                </ul>

                <div class="card-header" style="margin-top: 24px;">
                    <div class="card-icon">W</div>
                    <div class="card-title">Public Website (W1 - W4)</div>
                </div>
                <ul class="endpoint-list">
                    <li class="endpoint-item"><span class="ep-label">W1 Home Page:</span> <a class="ep-link" href="/api/operations/public/home/" target="_blank">/api/operations/public/home/</a></li>
                    <li class="endpoint-item"><span class="ep-label">W2 Course Detail (Full Stack):</span> <a class="ep-link" href="/api/courses/full-stack-development/" target="_blank">/api/courses/full-stack-development/</a></li>
                    <li class="endpoint-item"><span class="ep-label">W3 Placements Page:</span> <a class="ep-link" href="/api/operations/public/placements/" target="_blank">/api/operations/public/placements/</a></li>
                    <li class="endpoint-item"><span class="ep-label">W4 Contact & Enquiry:</span> <a class="ep-link" href="/api/operations/public/contact/" target="_blank">/api/operations/public/contact/</a></li>
                    <li class="endpoint-item"><span class="ep-label">Course Catalog:</span> <a class="ep-link" href="/api/courses/" target="_blank">/api/courses/</a></li>
                    <li class="endpoint-item"><span class="ep-label">S18 Current User Profile:</span> <a class="ep-link" href="/api/auth/me/" target="_blank">/api/auth/me/</a></li>
                </ul>
            </div>
        </div>

        <div class="quick-note">
            <strong>💡 Ready for React Frontend:</strong> All endpoints support CORS and return JSON formatted according to the 36-screen Figma/PDF design specifications. Default demo student account is <code>ravi@email.com</code> (password: <code>password123</code>).
        </div>

        <footer>
            Hamotech LMS v1.0 • Built with Django 5.0.3 & Django REST Framework
        </footer>
    </div>
</body>
</html>"""
    return HttpResponse(html)
