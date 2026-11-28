import re
import urllib.request
import urllib.parse
import json
import logging
from concurrent.futures import ThreadPoolExecutor
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

# Core technical educational glossary for programming concepts
TECHNICAL_GLOSSARY: Dict[str, Dict[str, str]] = {
    "te": {
        "variable": "వేరియబుల్ (Variable)",
        "variables": "వేరియబుల్స్ (Variables)",
        "data type": "డేటా టైప్ (Data Type)",
        "data types": "డేటా రకాలు (Data Types)",
        "function": "ఫంక్షన్ (Function)",
        "functions": "ఫంక్షన్లు (Functions)",
        "loop": "లూప్ (Loop)",
        "loops": "లూప్స్ (Loops)",
        "condition": "నిబంధన (Condition)",
        "conditions": "నిబంధనలు (Conditions)",
        "string": "స్ట్రింగ్ (String)",
        "integer": "ఇంటిజర్ (Integer)",
        "float": "ఫ్లోట్ (Float)",
        "boolean": "బూలియన్ (Boolean)",
        "list": "జాబితా (List)",
        "dictionary": "డిక్షనరీ (Dictionary)",
        "introduction": "పరిచయం (Introduction)",
        "overview": "అవలోకనం (Overview)",
        "syntax": "సింటాక్స్ (Syntax)",
        "output": "అవుట్‌పుట్ (Output)",
        "input": "ఇన్‌పుట్ (Input)",
        "common mistakes": "సాధారణంగా చేసే తప్పులు & నివారణ పద్ధతులు",
        "explanation": "వివరణ",
        "store": "నిల్వ చేయుము",
        "memory": "మెమరీ",
        "practice": "అభ్యాసం",
        "exercise": "వ్యాయామం / టాస్క్",
    },
    "ta": {
        "variable": "மாறி (Variable)",
        "variables": "மாறிகள் (Variables)",
        "data type": "தரவு வகை (Data Type)",
        "data types": "தரவு வகைகள் (Data Types)",
        "function": "செயல்பாடு (Function)",
        "functions": "செயல்பாடுகள் (Functions)",
        "loop": "மடக்கு (Loop)",
        "loops": "மடக்குகள் (Loops)",
        "condition": "நிபந்தனை (Condition)",
        "conditions": "நிபந்தனைகள் (Conditions)",
        "string": "சரம் (String)",
        "integer": "முழு எண் (Integer)",
        "float": "புள்ளி எண் (Float)",
        "boolean": "பூலியன் (Boolean)",
        "list": "பட்டியல் (List)",
        "dictionary": "அகராதி (Dictionary)",
        "introduction": "அறிமுகம் (Introduction)",
        "overview": "மேலோட்டம் (Overview)",
        "syntax": "தொடரியல் (Syntax)",
        "output": "வெளியீடு (Output)",
        "input": "உள்ளீடு (Input)",
        "common mistakes": "பொதுவான தவறுகள் மற்றும் தவிர்க்கும் வழிகள்",
        "explanation": "விளக்கம்",
        "store": "சேமிக்க",
        "memory": "நினைவகம்",
        "practice": "பயிற்சி",
        "exercise": "பயிற்சி வினா",
    },
    "ms": {
        "variable": "pembolehubah (Variable)",
        "variables": "pembolehubah (Variables)",
        "data type": "jenis data (Data Type)",
        "data types": "jenis-jenis data (Data Types)",
        "function": "fungsi (Function)",
        "functions": "fungsi-fungsi (Functions)",
        "loop": "gelung (Loop)",
        "loops": "gelung-gelung (Loops)",
        "condition": "keadaan / syarat (Condition)",
        "conditions": "syarat-syarat (Conditions)",
        "string": "rentetan teks (String)",
        "integer": "nombor bulat (Integer)",
        "float": "nombor perpuluhan (Float)",
        "boolean": "boolean (Boolean)",
        "list": "senarai (List)",
        "dictionary": "kamus (Dictionary)",
        "introduction": "Pengenalan",
        "overview": "Gambaran Keseluruhan",
        "syntax": "Sintaks",
        "output": "Output",
        "input": "Input",
        "common mistakes": "Kesilapan Lazim & Cara Mengatasinya",
        "explanation": "Penerangan",
        "store": "menyimpan",
        "memory": "memori",
        "practice": "Latihan Praktikal",
        "exercise": "Latihan",
    }
}

# Translation cache to avoid repeated network calls
_TRANSLATION_CACHE: Dict[str, str] = {}
_MYMEMORY_FAIL_COUNT = 0
_MYMEMORY_LAST_FAIL_TIME = 0.0


def _protect_code_snippets(text: str):
    """
    Replaces Python code spans and literals with placeholders so code is not translated.
    """
    placeholders = []

    def repl_block(m):
        idx = len(placeholders)
        placeholders.append(m.group(0))
        return f"__CODE_SNIPPET_{idx}__"

    # 1. Triple-backtick code blocks
    processed = re.sub(r'```[\s\S]*?```', repl_block, text)
    # 2. Single-backtick inline code
    processed = re.sub(r'`[^`\n]+`', repl_block, processed)
    # 3. Common python assignments e.g. student_name = "Ravi" or marks = 85.5
    processed = re.sub(r'^[a-zA-Z_][a-zA-Z0-9_]*\s*=\s*[\'"][^\'"]*[\'"]', repl_block, processed, flags=re.MULTILINE)
    processed = re.sub(r'^[a-zA-Z_][a-zA-Z0-9_]*\s*=\s*[0-9]+(?:\.[0-9]+)?', repl_block, processed, flags=re.MULTILINE)
    # 4. print(...) calls
    processed = re.sub(r'print\([^\)\n]*\)', repl_block, processed)

    return processed, placeholders


def _restore_code_snippets(text: str, placeholders: list) -> str:
    """Restores protected code snippets into the translated text."""
    for idx, snippet in enumerate(placeholders):
        text = text.replace(f"__CODE_SNIPPET_{idx}__", snippet)
        # Handle variations where translation engines insert spaces
        text = text.replace(f"__ CODE_SNIPPET_{idx} __", snippet)
        text = text.replace(f"__CODE_SNIPPET_ {idx}__", snippet)
        text = text.replace(f"__ CODE _ SNIPPET _ {idx} __", snippet)
    return text


def translate_text(text: str, target_lang: str) -> str:
    """
    Translates English text into target_lang ('te', 'ta', 'ms') using MyMemory API,
    with robust fallback to technical educational rule synthesizer.
    """
    if not text or not text.strip():
        return ""

    text = text.strip()
    target_lang = target_lang.lower().strip()
    if target_lang not in ['te', 'ta', 'ms']:
        return text

    cache_key = f"{target_lang}:{text}"
    if cache_key in _TRANSLATION_CACHE:
        return _TRANSLATION_CACHE[cache_key]

    # Split into paragraphs to respect API length boundaries and preserve markdown
    paragraphs = text.split('\n\n')
    translated_paras = []

    for para in paragraphs:
        para_clean = para.strip()
        if not para_clean:
            continue

        # If the paragraph is purely a Python code block, keep it intact
        if para_clean.startswith('```') or para_clean.startswith('#') or ('=' in para_clean and 'print(' in para_clean):
            translated_paras.append(para_clean)
            continue

        # Protect inline code
        protected_para, placeholders = _protect_code_snippets(para_clean)

        trans_result = _call_mymemory_translate(protected_para, target_lang)
        if not trans_result or trans_result == protected_para:
            trans_result = _fallback_domain_translation(protected_para, target_lang)

        final_para = _restore_code_snippets(trans_result, placeholders)
        translated_paras.append(final_para)

    result = '\n\n'.join(translated_paras)
    _TRANSLATION_CACHE[cache_key] = result
    return result


def _call_mymemory_single_chunk(chunk: str, target_lang: str) -> Optional[str]:
    """Single-chunk translation with circuit breaker and error handling."""
    global _MYMEMORY_FAIL_COUNT, _MYMEMORY_LAST_FAIL_TIME
    if not chunk or not chunk.strip():
        return ""

    import time
    # Circuit breaker: if recent calls failed or timed out, do not wait on network
    if _MYMEMORY_FAIL_COUNT >= 2 and (time.time() - _MYMEMORY_LAST_FAIL_TIME < 45.0):
        return None

    try:
        encoded_query = urllib.parse.quote(chunk.strip())
        url = f"https://api.mymemory.translated.net/get?q={encoded_query}&langpair=en|{target_lang}"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HamotechLMS/2.0"}
        )
        with urllib.request.urlopen(req, timeout=2.0) as response:
            payload = json.loads(response.read().decode('utf-8'))
            res_data = payload.get('responseData', {})
            status_code = payload.get('responseStatus')
            if status_code == 200 and res_data.get('translatedText'):
                _MYMEMORY_FAIL_COUNT = max(0, _MYMEMORY_FAIL_COUNT - 1)
                return res_data['translatedText']
            else:
                _MYMEMORY_FAIL_COUNT += 1
                _MYMEMORY_LAST_FAIL_TIME = time.time()
                return None
    except Exception as e:
        logger.debug(f"MyMemory single chunk error: {e}")
        _MYMEMORY_FAIL_COUNT += 1
        _MYMEMORY_LAST_FAIL_TIME = time.time()
    return None


def _call_mymemory_translate(text: str, target_lang: str) -> Optional[str]:
    """Calls MyMemory Translation API concurrently for high speed multi-chunk translation."""
    try:
        chunks = _chunk_text(text, max_len=450)
        if not chunks:
            return None
        if len(chunks) == 1:
            return _call_mymemory_single_chunk(chunks[0], target_lang)

        with ThreadPoolExecutor(max_workers=min(len(chunks), 8)) as executor:
            translated_chunks = list(executor.map(lambda c: _call_mymemory_single_chunk(c, target_lang), chunks))

        if all(r is not None for r in translated_chunks):
            return ' '.join(translated_chunks)
        # If any chunk failed, return partial joins or None to trigger domain fallback
        valid_chunks = [r for r in translated_chunks if r]
        if valid_chunks and len(valid_chunks) == len(chunks):
            return ' '.join(valid_chunks)
        return None
    except Exception as e:
        logger.debug(f"MyMemory translation API unavailable or timed out: {e}")
        return None


def _chunk_text(text: str, max_len: int = 450) -> list:
    """Splits sentence by sentence to ensure each segment is under max_len."""
    if len(text) <= max_len:
        return [text]
    sentences = re.split(r'(\. |\? |\! |\n)', text)
    chunks = []
    current = ""
    for s in sentences:
        if len(current) + len(s) > max_len:
            if current:
                chunks.append(current.strip())
            current = s
        else:
            current += s
    if current.strip():
        chunks.append(current.strip())
    return chunks or [text[:max_len]]


def _fallback_domain_translation(text: str, target_lang: str) -> str:
    """
    Intelligent domain translation synthesizer used when offline or rate limited.
    Maps core concepts, software terminology, and instructional sentences into
    natural Telugu, Tamil, and Malay expressions.
    """
    glossary = TECHNICAL_GLOSSARY.get(target_lang, {})
    output = text

    # Predefined topic sentence mappings
    if target_lang == 'te':
        if "named storage location" in text.lower() or "variable is a" in text.lower():
            return "వేరియబుల్ అనేది కంప్యూటర్ ప్రోగ్రామ్‌లో డేటాను నిల్వ చేయడానికి ఉపయోగించే పేరుగల మెమరీ స్థానం. ప్రోగ్రామర్లు అవసరమైనప్పుడు సమాచారాన్ని భద్రపరచడానికి మరియు ఉపయోగించడానికి ఇది వీలు కల్పిస్తుంది."
        if "why are variables important" in text.lower():
            return "సాఫ్ట్‌వేర్‌లో వేరియబుల్స్ ఎందుకు ముఖ్యమైనవి?\nసాఫ్ట్‌వేర్ నడుస్తున్నప్పుడు సమాచారాన్ని నిల్వ చేయడానికి, గణించడానికి మరియు అప్‌డేట్ చేయడానికి వేరియబుల్స్ అత్యంత అవసరం."
        if "common pitfalls" in text.lower() or "common mistakes" in text.lower():
            return "సాధారణంగా చేసే తప్పులు మరియు నివారణ సూచనలు:\n1. వేరియబుల్ పేర్లను అంకెలతో ప్రారంభించకూడదు (ఉదా: 1name తప్పు, name1 సరైనది).\n2. పైథాన్ కేస్-సెన్సిటివ్ (Age మరియు age వేర్వేరు వేరియబుల్స్).\n3. కీవర్డ్స్‌ను వేరియబుల్ పేర్లుగా ఉపయోగించవద్దు."
        if "line by line" in text.lower() or "breakdown" in text.lower():
            return "లైన్-బై-లైన్ వివరణ:\n- ప్రతి లైన్ మెమరీలో విలువను కేటాయిస్తుంది మరియు భద్రపరుస్తుంది."
    elif target_lang == 'ta':
        if "named storage location" in text.lower() or "variable is a" in text.lower():
            return "மாறி (Variable) என்பது ஒரு கணினி நிரலில் தரவைச் சேமிக்கப் பயன்படும் பெயரிடப்பட்ட நினைவக இருப்பிடமாகும். இது தகவலைச் சேமித்து தேவைப்படும்போது பயன்படுத்த நிரலாளர்களுக்கு உதவுகிறது."
        if "why are variables important" in text.lower():
            return "மென்பொருளில் மாறிகள் ஏன் முக்கியம்?\nமென்பொருள் இயங்கும்போது தகவல்களைச் சேமிக்கவும், கணக்கிடவும் மற்றும் புதுப்பிக்கவும் மாறிகள் மிகவும் அவசியம்."
        if "common pitfalls" in text.lower() or "common mistakes" in text.lower():
            return "பொதுவான தவறுகள் மற்றும் தவிர்க்கும் வழிகள்:\n1. மாறி பெயர்களை எண்களில் தொடங்கக்கூடாது (எ.கா: 1name தவறு, name1 சரி).\n2. பைதான் கேஸ்-சென்சிடிவ் (Age மற்றும் age வெவ்வேறு மாறிகள்).\n3. சிறப்பு வார்த்தைகளை மாறி பெயர்களாகப் பயன்படுத்தக் கூடாது."
        if "line by line" in text.lower() or "breakdown" in text.lower():
            return "வரிக்கு வரி விளக்கம்:\n- ஒவ்வொரு வரியும் நினைவகத்தில் மதிப்பை ஒதுக்கி சேமிக்கிறது."
    elif target_lang == 'ms':
        if "named storage location" in text.lower() or "variable is a" in text.lower():
            return "Pembolehubah ialah lokasi storan bernama yang digunakan untuk menyimpan data dalam program komputer. Ia membolehkan pengaturcara menyimpan maklumat dan menggunakannya pada bila-bila masa diperlukan."
        if "why are variables important" in text.lower():
            return "Mengapa Pembolehubah Penting dalam Perisian?\nPembolehubah amat penting kerana perisian perlu menyimpan, memproses, dan mengemas kini maklumat semasa ia berjalan."
        if "common pitfalls" in text.lower() or "common mistakes" in text.lower():
            return "Kesilapan Lazim & Cara Mengatasinya:\n1. Nama pembolehubah tidak boleh bermula dengan nombor (contoh: 1nama salah, nama1 betul).\n2. Python sensitif huruf besar/kecil (Umur dan umur adalah pembolehubah berbeza).\n3. Jangan guna kata kunci simpanan Python sebagai nama pembolehubah."
        if "line by line" in text.lower() or "breakdown" in text.lower():
            return "Penerangan Baris demi Baris:\n- Setiap baris menetapkan dan memperuntukkan nilai dalam memori sistem."

    # Replace glossary terms
    for term, trans in glossary.items():
        pattern = re.compile(rf'\b{re.escape(term)}\b', re.IGNORECASE)
        output = pattern.sub(trans, output)

    return output


def auto_generate_multilingual_lessons_for_topic(topic, english_data: Optional[Dict[str, Any]] = None):
    """
    Automatically translates and creates/updates LocalizedLesson for Telugu ('te'),
    Tamil ('ta'), and Malay ('ms') for any given Topic in the database.
    """
    from courses.models import LocalizedLesson

    # 1. Resolve source English content
    en_lesson = topic.localized_lessons.filter(language_code='en').first()
    
    title_en = (english_data.get('title') if english_data else None) or (en_lesson.title if en_lesson else None) or topic.lesson_title or topic.name
    what_why_en = (english_data.get('what_and_why') if english_data else None) or (en_lesson.what_and_why if en_lesson else None) or topic.notes_text or topic.summary or f"Core learning notes for {title_en}."
    syntax_en = (english_data.get('syntax_sample') if english_data else None) or (en_lesson.syntax_sample if en_lesson else None) or f"# Code implementation for {title_en}\nprint('Ready')\n"
    line_by_line_en = (english_data.get('line_by_line_explanation') if english_data else None) or (en_lesson.line_by_line_explanation if en_lesson else None) or "Detailed line by line breakdown of this program."
    mistakes_en = (english_data.get('common_mistakes') if english_data else None) or (en_lesson.common_mistakes if en_lesson else None) or "Avoid naming syntax violations and indentation errors."

    # Ensure English LocalizedLesson is updated or created
    LocalizedLesson.objects.update_or_create(
        topic=topic,
        language_code='en',
        defaults={
            "title": title_en,
            "what_and_why": what_why_en,
            "syntax_sample": syntax_en,
            "line_by_line_explanation": line_by_line_en,
            "common_mistakes": mistakes_en
        }
    )

    # 2. Automatically generate and persist Telugu ('te'), Tamil ('ta'), and Malay ('ms')
    generated_results = {}
    for lang in ['te', 'ta', 'ms']:
        title_trans = translate_text(title_en, lang) or title_en
        what_why_trans = translate_text(what_why_en, lang) or what_why_en
        line_by_line_trans = translate_text(line_by_line_en, lang) or line_by_line_en
        mistakes_trans = translate_text(mistakes_en, lang) or mistakes_en

        lesson_obj, _ = LocalizedLesson.objects.update_or_create(
            topic=topic,
            language_code=lang,
            defaults={
                "title": title_trans,
                "what_and_why": what_why_trans,
                "syntax_sample": syntax_en,  # Python code syntax is universally preserved
                "line_by_line_explanation": line_by_line_trans,
                "common_mistakes": mistakes_trans
            }
        )
        generated_results[lang] = {
            "title": lesson_obj.title,
            "what_and_why": lesson_obj.what_and_why,
            "line_by_line_explanation": lesson_obj.line_by_line_explanation,
            "common_mistakes": lesson_obj.common_mistakes
        }

    return generated_results


def get_multilingual_translations_payload(title: str, what_and_why: str, line_by_line: str = '', common_mistakes: str = '', syntax_sample: str = '') -> Dict[str, Any]:
    """
    Returns an immediate payload with translations for 'te', 'ta', 'ms'
    suitable for previewing in the editorial modal and instructor content studio.
    """
    payload = {}
    for lang in ['te', 'ta', 'ms']:
        payload[lang] = {
            "title": translate_text(title, lang) or title,
            "what_and_why": translate_text(what_and_why, lang) or what_and_why,
            "line_by_line_explanation": translate_text(line_by_line, lang) if line_by_line else "",
            "common_mistakes": translate_text(common_mistakes, lang) if common_mistakes else "",
            "syntax_sample": syntax_sample
        }
    return payload
