"""
Hamotech / NovaLMS Curriculum Document Parser & Ingestion Engine.
Extracts structured course curriculum (Modules -> Topics -> Content -> Code Examples)
from PDF and Word documents (.pdf, .docx, .doc, .txt).
"""

import re
import io
from typing import Dict, Any, List, Optional
import PyPDF2
import docx

COMMON_TECH_KEYWORDS = [
    'Python', 'Django', 'FastAPI', 'Flask', 'JavaScript', 'TypeScript', 'React',
    'Node.js', 'Next.js', 'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'Java', 'Spring Boot',
    'C++', 'C#', '.NET', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Docker', 'Kubernetes',
    'AWS', 'Git', 'GitHub', 'Linux', 'Data Science', 'Machine Learning', 'Pandas', 'NumPy'
]


def extract_raw_text(file_bytes: bytes, filename: str) -> str:
    """Extract raw text from PDF, DOCX, or text file."""
    name_lower = filename.lower()
    text = ""

    if name_lower.endswith('.pdf'):
        try:
            reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
            pages_text = []
            for i, page in enumerate(reader.pages):
                extracted = page.extract_text()
                if extracted:
                    pages_text.append(extracted)
            text = "\n\n".join(pages_text)
        except Exception as e:
            raise ValueError(f"Could not read PDF file: {str(e)}")

    elif name_lower.endswith('.docx') or name_lower.endswith('.doc'):
        try:
            doc = docx.Document(io.BytesIO(file_bytes))
            full_text = []
            for para in doc.paragraphs:
                p_text = para.text.strip()
                if p_text:
                    full_text.append(p_text)
            # Also extract from tables if present
            for table in doc.tables:
                for row in table.rows:
                    row_data = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_data:
                        full_text.append(" | ".join(row_data))
            text = "\n\n".join(full_text)
        except Exception as e:
            # Fallback for plain text if docx parser fails
            try:
                text = file_bytes.decode('utf-8', errors='ignore')
            except Exception:
                raise ValueError(f"Could not read Word document: {str(e)}")

    else:
        # Fallback to UTF-8 / latin-1 text
        try:
            text = file_bytes.decode('utf-8')
        except UnicodeDecodeError:
            text = file_bytes.decode('latin-1', errors='ignore')

    return text.strip()


def detect_code_blocks(lines: List[str]) -> List[Dict[str, str]]:
    """Detect code snippets and programming examples in a list of lines."""
    examples = []
    current_code = []
    current_title = "Code Example"
    in_code = False

    code_indicators = (
        'def ', 'class ', 'import ', 'from ', 'print(', 'var ', 'const ', 'let ',
        'if __name__', 'return ', 'for ', 'while ', 'SELECT ', 'INSERT ', 'UPDATE ',
        'public class', 'System.out', 'console.log'
    )

    for line in lines:
        stripped = line.strip()
        is_code_marker = stripped.startswith('```') or re.match(r'^(example|sample code|program|code snippet)[:\s-]', stripped, re.I)

        if is_code_marker:
            if current_code:
                examples.append({
                    "title": current_title,
                    "code": "\n".join(current_code).strip(),
                    "explanation": f"Implementation example for {current_title}"
                })
                current_code = []
            match = re.search(r'^(?:example|sample code|program|code snippet)[:\s-]*(.*)', stripped, re.I)
            current_title = match.group(1).strip() if (match and match.group(1).strip()) else "Code Example"
            in_code = True
            continue

        if stripped.startswith('```'):
            in_code = not in_code
            continue

        if in_code:
            current_code.append(line)
        elif any(stripped.startswith(ind) for ind in code_indicators) or (line.startswith('    ') and stripped):
            current_code.append(line)
        else:
            if current_code and len(current_code) >= 2:
                examples.append({
                    "title": current_title,
                    "code": "\n".join(current_code).strip(),
                    "explanation": f"Implementation example for {current_title}"
                })
                current_code = []
                current_title = "Code Example"

    if current_code and len(current_code) >= 2:
        examples.append({
            "title": current_title,
            "code": "\n".join(current_code).strip(),
            "explanation": f"Implementation example for {current_title}"
        })

    return examples


def parse_curriculum_text(text: str, filename: str = "") -> Dict[str, Any]:
    """
    Intelligently extracts Course, Modules, Topics, Explanations, and Examples
    from raw text.
    """
    lines = [l.rstrip() for l in text.split('\n')]
    non_empty_lines = [l.strip() for l in lines if l.strip()]

    if not non_empty_lines:
        raise ValueError("The uploaded document contains no readable text.")

    # 1. Detect Course Title
    detected_title = ""
    # Look for "Course:", "Syllabus:", or the first prominent title line
    for line in non_empty_lines[:15]:
        match = re.search(r'^(?:course(?:\s+title)?|curriculum|syllabus)[:\s-]+(.*)$', line, re.I)
        if match and len(match.group(1).strip()) > 2:
            detected_title = match.group(1).strip()
            break

    if not detected_title:
        # Use first meaningful non-empty line (short enough to be a title)
        for line in non_empty_lines[:5]:
            clean = re.sub(r'^[#*_\-\s]+', '', line).strip()
            if 3 <= len(clean) <= 90 and not re.match(r'^(module|chapter|unit)\b', clean, re.I):
                detected_title = clean
                break

    if not detected_title:
        base_name = re.sub(r'\.[^.]+$', '', filename).replace('_', ' ').replace('-', ' ').strip()
        detected_title = base_name.title() if base_name else "New Imported Course"

    # 2. Detect Tools Learned
    detected_tools = []
    text_sample = text[:5000]
    for tech in COMMON_TECH_KEYWORDS:
        if re.search(r'\b' + re.escape(tech) + r'\b', text_sample, re.I):
            detected_tools.append(tech)
    if not detected_tools:
        detected_tools = ['Python', 'Git', 'VS Code']

    # 3. Detect Course Category
    category = "Software Development"
    if any(k in detected_title.lower() for k in ['full stack', 'web dev', 'frontend', 'backend', 'django', 'react']):
        category = "Full Stack Web Development"
    elif any(k in detected_title.lower() for k in ['data science', 'ai', 'machine learning', 'ml', 'deep learning']):
        category = "Data Science & AI"
    elif any(k in detected_title.lower() for k in ['cloud', 'devops', 'aws', 'docker', 'kubernetes']):
        category = "Cloud & DevOps"
    elif any(k in detected_title.lower() for k in ['testing', 'qa', 'automation', 'selenium']):
        category = "Software Testing"

    # 4. Detect Modules & Topics
    # Patterns for modules:
    # "Module 1: ...", "Unit 1: ...", "Chapter 1: ...", "1. Python Fundamentals"
    module_pattern = re.compile(
        r'^(?:(?:module|unit|chapter|part)\s*(\d+)[:\s.-]*(.*)|(\d+)\.\s+([A-Z][^.\n]+))$',
        re.I
    )

    # Patterns for topics:
    # "Topic 1.1: ...", "1.1 Variables", "Day 1: ...", "- Topic: ...", "* Topic: ..."
    topic_pattern = re.compile(
        r'^(?:(?:topic|session|day|lesson)\s*([\d.]+)?[:\s.-]*(.*)|(\d+\.\d+)[:\s.-]+(.*)|[-*•]\s+(?:topic:\s*)?(.*))$',
        re.I
    )

    modules_extracted: List[Dict[str, Any]] = []
    current_module: Optional[Dict[str, Any]] = None
    current_topic: Optional[Dict[str, Any]] = None
    topic_content_lines: List[str] = []

    def finalize_topic():
        nonlocal current_topic, topic_content_lines
        if current_topic is not None:
            raw_content = "\n".join(topic_content_lines).strip()
            # Extract code blocks from content
            detected_examples = detect_code_blocks(topic_content_lines)
            
            # Clean explanation text (excluding code markers)
            clean_paragraphs = [
                p.strip() for p in raw_content.split('\n\n')
                if p.strip() and not p.strip().startswith(('```', 'def ', 'class ', 'import ', 'print('))
            ]
            explanation = " ".join(clean_paragraphs[:3]) if clean_paragraphs else f"Core concepts and implementation of {current_topic['name']}."

            current_topic['summary'] = (clean_paragraphs[0] if clean_paragraphs else explanation)[:250]
            current_topic['content'] = explanation
            current_topic['code_examples'] = detected_examples
            current_topic['exercises'] = [
                {
                    "title": f"Practice: {current_topic['name']}",
                    "prompt": f"Write a complete solution applying {current_topic['name']}.",
                    "starter_code": (detected_examples[0]['code'] if detected_examples else "# Write your solution here\n"),
                    "sample_output": "Expected valid execution output."
                }
            ]
            topic_content_lines = []
            current_topic = None

    def finalize_module():
        nonlocal current_module
        finalize_topic()
        if current_module is not None:
            if not current_module['topics']:
                # Ensure at least one default topic exists
                current_module['topics'].append({
                    "order_number": 1,
                    "name": f"{current_module['name']} - Core Concepts",
                    "summary": f"Key concepts and hands-on exercises for {current_module['name']}.",
                    "content": f"Master the practical fundamentals of {current_module['name']}.",
                    "code_examples": [],
                    "exercises": []
                })
            modules_extracted.append(current_module)
            current_module = None

    for line in lines:
        stripped = line.strip()
        if not stripped:
            if current_topic:
                topic_content_lines.append("")
            continue

        # Check for Module header
        mod_match = module_pattern.match(stripped)
        if mod_match:
            mod_num = mod_match.group(1) or mod_match.group(3)
            mod_name = (mod_match.group(2) or mod_match.group(4) or f"Module {len(modules_extracted) + 1}").strip()
            
            # Prevent false positives on short words or non-titles
            if len(mod_name) >= 2:
                finalize_module()
                seq = int(mod_num) if mod_num and mod_num.isdigit() else (len(modules_extracted) + 1)
                clean_title = re.sub(r'^(?:Module\s*\d+[\s·:.-]*)+', '', mod_name, flags=re.I).strip() or mod_name
                current_module = {
                    "sequence_number": seq,
                    "name": clean_title,
                    "description": f"Comprehensive learning unit covering {clean_title}.",
                    "pass_mark": 70,
                    "topics": []
                }
                continue

        # Check for Topic header
        top_match = topic_pattern.match(stripped)
        if top_match and current_module is not None:
            top_name = (top_match.group(2) or top_match.group(4) or top_match.group(5) or "").strip()
            # Ensure it is reasonably short to be a heading (not a long paragraph)
            if 3 <= len(top_name) <= 120 and not top_name.lower().startswith(('output:', 'note:', 'example:')):
                finalize_topic()
                order = len(current_module['topics']) + 1
                current_topic = {
                    "order_number": order,
                    "name": top_name,
                    "summary": "",
                    "content": "",
                    "code_examples": [],
                    "exercises": []
                }
                current_module['topics'].append(current_topic)
                continue

        # Accumulate content inside active topic
        if current_topic is not None:
            topic_content_lines.append(line)
        elif current_module is not None:
            # If line is before any topic, it's module description
            if len(current_module['description']) < 300:
                current_module['description'] = (current_module['description'] + " " + stripped).strip()

    finalize_module()

    # Fallback if no explicit "Module" headers were found in the document:
    # Auto-generate a clean 4-module curriculum by partitioning headings / sections
    if not modules_extracted:
        modules_extracted = _auto_structure_unformatted_text(lines, detected_title)

    # Calculate summary metrics
    total_topics = sum(len(m.get('topics', [])) for m in modules_extracted)
    total_examples = sum(
        sum(len(t.get('code_examples', [])) for t in m.get('topics', []))
        for m in modules_extracted
    )

    return {
        "course_title": detected_title,
        "category": category,
        "description": f"Master {detected_title} with comprehensive curriculum, guided code examples, and practical assignments.",
        "duration_text": "4 months",
        "fee_amount": 25000,
        "tools_learned": detected_tools,
        "modules": modules_extracted,
        "stats": {
            "total_modules": len(modules_extracted),
            "total_topics": total_topics,
            "total_examples": total_examples,
            "filename": filename
        }
    }


def _auto_structure_unformatted_text(lines: List[str], course_title: str) -> List[Dict[str, Any]]:
    """Partitions general document text into a structured 4-module curriculum."""
    chunks = [l.strip() for l in lines if l.strip() and len(l.strip()) >= 5]
    if not chunks:
        chunks = [f"{course_title} Fundamentals", "Core Implementation", "Advanced Applications", "Capstone Project"]

    module_names = [
        f"Module 1 · {course_title} Fundamentals & Syntax",
        f"Module 2 · Core Data Structures & Logic",
        f"Module 3 · Advanced Architectures & Real-world Practice",
        f"Module 4 · Capstone Project & Production Deployment"
    ]

    chunk_size = max(1, len(chunks) // 4)
    modules = []

    for i, mod_name in enumerate(module_names, 1):
        start = (i - 1) * chunk_size
        end = start + chunk_size if i < 4 else len(chunks)
        mod_chunks = chunks[start:end]

        topics = []
        for top_idx, item in enumerate(mod_chunks[:5], 1):
            clean_item = re.sub(r'^[#*_\-\d\s.:]+', '', item).strip()
            topic_title = (clean_item[:60] if len(clean_item) > 60 else clean_item) or f"Topic {i}.{top_idx}"
            topics.append({
                "order_number": top_idx,
                "name": topic_title,
                "summary": f"Key concepts and practical implementation for {topic_title}.",
                "content": item,
                "code_examples": [
                    {
                        "title": f"Example: {topic_title}",
                        "code": f"# Sample code for {topic_title}\nprint('Executing {topic_title}')\n",
                        "explanation": f"Demonstrates fundamental syntax and logic for {topic_title}."
                    }
                ],
                "exercises": [
                    {
                        "title": f"Exercise {top_idx} · {topic_title}",
                        "prompt": f"Write code to implement and test {topic_title}.",
                        "starter_code": f"# Complete the implementation for {topic_title}\n",
                        "sample_output": "Success"
                    }
                ]
            })

        if not topics:
            topics = [{
                "order_number": 1,
                "name": f"{mod_name} Overview",
                "summary": "Core foundational concepts and hands-on exercises.",
                "content": f"Practical mastery of {mod_name}.",
                "code_examples": [],
                "exercises": []
            }]

        modules.append({
            "sequence_number": i,
            "name": mod_name,
            "description": f"Mastery module {i} focused on {mod_name}.",
            "pass_mark": 70,
            "topics": topics
        })

    return modules


def dump_curriculum_to_database(
    data: Dict[str, Any],
    course_id: Optional[int] = None,
    assigned_instructor_id: Optional[int] = None,
    user: Optional[Any] = None,
    publish_immediately: bool = True
) -> Dict[str, Any]:
    """
    Saves parsed curriculum into database models:
    Course, Module, Topic, LocalizedLesson, RealUseCase, PracticeExercise.
    """
    from courses.models import Course, Module, Topic, LocalizedLesson, RealUseCase
    from learning.models import PracticeExercise
    from accounts.models import User
    from django.db import transaction

    with transaction.atomic():
        title = (data.get('course_title') or 'New Imported Course').strip()
        slug_base = re.sub(r'[^a-zA-Z0-9]+', '-', title.lower()).strip('-')
        description = data.get('description', f"Comprehensive course on {title}.").strip()
        category = data.get('category', 'Software Development').strip()
        duration_text = data.get('duration_text', '4 months').strip()
        fee_amount = data.get('fee_amount', 25000.00)
        tools_learned = data.get('tools_learned', ['Python', 'Git'])
        icon_letter = (title[:1].upper() if title else 'C')[:5]

        instructor = None
        if assigned_instructor_id:
            instructor = User.objects.filter(id=assigned_instructor_id, role='TRAINER').first()
        elif user and getattr(user, 'role', None) == 'TRAINER':
            instructor = user

        if course_id:
            course = Course.objects.filter(id=course_id).first()
            if not course:
                raise ValueError(f"Course with ID {course_id} not found.")
            if title:
                course.title = title
            if description:
                course.description = description
            if category:
                course.category = category
            if tools_learned:
                course.tools_learned = tools_learned
            if instructor:
                course.assigned_instructor = instructor
                course.trainer_name = instructor.full_name
                course.trainer_experience = instructor.experience or '10+ years'
            course.save()
        else:
            # Generate unique slug
            unique_slug = slug_base
            counter = 1
            while Course.objects.filter(slug=unique_slug).exists():
                unique_slug = f"{slug_base}-{counter}"
                counter += 1

            course = Course.objects.create(
                title=title,
                slug=unique_slug,
                description=description,
                category=category,
                duration_text=duration_text,
                fee_amount=fee_amount,
                tools_learned=tools_learned,
                assigned_instructor=instructor,
                trainer_name=instructor.full_name if instructor else "Arun Kumar",
                trainer_experience=instructor.experience if (instructor and instructor.experience) else "10+ years experience",
                icon_letter=icon_letter,
                is_active=True,
                is_popular=True
            )

        modules_input = data.get('modules', [])
        # Remove modules with higher sequence if replacing
        Module.objects.filter(course=course, sequence_number__gt=len(modules_input)).delete()

        created_modules = 0
        created_topics = 0
        created_lessons = 0
        created_exercises = 0

        content_status_val = 'published' if publish_immediately else 'draft'

        for mod_idx, mod_data in enumerate(modules_input, 1):
            mod_seq = mod_data.get('sequence_number', mod_idx)
            mod_name = (mod_data.get('name') or f"Module {mod_idx}").strip()
            mod_desc = (mod_data.get('description') or f"Module {mod_idx} syllabus and practical lessons.").strip()
            pass_mark = mod_data.get('pass_mark', 70)

            mod_obj, _ = Module.objects.update_or_create(
                course=course,
                sequence_number=mod_seq,
                defaults={
                    "name": mod_name,
                    "description": mod_desc,
                    "pass_mark": pass_mark,
                    "is_required": True
                }
            )
            created_modules += 1

            topics_input = mod_data.get('topics', [])
            Topic.objects.filter(module=mod_obj, order_number__gt=len(topics_input)).delete()

            for top_idx, top_data in enumerate(topics_input, 1):
                top_order = top_data.get('order_number', top_idx)
                top_name = (top_data.get('name') or f"Topic {top_idx}").strip()
                top_summary = (top_data.get('summary') or f"Core learning outcomes for {top_name}.").strip()
                top_content = (top_data.get('content') or top_summary).strip()

                top_obj, _ = Topic.objects.update_or_create(
                    module=mod_obj,
                    order_number=top_order,
                    defaults={
                        "name": top_name,
                        "summary": top_summary,
                        "expected_outcomes": top_content[:500],
                        "content_status": content_status_val,
                        "is_mandatory": True
                    }
                )
                created_topics += 1

                # Code examples
                code_examples = top_data.get('code_examples', [])
                first_code = code_examples[0]['code'] if code_examples else f"# Sample code for {top_name}\nprint('Executing {top_name}')\n"
                explanation = code_examples[0].get('explanation', '') if code_examples else top_summary

                # Create or update English LocalizedLesson
                LocalizedLesson.objects.update_or_create(
                    topic=top_obj,
                    language_code='en',
                    defaults={
                        "title": top_name,
                        "what_and_why": top_content or f"Mastering {top_name} is essential for writing reliable applications.",
                        "syntax_sample": first_code,
                        "line_by_line_explanation": explanation,
                        "common_mistakes": "Ensure correct indentation and proper identifier naming conventions."
                    }
                )
                created_lessons += 1

                # Auto-generate multilingual explanations (Telugu, Tamil, Melayu)
                try:
                    from courses.translation_service import auto_generate_multilingual_lessons_for_topic
                    auto_generate_multilingual_lessons_for_topic(top_obj)
                except Exception:
                    pass

                # Create RealUseCase if code example exists
                if code_examples:
                    RealUseCase.objects.update_or_create(
                        topic=top_obj,
                        defaults={
                            "feature_name": f"Production application for {top_name}",
                            "project_context": f"Applied implementation in real-world software modules.",
                            "input_description": "Standard user parameters or system inputs.",
                            "business_logic": explanation or f"Executes logic for {top_name}.",
                            "output_description": "Successful processed response.",
                            "sample_code": first_code
                        }
                    )

                # Create Practice Exercises
                exercises_input = top_data.get('exercises', [])
                if not exercises_input and code_examples:
                    exercises_input = [{
                        "title": f"Program 1 · {top_name} Practice",
                        "prompt": f"Write a working Python script demonstrating {top_name}.",
                        "starter_code": first_code,
                        "sample_output": "Success"
                    }]

                for ex_idx, ex_data in enumerate(exercises_input, 1):
                    PracticeExercise.objects.update_or_create(
                        topic=top_obj,
                        sequence_number=ex_idx,
                        defaults={
                            "title": ex_data.get('title', f"Exercise {ex_idx}"),
                            "prompt": ex_data.get('prompt', f"Implement solution for {top_name}."),
                            "starter_code": ex_data.get('starter_code', first_code),
                            "sample_input": ex_data.get('sample_input', ''),
                            "sample_output": ex_data.get('sample_output', 'Expected output'),
                            "difficulty": 'beginner' if ex_idx <= 2 else 'intermediate'
                        }
                    )
                    created_exercises += 1

        return {
            "message": "Curriculum dumped successfully into LMS database.",
            "course_id": course.id,
            "title": course.title,
            "slug": course.slug,
            "modules_count": created_modules,
            "topics_count": created_topics,
            "lessons_count": created_lessons,
            "exercises_count": created_exercises
        }


def clean_document_text(text: str) -> str:
    """Cleans repeated headers, footers, page numbers, and bullet symbols."""
    lines = []
    hf_pattern = re.compile(
        r'^(?:'
        r'.*\|\s*MODULE\s*\d+.*'
        r'|MODULE\s*\d+\s*\|\s*.*'
        r'|HAMOTECH\s+LMS.*'
        r'|Page\s+\d+\s+of\s+\d+'
        r'|\d+\s*\|\s*Page'
        r'|^\s*\d+\s*$'
        r')$',
        re.I
    )
    for l in text.split('\n'):
        s = l.strip()
        if hf_pattern.match(s):
            continue
        lines.append(l)
    return '\n'.join(lines)


def split_document_into_sections(text: str) -> List[Dict[str, Any]]:
    """Splits raw text into heading-based sections with outline/TOC detection."""
    cleaned = clean_document_text(text)
    lines = [l.rstrip() for l in cleaned.split('\n')]
    sections: List[Dict[str, Any]] = []

    current_title = "Overview & Introduction"
    current_lines: List[str] = []

    bullet_chars = ('\x7f', '\u2022', '\u25cf', '\u2023', '\u25aa', '\u25cb', '\uf0b7', '-', '*', '•')

    header_pattern = re.compile(
        r'^(?:'
        r'(\d+)[\.\:\)\-]\s*(.+)'  # 1. Title or 1) Title
        r'|(\d+\.\d+)[\.\:\)\-]?\s*(.+)'  # 1.1 Title
        r'|(?:topic|section|chapter|lesson|unit)\s*([\d.]+)?[:\s.-]*(.+)'
        r'|#+\s*(.+)'
        r'|([A-Z][A-Za-z0-9\s,&/\-\'\?]{3,75}[\?:]?)'  # Title line
        r')$',
        re.I
    )

    code_indicators = ('def ', 'class ', 'import ', 'from ', 'print(', 'var ', 'const ', 'let ', 'return ', 'for ', 'while ', 'if ')

    for line in lines:
        stripped = line.strip()
        if not stripped:
            if current_lines:
                current_lines.append("")
            continue

        is_bullet = stripped.startswith(bullet_chars)
        is_header = False
        title_candidate = ""

        # Bullet lines or code lines are not headers
        if not is_bullet and not stripped.startswith(code_indicators) and not stripped.startswith(('```', 'http://', 'https://')):
            m = header_pattern.match(stripped)
            if m:
                cand = (m.group(2) or m.group(4) or m.group(6) or m.group(7) or m.group(8) or stripped).strip().rstrip(':')
                if len(cand) >= 3 and not re.match(r'^(output|example|sample code|note|hint|exercise|solution)\b', cand, re.I):
                    is_header = True
                    title_candidate = cand

        if is_header:
            if current_lines:
                raw_text = "\n".join(current_lines).strip()
                if raw_text:
                    is_outline = bool(re.search(r'(?:topics\s+covered|table\s+of\s+contents|outline|syllabus|learning\s+objectives)', current_title, re.I))
                    short_lines = [l.strip() for l in current_lines if l.strip()]
                    if len(short_lines) >= 3 and all(len(l) < 55 for l in short_lines):
                        is_outline = True

                    sections.append({
                        "title": current_title,
                        "lines": current_lines,
                        "raw_text": raw_text,
                        "is_outline": is_outline
                    })
            current_title = stripped.lstrip('#').strip().rstrip(':')
            current_lines = []
        else:
            current_lines.append(line)

    if current_lines:
        raw_text = "\n".join(current_lines).strip()
        if raw_text:
            is_outline = bool(re.search(r'(?:topics\s+covered|table\s+of\s+contents|outline|syllabus|learning\s+objectives)', current_title, re.I))
            sections.append({
                "title": current_title,
                "lines": current_lines,
                "raw_text": raw_text,
                "is_outline": is_outline
            })

    return sections


def match_document_to_course_topics(text: str, course_id: int, filename: str = "") -> Dict[str, Any]:
    """
    Matches document sections to existing topics in an LMS course,
    extracting specific content, syntax examples, line explanations, and exercises for each topic.
    """
    from courses.models import Course, Topic

    course = Course.objects.filter(id=course_id).first()
    if not course:
        raise ValueError(f"Course with ID {course_id} does not exist.")

    existing_topics = Topic.objects.filter(module__course=course).select_related('module').order_by('module__sequence_number', 'order_number')
    if not existing_topics.exists():
        raise ValueError(f"Course '{course.title}' has no syllabus topics yet. Please add topics to the course first.")

    sections = split_document_into_sections(text)

    stop_words = {'and', 'or', 'the', 'in', 'of', 'for', 'with', 'to', 'a', 'an', 'is', 'by', 'as', 'on'}

    matched_results = []

    for topic in existing_topics:
        order_str = f"{topic.module.sequence_number}.{topic.order_number}"
        clean_topic_name = topic.name.lower()
        topic_words = set(re.findall(r'\w+', clean_topic_name)) - stop_words

        best_section = None
        best_score = 0.0

        for sec in sections:
            sec_title_lower = sec['title'].lower()
            score = 0.0

            # Never match Table of Contents or Outline sections as topic lesson content
            if sec.get('is_outline'):
                score -= 80.0

            # 1. Exact or partial order match (e.g., "1.1")
            if order_str in sec_title_lower or f"topic {order_str}" in sec_title_lower:
                score += 65.0
            elif re.search(r'^\s*' + str(topic.order_number) + r'[\.\:\)\-]\s*', sec_title_lower):
                score += 55.0
            elif f"topic {topic.order_number}" in sec_title_lower:
                score += 50.0

            # 2. Word overlap between topic title and section title
            sec_words = set(re.findall(r'\w+', sec_title_lower)) - stop_words
            if topic_words and sec_words:
                overlap = topic_words.intersection(sec_words)
                score += (len(overlap) / len(topic_words)) * 45.0

            # 3. Content substance bonus: prefer sections with real explanation and code!
            if len(sec.get('raw_text', '')) > 60:
                score += 15.0
            if detect_code_blocks(sec.get('lines', [])):
                score += 20.0

            # 4. Keyword scan in body text if title score was low
            if score < 40.0 and topic_words:
                body_words = set(re.findall(r'\w+', sec['raw_text'][:1500].lower()))
                body_overlap = topic_words.intersection(body_words)
                score += (len(body_overlap) / len(topic_words)) * 25.0

            if score > best_score:
                best_score = score
                best_section = sec

        is_matched = best_score >= 25.0 and best_section is not None

        if is_matched:
            sec_lines = best_section['lines']
            code_blocks = detect_code_blocks(sec_lines)

            raw_paragraphs = [
                p.strip() for p in best_section['raw_text'].split('\n\n')
                if p.strip() and not p.strip().startswith(('```', 'def ', 'class ', 'import ', 'print(', 'var ', 'const '))
            ]

            # Filter out pure bullet-list blocks
            clean_paragraphs = []
            for p in raw_paragraphs:
                cleaned_p = re.sub(r'[\x7f\u2022\u25cf\u2023\u25aa\u25cb\uf0b7]', '', p).strip()
                bullet_count = len(re.findall(r'(?:^|\n)\s*[-*•\x7f]', p))
                if bullet_count >= 3 and len(cleaned_p) < 180:
                    continue
                if len(cleaned_p) > 15:
                    clean_paragraphs.append(cleaned_p)

            summary = (clean_paragraphs[0] if clean_paragraphs else f"Notes and hands-on exercises for {topic.name}.")[:250]
            what_and_why = "\n\n".join(clean_paragraphs[:4]) if clean_paragraphs else f"Mastering {topic.name} is a fundamental skill in this course."
            first_code = code_blocks[0]['code'] if code_blocks else f"# Sample code for {topic.name}\nprint('Executing {topic.name}')\n"
            first_explanation = code_blocks[0].get('explanation', '') if code_blocks else f"Code implementation demonstrating {topic.name}."

            matched_results.append({
                "topic_id": topic.id,
                "module_id": topic.module.id,
                "module_number": topic.module.sequence_number,
                "module_name": topic.module.name,
                "order_number": topic.order_number,
                "order_display": order_str,
                "topic_name": topic.name,
                "current_status": topic.content_status,
                "matched": True,
                "match_confidence": int(round(best_score)),
                "matched_section_title": best_section['title'],
                "extracted_content": {
                    "summary": summary,
                    "what_and_why": what_and_why,
                    "syntax_sample": first_code,
                    "line_by_line_explanation": first_explanation,
                    "common_mistakes": f"Ensure correct indentation and avoid reserved syntax errors when working with {topic.name}.",
                    "code_examples": code_blocks,
                    "exercises": [
                        {
                            "title": f"Practice: {topic.name}",
                            "prompt": f"Write a complete Python script demonstrating {topic.name}.",
                            "starter_code": first_code,
                            "sample_output": "Expected valid execution output."
                        }
                    ]
                }
            })
        else:
            # Not found in document
            matched_results.append({
                "topic_id": topic.id,
                "module_id": topic.module.id,
                "module_number": topic.module.sequence_number,
                "module_name": topic.module.name,
                "order_number": topic.order_number,
                "order_display": order_str,
                "topic_name": topic.name,
                "current_status": topic.content_status,
                "matched": False,
                "match_confidence": 0,
                "matched_section_title": "Not found in uploaded document",
                "extracted_content": None
            })

    matched_count = sum(1 for m in matched_results if m['matched'])

    # Also list all available topics for manual remapping
    all_topics_options = [
        {
            "id": t.id,
            "order_display": f"{t.module.sequence_number}.{t.order_number}",
            "name": t.name,
            "module_name": t.module.name
        }
        for t in existing_topics
    ]

    return {
        "course_id": course.id,
        "course_title": course.title,
        "total_course_topics": len(existing_topics),
        "matched_topics_count": matched_count,
        "filename": filename,
        "matched_topics": matched_results,
        "available_topics": all_topics_options
    }


def apply_topics_content_updates(course_id: int, updates: List[Dict[str, Any]], user: Optional[Any] = None) -> Dict[str, Any]:
    """
    Applies extracted document content to specific topics in the course:
    Updates Topic status to 'published', updates LocalizedLesson (en), RealUseCase, and PracticeExercise.
    """
    from courses.models import Course, Topic, LocalizedLesson, RealUseCase
    from learning.models import PracticeExercise
    from django.db import transaction

    course = Course.objects.filter(id=course_id).first()
    if not course:
        raise ValueError(f"Course with ID {course_id} not found.")

    updated_count = 0
    topics_to_translate = []

    with transaction.atomic():
        for item in updates:
            topic_id = item.get('topic_id')
            if not topic_id:
                continue

            topic = Topic.objects.filter(id=topic_id, module__course=course).first()
            if not topic:
                continue

            content = item.get('content') or item.get('extracted_content') or {}
            summary = (content.get('summary') or topic.summary or f"Lesson notes for {topic.name}.").strip()
            what_and_why = (content.get('what_and_why') or summary).strip()
            syntax_sample = (content.get('syntax_sample') or f"# {topic.name}\nprint('Ready')\n").strip()
            line_explanation = (content.get('line_by_line_explanation') or '').strip()
            common_mistakes = (content.get('common_mistakes') or '').strip()

            # 1. Update Topic status to published
            topic.content_status = 'published'
            topic.summary = summary[:500]
            topic.save()

            # 2. Update or Create English LocalizedLesson
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='en',
                defaults={
                    "title": topic.name,
                    "what_and_why": what_and_why,
                    "syntax_sample": syntax_sample,
                    "line_by_line_explanation": line_explanation,
                    "common_mistakes": common_mistakes or f"Ensure proper syntax formatting and valid variable naming."
                }
            )

            # 3. Update or Create RealUseCase
            RealUseCase.objects.update_or_create(
                topic=topic,
                defaults={
                    "feature_name": f"Practical Application: {topic.name}",
                    "project_context": summary,
                    "input_description": "Standard runtime parameters.",
                    "business_logic": line_explanation or f"Implements core algorithm for {topic.name}.",
                    "output_description": "Expected console output.",
                    "sample_code": syntax_sample
                }
            )

            # 4. Update or Create Practice Exercises
            exercises = content.get('exercises', [])
            if not exercises and syntax_sample:
                exercises = [{
                    "title": f"Exercise: {topic.name}",
                    "prompt": f"Write code to implement and test {topic.name}.",
                    "starter_code": syntax_sample,
                    "sample_output": "Expected output"
                }]

            for ex_idx, ex in enumerate(exercises[:5], 1):
                PracticeExercise.objects.update_or_create(
                    topic=topic,
                    sequence_number=ex_idx,
                    defaults={
                        "title": ex.get('title', f"Program {ex_idx} · {topic.name}"),
                        "prompt": ex.get('prompt', f"Apply {topic.name} to solve the problem."),
                        "starter_code": ex.get('starter_code', syntax_sample),
                        "sample_input": ex.get('sample_input', ''),
                        "sample_output": ex.get('sample_output', 'Success'),
                        "difficulty": 'beginner' if ex_idx <= 2 else 'intermediate'
                    }
                )

            # Rebuild structured modular content_blocks from updated notes & exercises
            from courses.views import build_blocks_from_localized_lesson
            built_blocks = build_blocks_from_localized_lesson(topic, 'en')
            if built_blocks:
                topic.content_blocks = built_blocks
                topic.lesson_title = topic.name
                topic.notes_text = what_and_why
                topic.save()
                LocalizedLesson.objects.filter(topic=topic, language_code='en').update(
                    content_blocks=built_blocks
                )
            topics_to_translate.append(topic.id)

            updated_count += 1

    try:
        from courses.translation_service import schedule_multilingual_generation
        for tid in topics_to_translate:
            t_obj = Topic.objects.filter(id=tid).first()
            if t_obj:
                schedule_multilingual_generation(t_obj)
    except Exception:
        pass

    return {
        "message": f"Successfully updated content for {updated_count} topics in '{course.title}'.",
        "course_id": course.id,
        "title": course.title,
        "updated_topics_count": updated_count
    }


def match_or_extract_module_content(text: str, module_id: int, filename: str = "") -> Dict[str, Any]:
    """
    Module-Wise Content Ingestion Engine:
    Parses an uploaded document specifically for a single module.
    - If the module already has topics: Matches sections to existing topics in the module and extracts notes/code/exercises.
    - If the module has 0 topics: Extracts sections directly as new topics for this module.
    - Also discovers any unmapped substantive sections as new topics to add to the module.
    """
    from courses.models import Module, Topic

    module = Module.objects.select_related('course').filter(id=module_id).first()
    if not module:
        raise ValueError(f"Module with ID {module_id} does not exist.")

    course = module.course
    existing_topics = list(module.topics.all().order_by('order_number'))
    sections = split_document_into_sections(text)

    # Filter out empty sections
    clean_sections = []
    for sec in sections:
        raw = sec.get('raw_text', '').strip()
        if raw or detect_code_blocks(sec.get('lines', [])):
            clean_sections.append(sec)

    if not clean_sections:
        clean_sections = [{
            "title": module.name,
            "lines": [l for l in text.split('\n') if l.strip()],
            "raw_text": text.strip()
        }]

    stop_words = {'and', 'or', 'the', 'in', 'of', 'for', 'with', 'to', 'a', 'an', 'is', 'by', 'as', 'on', 'python', 'module', 'chapter'}
    matched_results = []
    used_section_indices = set()

    if existing_topics:
        # Match against existing topics in this module
        for topic in existing_topics:
            order_full = f"{module.sequence_number}.{topic.order_number}"
            clean_topic_name = topic.name.lower()
            topic_words = set(re.findall(r'\w+', clean_topic_name)) - stop_words

            best_sec_idx = None
            best_score = 0.0

            for s_idx, sec in enumerate(clean_sections):
                sec_title_lower = sec['title'].lower()
                score = 0.0

                # Never match Table of Contents or Outline sections as topic lesson content
                if sec.get('is_outline'):
                    score -= 80.0

                # 1. Exact or partial order match (e.g., "1.1" or "Topic 1" or "1.")
                if order_full in sec_title_lower or f"topic {order_full}" in sec_title_lower:
                    score += 65.0
                elif re.search(r'^\s*' + str(topic.order_number) + r'[\.\:\)\-]\s*', sec_title_lower):
                    score += 55.0
                elif f"topic {topic.order_number}" in sec_title_lower:
                    score += 50.0

                # 2. Word overlap between topic title and section title
                sec_words = set(re.findall(r'\w+', sec_title_lower)) - stop_words
                if topic_words and sec_words:
                    overlap = topic_words.intersection(sec_words)
                    score += (len(overlap) / len(topic_words)) * 45.0

                # 3. Content substance bonus: prefer sections with real explanation and code!
                if len(sec.get('raw_text', '')) > 60:
                    score += 15.0
                if detect_code_blocks(sec.get('lines', [])):
                    score += 20.0

                if score > best_score:
                    best_score = score
                    best_sec_idx = s_idx

            is_matched = best_score >= 25.0 and best_sec_idx is not None

            if is_matched:
                used_section_indices.add(best_sec_idx)
                best_section = clean_sections[best_sec_idx]
                sec_lines = best_section['lines']
                code_blocks = detect_code_blocks(sec_lines)

                raw_paragraphs = [
                    p.strip() for p in best_section['raw_text'].split('\n\n')
                    if p.strip() and not p.strip().startswith(('```', 'def ', 'class ', 'import ', 'print(', 'var ', 'const '))
                ]

                # Filter out pure bullet-list blocks
                clean_paragraphs = []
                for p in raw_paragraphs:
                    cleaned_p = re.sub(r'[\x7f\u2022\u25cf\u2023\u25aa\u25cb\uf0b7]', '', p).strip()
                    bullet_count = len(re.findall(r'(?:^|\n)\s*[-*•\x7f]', p))
                    if bullet_count >= 3 and len(cleaned_p) < 180:
                        continue
                    if len(cleaned_p) > 15:
                        clean_paragraphs.append(cleaned_p)

                summary = (clean_paragraphs[0] if clean_paragraphs else f"Core principles, syntax examples, and hands-on exercises for {topic.name}.")[:250]
                what_and_why = "\n\n".join(clean_paragraphs[:4]) if clean_paragraphs else f"Mastering {topic.name} is a key concept in {module.name}."
                first_code = code_blocks[0]['code'] if code_blocks else f"# Sample code for {topic.name}\nprint('Demonstrating {topic.name}')\n"
                first_explanation = code_blocks[0].get('explanation', '') if code_blocks else f"Implementation example for {topic.name}."

                matched_results.append({
                    "topic_id": topic.id,
                    "module_id": module.id,
                    "order_number": topic.order_number,
                    "order_display": order_full,
                    "topic_name": topic.name,
                    "current_status": topic.content_status,
                    "is_new_topic": False,
                    "matched": True,
                    "match_confidence": min(100, int(round(best_score))),
                    "matched_section_title": best_section['title'],
                    "extracted_content": {
                        "summary": summary,
                        "what_and_why": what_and_why,
                        "syntax_sample": first_code,
                        "line_by_line_explanation": first_explanation,
                        "common_mistakes": f"Ensure correct syntax structure and valid naming when writing {topic.name}.",
                        "code_examples": code_blocks,
                        "exercises": [
                            {
                                "title": f"Practice: {topic.name}",
                                "prompt": f"Write a complete solution applying {topic.name}.",
                                "starter_code": first_code,
                                "sample_output": "Expected valid execution output."
                            }
                        ]
                    }
                })
            else:
                # Not matched in uploaded module document
                matched_results.append({
                    "topic_id": topic.id,
                    "module_id": module.id,
                    "order_number": topic.order_number,
                    "order_display": order_full,
                    "topic_name": topic.name,
                    "current_status": topic.content_status,
                    "is_new_topic": False,
                    "matched": False,
                    "match_confidence": 0,
                    "matched_section_title": "Not found in uploaded module document",
                    "extracted_content": None
                })

        # Also check unused sections that could be new topics
        next_order = len(existing_topics) + 1
        for s_idx, sec in enumerate(clean_sections):
            if s_idx not in used_section_indices:
                title_lower = sec['title'].lower()
                # Skip if it's just the module title itself
                if module.name.lower() in title_lower or f"module {module.sequence_number}" in title_lower:
                    continue
                code_blocks = detect_code_blocks(sec['lines'])
                clean_paragraphs = [
                    p.strip() for p in sec['raw_text'].split('\n\n')
                    if p.strip() and not p.strip().startswith(('```', 'def ', 'class ', 'import ', 'print(', 'var ', 'const '))
                ]
                if clean_paragraphs or code_blocks:
                    summary = (clean_paragraphs[0] if clean_paragraphs else f"Lesson content for {sec['title']}.")[:250]
                    what_and_why = "\n\n".join(clean_paragraphs[:4]) if clean_paragraphs else f"Mastering {sec['title']}."
                    first_code = code_blocks[0]['code'] if code_blocks else f"# Sample code for {sec['title']}\n"
                    matched_results.append({
                        "topic_id": None,
                        "module_id": module.id,
                        "order_number": next_order,
                        "order_display": f"{module.sequence_number}.{next_order}",
                        "topic_name": sec['title'],
                        "current_status": "draft",
                        "is_new_topic": True,
                        "matched": True,
                        "match_confidence": 90,
                        "matched_section_title": sec['title'],
                        "extracted_content": {
                            "summary": summary,
                            "what_and_why": what_and_why,
                            "syntax_sample": first_code,
                            "line_by_line_explanation": f"Implementation for {sec['title']}.",
                            "common_mistakes": f"Ensure correct syntax structure.",
                            "code_examples": code_blocks,
                            "exercises": [
                                {
                                    "title": f"Practice: {sec['title']}",
                                    "prompt": f"Write a program demonstrating {sec['title']}.",
                                    "starter_code": first_code,
                                    "sample_output": "Expected valid execution output."
                                }
                            ]
                        }
                    })
                    next_order += 1

    else:
        # Case B: Module had 0 topics! Auto-extract all sections as topics for this module
        order = 1
        for sec in clean_sections:
            title_lower = sec['title'].lower()
            if len(clean_sections) > 1 and (module.name.lower() in title_lower or f"module {module.sequence_number}" in title_lower):
                continue
            code_blocks = detect_code_blocks(sec['lines'])
            clean_paragraphs = [
                p.strip() for p in sec['raw_text'].split('\n\n')
                if p.strip() and not p.strip().startswith(('```', 'def ', 'class ', 'import ', 'print(', 'var ', 'const '))
            ]
            summary = (clean_paragraphs[0] if clean_paragraphs else f"Core concepts and exercises for {sec['title']}.")[:250]
            what_and_why = "\n\n".join(clean_paragraphs[:4]) if clean_paragraphs else f"Mastering {sec['title']} in {module.name}."
            first_code = code_blocks[0]['code'] if code_blocks else f"# Sample code for {sec['title']}\nprint('Executing {sec['title']}')\n"
            first_explanation = code_blocks[0].get('explanation', '') if code_blocks else f"Implementation example for {sec['title']}."

            matched_results.append({
                "topic_id": None,
                "module_id": module.id,
                "order_number": order,
                "order_display": f"{module.sequence_number}.{order}",
                "topic_name": sec['title'],
                "current_status": "draft",
                "is_new_topic": True,
                "matched": True,
                "match_confidence": 100,
                "matched_section_title": sec['title'],
                "extracted_content": {
                    "summary": summary,
                    "what_and_why": what_and_why,
                    "syntax_sample": first_code,
                    "line_by_line_explanation": first_explanation,
                    "common_mistakes": f"Ensure correct syntax formatting and variable naming for {sec['title']}.",
                    "code_examples": code_blocks,
                    "exercises": [
                        {
                            "title": f"Practice: {sec['title']}",
                            "prompt": f"Write a complete script demonstrating {sec['title']}.",
                            "starter_code": first_code,
                            "sample_output": "Expected valid execution output."
                        }
                    ]
                }
            })
            order += 1

    # Find next module in this course
    next_module = Module.objects.filter(course=course, sequence_number__gt=module.sequence_number).order_by('sequence_number').first()
    other_modules = [
        {
            "id": m.id,
            "sequence_number": m.sequence_number,
            "name": m.name,
            "topics_count": m.topics.count()
        }
        for m in course.modules.all().order_by('sequence_number')
    ]

    return {
        "course_id": course.id,
        "course_title": course.title,
        "module_id": module.id,
        "module_number": module.sequence_number,
        "module_name": module.name,
        "filename": filename,
        "total_existing_topics": len(existing_topics),
        "matched_topics_count": sum(1 for r in matched_results if r['matched']),
        "topics": matched_results,
        "next_module": {
            "id": next_module.id,
            "sequence_number": next_module.sequence_number,
            "name": next_module.name
        } if next_module else None,
        "course_modules": other_modules
    }


def apply_module_content_dump(module_id: int, updates: List[Dict[str, Any]], user: Optional[Any] = None) -> Dict[str, Any]:
    """
    Applies extracted module document content directly into the specified module:
    Updates existing topics or creates new topics under this module,
    saving LocalizedLesson (en), RealUseCase, and PracticeExercise, and marks them as published.
    """
    from courses.models import Module, Topic, LocalizedLesson, RealUseCase
    from learning.models import PracticeExercise
    from django.db import transaction

    module = Module.objects.select_related('course').filter(id=module_id).first()
    if not module:
        raise ValueError(f"Module with ID {module_id} not found.")

    course = module.course
    updated_count = 0
    created_count = 0
    topics_to_translate = []

    with transaction.atomic():
        for item in updates:
            topic_id = item.get('topic_id')
            content = item.get('content') or item.get('extracted_content') or {}
            topic_name = (item.get('topic_name') or f"Topic {item.get('order_number', 1)}").strip()
            summary = (content.get('summary') or f"Lesson notes for {topic_name}.").strip()
            what_and_why = (content.get('what_and_why') or summary).strip()
            syntax_sample = (content.get('syntax_sample') or f"# {topic_name}\nprint('Ready')\n").strip()
            line_explanation = (content.get('line_by_line_explanation') or '').strip()
            common_mistakes = (content.get('common_mistakes') or '').strip()

            if topic_id:
                topic = Topic.objects.filter(id=topic_id, module=module).first()
                if not topic:
                    continue
                topic.content_status = 'published'
                topic.summary = summary[:500]
                if topic_name:
                    topic.name = topic_name
                topic.save()
                updated_count += 1
            else:
                # Create new topic in this module
                order_num = item.get('order_number') or (module.topics.count() + 1)
                topic = Topic.objects.create(
                    module=module,
                    order_number=order_num,
                    name=topic_name,
                    summary=summary[:500],
                    content_status='published'
                )
                created_count += 1

            # LocalizedLesson (English)
            LocalizedLesson.objects.update_or_create(
                topic=topic,
                language_code='en',
                defaults={
                    "title": topic.name,
                    "what_and_why": what_and_why,
                    "syntax_sample": syntax_sample,
                    "line_by_line_explanation": line_explanation,
                    "common_mistakes": common_mistakes or "Ensure proper syntax formatting and valid naming."
                }
            )

            # RealUseCase
            RealUseCase.objects.update_or_create(
                topic=topic,
                defaults={
                    "feature_name": f"Practical Application: {topic.name}",
                    "project_context": summary,
                    "input_description": "Standard runtime parameters.",
                    "business_logic": line_explanation or f"Implements core algorithm for {topic.name}.",
                    "output_description": "Expected console output.",
                    "sample_code": syntax_sample
                }
            )

            # Practice Exercises
            exercises = content.get('exercises', [])
            if not exercises and syntax_sample:
                exercises = [{
                    "title": f"Practice: {topic.name}",
                    "prompt": f"Write code to implement and test {topic.name}.",
                    "starter_code": syntax_sample,
                    "sample_output": "Expected output"
                }]

            for ex_idx, ex in enumerate(exercises[:5], 1):
                PracticeExercise.objects.update_or_create(
                    topic=topic,
                    sequence_number=ex_idx,
                    defaults={
                        "title": ex.get('title', f"Program {ex_idx} · {topic.name}"),
                        "prompt": ex.get('prompt', f"Apply {topic.name} to solve the problem."),
                        "starter_code": ex.get('starter_code', syntax_sample),
                        "sample_input": ex.get('sample_input', ''),
                        "sample_output": ex.get('sample_output', 'Success'),
                        "difficulty": 'beginner' if ex_idx <= 2 else 'intermediate'
                    }
                )

            # Rebuild structured modular content_blocks from updated notes & exercises
            from courses.views import build_blocks_from_localized_lesson
            built_blocks = build_blocks_from_localized_lesson(topic, 'en')
            if built_blocks:
                topic.content_blocks = built_blocks
                topic.lesson_title = topic.name
                topic.notes_text = what_and_why
                topic.save()
                LocalizedLesson.objects.filter(topic=topic, language_code='en').update(
                    content_blocks=built_blocks
                )
            topics_to_translate.append(topic.id)

    try:
        from courses.translation_service import schedule_multilingual_generation
        for tid in topics_to_translate:
            t_obj = Topic.objects.filter(id=tid).first()
            if t_obj:
                schedule_multilingual_generation(t_obj)
    except Exception:
        pass

    next_module = Module.objects.filter(course=course, sequence_number__gt=module.sequence_number).order_by('sequence_number').first()

    return {
        "message": f"Successfully dumped and published content into Module {module.sequence_number}: '{module.name}' ({updated_count} updated, {created_count} created).",
        "module_id": module.id,
        "module_name": module.name,
        "module_number": module.sequence_number,
        "updated_topics_count": updated_count,
        "created_topics_count": created_count,
        "total_module_topics": module.topics.count(),
        "next_module": {
            "id": next_module.id,
            "sequence_number": next_module.sequence_number,
            "name": next_module.name
        } if next_module else None
    }



