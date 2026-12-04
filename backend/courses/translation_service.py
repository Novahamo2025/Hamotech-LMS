import copy
import json
import logging
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)

# UI label translations for generated lesson blocks (when topic.content_blocks is empty)
BLOCK_LABELS_I18N: Dict[str, Dict[str, str]] = {
    "en": {
        "syntax_heading": "Code Implementation & Syntax Demonstration",
        "code_syntax_suffix": "Code Syntax",
        "table_title": "Variable Assignment & Storage Breakdown",
        "table_col_1": "Variable Identifier",
        "table_col_2": "Memory Storage & Value",
        "mistakes_title": "Common Pitfalls & Best Practices to Avoid Errors",
        "practice_prefix": "Hands-on Exercise",
        "example_title": "Interactive Python Example",
        "executed_ok": "Code executed successfully.",
    },
    "te": {
        "syntax_heading": "కోడ్ అమలు & సింటాక్స్ వివరణ",
        "code_syntax_suffix": "కోడ్ సింటాక్స్",
        "table_title": "వేరియబుల్ అసైన్‌మెంట్ & మెమరీ వివరాలు",
        "table_col_1": "వేరియబుల్ పేరు",
        "table_col_2": "మెమరీ నిల్వ & విలువ",
        "mistakes_title": "సాధారణంగా చేసే తప్పులు & ఉత్తమ పద్ధతులు",
        "practice_prefix": "ప్రాక్టీస్ వ్యాయామం",
        "example_title": "ఇంటరాక్టివ్ పైథాన్ ఉదాహరణ",
        "executed_ok": "కోడ్ విజయవంతంగా అమలు చేయబడింది.",
    },
    "ta": {
        "syntax_heading": "நிரல் செயல்படுத்தல் & தொடரியல் விளக்கம்",
        "code_syntax_suffix": "நிரல் தொடரியல்",
        "table_title": "மாறி ஒதுக்கீடு & நினைவக சேமிப்பு விவரம்",
        "table_col_1": "மாறி பெயர்",
        "table_col_2": "நினைவக சேமிப்பு & மதிப்பு",
        "mistakes_title": "பொதுவான தவறுகள் & சிறந்த நடைமுறைகள்",
        "practice_prefix": "செயல்முறைப் பயிற்சி",
        "example_title": "செயல்முறை பைதான் எடுத்துக்காட்டு",
        "executed_ok": "நிரல் வெற்றிகரமாக இயக்கப்பட்டது.",
    },
    "ms": {
        "syntax_heading": "Pelaksanaan Kod & Demonstrasi Sintaks",
        "code_syntax_suffix": "Sintaks Kod",
        "table_title": "Pecahan Tugasan Pembolehubah & Storan",
        "table_col_1": "Nama Pembolehubah",
        "table_col_2": "Storan Memori & Nilai",
        "mistakes_title": "Kesilapan Lazim & Amalan Terbaik",
        "practice_prefix": "Latihan Praktikal",
        "example_title": "Contoh Python Interaktif",
        "executed_ok": "Kod berjaya dilaksanakan.",
    },
}

_TRANSLATION_CACHE: Dict[str, str] = {}
_GTX_FAIL_COUNT = 0
_GTX_LAST_FAIL_TIME = 0.0
_MYMEMORY_FAIL_COUNT = 0
_MYMEMORY_LAST_FAIL_TIME = 0.0

_LEGACY_GLOSSARY_MARKERS = (
    "(Variable)",
    "(Variables)",
    "(Data Type)",
    "(Data Types)",
    "(Syntax)",
    "(Introduction)",
)

_MS_ENGLISH_MARKERS = (
    "by the end of this module",
    "before learning",
    "imagine a situation",
    "learning objectives",
    "creating and assigning",
    "common pitfalls",
    "writing the first",
)


def is_poor_translation(text: Optional[str], target_lang: str) -> bool:
    """
    Detects empty, partial glossary-only, or predominantly untranslated English text
    so stale database translations can be regenerated cleanly.
    """
    if not text or not text.strip():
        return True
    lang = (target_lang or "en").lower().strip()
    if lang == "en":
        return False

    cleaned = re.sub(r"```[\s\S]*?```|`[^`\n]+`", " ", text)
    if any(marker in cleaned for marker in _LEGACY_GLOSSARY_MARKERS):
        return True

    if lang in ("te", "ta"):
        latin_letters = len(re.findall(r"[A-Za-z]", cleaned))
        native_letters = len(
            re.findall(
                r"[\u0C00-\u0C7F]" if lang == "te" else r"[\u0B80-\u0BFF]",
                cleaned,
            )
        )
        total = latin_letters + native_letters
        if total == 0:
            return False
        if native_letters == 0 and latin_letters > 2:
            return True
        return (latin_letters / total) > 0.42

    if lang == "ms":
        lower = cleaned.lower()
        return any(marker in lower for marker in _MS_ENGLISH_MARKERS)

    return False


_PROSE_LABEL_SET = {
    "for example:",
    "example:",
    "here:",
    "output:",
    "expected output:",
    "correct:",
    "incorrect:",
    "poor naming:",
    "better naming:",
    "not recommended:",
    "better:",
    "real-world applications",
    "real-world example",
    "key takeaway",
    "note:",
    "important:",
}


def _is_python_code_line(raw_line: str, prev_was_code: bool = False) -> bool:
    """Detects executable Python code lines so translation leaves code untouched."""
    trimmed = raw_line.strip()
    if not trimmed:
        return False
    lower = trimmed.lower()
    if lower in _PROSE_LABEL_SET:
        return False
    if re.match(r"^(?:-|•|\*|\d+[\.\)])\s+", trimmed):
        return False
    if re.match(r"^(?:Note|Important|Remember|Tip|Warning|Example|For example|Output|Correct|Incorrect):", trimmed, re.I):
        return False
    if re.match(r"^#{2,6}\s+", trimmed):
        return False
    if trimmed.startswith("#"):
        return True
    if re.match(
        r"^(?:if\s+.+:|elif\s+.+:|else\s*:|for\s+.+\s+in\s+.+:|while\s+.+:|def\s+[a-zA-Z_][a-zA-Z0-9_]*\s*\(.*\)\s*:|class\s+[a-zA-Z_][a-zA-Z0-9_]*.*:|return(?:\s+.*)?$|import\s+[a-zA-Z_]|from\s+[a-zA-Z_][a-zA-Z0-9_.]*\s+import\s+|try\s*:|except.*:|finally\s*:|with\s+.+:)",
        trimmed,
    ):
        return True
    if prev_was_code and (re.match(r"^\s{2,}", raw_line) or raw_line.startswith("\t")):
        return True
    if re.match(
        r"^(?:print|input|len|type|int|float|str|bool|list|dict|set|tuple|range|sum|max|min|sorted|abs|round)\s*\(.*\)\s*(?:#.*)?$",
        trimmed,
    ) or re.match(
        r"^[a-zA-Z_][a-zA-Z0-9_]*\.[a-zA-Z_][a-zA-Z0-9_]*\s*\(.*\)\s*(?:#.*)?$",
        trimmed,
    ):
        return True
    if re.match(r"^[a-zA-Z_][a-zA-Z0-9_]*\s*(?:==|!=|<=|>=|<|>)\s*[^=]+(?:#.*)?$", trimmed) and not re.search(r"[a-z]{4,}\s+[a-z]{4,}", trimmed):
        return True
    if re.match(
        r"^(?:[a-zA-Z_][a-zA-Z0-9_]*|\d+[a-zA-Z_][a-zA-Z0-9_]*)(?:\s*,\s*[a-zA-Z_][a-zA-Z0-9_]*)*\s*(?:\+|-|\*|\/|%|\/\/|\*\*)?=\s*.+$",
        trimmed,
    ) and "http://" not in lower and "https://" not in lower:
        return True
    return False


def _split_mixed_prose_and_code(raw_text: str):
    """Splits a paragraph block into ordered ('prose'|'code', text) segments."""
    lines = raw_text.split("\n")
    segments: List[tuple[str, str]] = []
    in_fence = False
    after_output = False
    prev_was_code = False

    for raw_line in lines:
        trimmed = raw_line.strip()
        if trimmed.startswith("```"):
            in_fence = not in_fence
            segments.append(("code", raw_line))
            prev_was_code = in_fence
            after_output = False
            continue
        if in_fence:
            segments.append(("code", raw_line))
            prev_was_code = True
            continue
        if not trimmed:
            segments.append(("blank", raw_line))
            if not prev_was_code:
                after_output = False
            continue
        if re.match(r"^(?:Output|Expected Output)\s*:\s*$", trimmed, re.I):
            segments.append(("prose", raw_line))
            after_output = True
            prev_was_code = False
            continue
        if after_output:
            if not re.match(r"^(?:Important|Note|Remember|Tip|Warning|Explanation):", trimmed, re.I) and len(trimmed) < 90:
                segments.append(("code", raw_line))
                continue
            after_output = False
        if _is_python_code_line(raw_line, prev_was_code):
            segments.append(("code", raw_line))
            prev_was_code = True
        else:
            segments.append(("prose", raw_line))
            prev_was_code = False
    return segments


def _normalize_english_heading_case(text: str) -> str:
    """Converts ALL-CAPS English phrases like 'STRING DATA TYPE (str)' so GTX translates them."""
    if not text:
        return text
    letters = re.findall(r"[A-Za-z]", text)
    if len(letters) >= 4 and sum(1 for c in letters if c.isupper()) / len(letters) > 0.75:
        def _lower_token(m):
            tok = m.group(0)
            if tok in ("VS", "IDE", "API", "SQL", "HTML", "CSS", "JSON", "AI", "ML"):
                return tok
            return tok.capitalize()
        # Preserve parenthesized lowercase type names like (str), (bool), (int), (float)
        parts = re.split(r"(\([a-zA-Z_]+\))", text)
        out = []
        for idx, part in enumerate(parts):
            if idx % 2 == 1:
                out.append(part)
            else:
                out.append(re.sub(r"\b[A-Z]{2,}\b", _lower_token, part))
        return "".join(out)
    return text


def _protect_code_snippets(text: str):
    """
    Replaces Python code spans and literals with safe tokens so code is preserved verbatim.
    """
    placeholders: List[str] = []

    def repl_block(m):
        idx = len(placeholders)
        placeholders.append(m.group(0))
        return f"[[C{idx}]]"

    processed = re.sub(r"```[\s\S]*?```", repl_block, text)
    processed = re.sub(r"`[^`\n]+`", repl_block, processed)
    processed = re.sub(r"<class\s+'[a-zA-Z_][a-zA-Z0-9_]*'>", repl_block, processed)
    processed = re.sub(
        r"\b(?:print|input|len|type|int|float|str|bool|list|dict|set|tuple|range)\s*\([^()\n]*\)",
        repl_block,
        processed,
    )
    processed = re.sub(
        r"^[a-zA-Z_][a-zA-Z0-9_]*\s*(?:\+|-|\*|\/)?=\s*[^\n]+$",
        repl_block,
        processed,
        flags=re.MULTILINE,
    )
    processed = re.sub(
        r"^(?:if\s+[^\n:]+:|elif\s+[^\n:]+:|else\s*:|for\s+[^\n:]+:|while\s+[^\n:]+:|def\s+[a-zA-Z_][^\n:]*:)$",
        repl_block,
        processed,
        flags=re.MULTILINE,
    )
    return processed, placeholders


def _restore_code_snippets(text: str, placeholders: List[str]) -> str:
    """Restores protected code snippets into the translated text."""
    if not placeholders:
        return text

    def _repl(match):
        idx = int(match.group(1))
        if 0 <= idx < len(placeholders):
            return placeholders[idx]
        return match.group(0)

    return re.sub(r"\[\s*\[\s*C\s*_?\s*(\d+)\s*\]\s*\]", _repl, text, flags=re.IGNORECASE)


def _chunk_text(text: str, max_len: int = 1200) -> List[str]:
    """Splits text on sentence/newline boundaries while keeping every chunk under max_len."""
    if len(text) <= max_len:
        return [text]
    parts = re.split(r"(\. |\? |\! |\n)", text)
    chunks: List[str] = []
    current = ""
    for part in parts:
        if len(current) + len(part) > max_len:
            if current.strip():
                chunks.append(current.strip())
            current = part
        else:
            current += part
    if current.strip():
        chunks.append(current.strip())
    return chunks or [text[:max_len]]


_RATE_LOCK = threading.Lock()
_LAST_REMOTE_CALL_TS = 0.0
_CLIENTS5_FAIL_COUNT = 0
_CLIENTS5_LAST_FAIL_TIME = 0.0


def _throttle_remote():
    """Applies a gentle 120ms spacing across threads to avoid provider HTTP 429 limits."""
    global _LAST_REMOTE_CALL_TS
    with _RATE_LOCK:
        now = time.time()
        wait = 0.12 - (now - _LAST_REMOTE_CALL_TS)
        if wait > 0:
            time.sleep(wait)
        _LAST_REMOTE_CALL_TS = time.time()


def _call_clients5_single_chunk(chunk: str, target_lang: str) -> Optional[str]:
    """Translates a single chunk via Google Translate clients5 endpoint."""
    global _CLIENTS5_FAIL_COUNT, _CLIENTS5_LAST_FAIL_TIME
    if not chunk or not chunk.strip():
        return ""
    if _CLIENTS5_FAIL_COUNT >= 5 and (time.time() - _CLIENTS5_LAST_FAIL_TIME < 15.0):
        return None
    _throttle_remote()
    try:
        encoded = urllib.parse.quote(chunk.strip())
        url = (
            "https://clients5.google.com/translate_a/t"
            f"?client=dict-chrome-ex&sl=en&tl={target_lang}&q={encoded}"
        )
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HamotechLMS/2.0"},
        )
        with urllib.request.urlopen(req, timeout=8.0) as response:
            payload = json.loads(response.read().decode("utf-8"))
            if isinstance(payload, list) and payload and isinstance(payload[0], str):
                translated = payload[0].strip()
                if translated:
                    _CLIENTS5_FAIL_COUNT = 0
                    return translated
            if isinstance(payload, dict) and payload.get("sentences"):
                translated = "".join(
                    s.get("trans", "") for s in payload["sentences"] if isinstance(s, dict)
                ).strip()
                if translated:
                    _CLIENTS5_FAIL_COUNT = 0
                    return translated
        _CLIENTS5_FAIL_COUNT += 1
        _CLIENTS5_LAST_FAIL_TIME = time.time()
    except Exception as exc:
        logger.debug(f"clients5 translation error: {exc}")
        _CLIENTS5_FAIL_COUNT += 1
        _CLIENTS5_LAST_FAIL_TIME = time.time()
    return None


def _call_gtx_single_chunk(chunk: str, target_lang: str) -> Optional[str]:
    """Translates a single chunk via Google Translate public GTX endpoint."""
    global _GTX_FAIL_COUNT, _GTX_LAST_FAIL_TIME
    if not chunk or not chunk.strip():
        return ""
    if _GTX_FAIL_COUNT >= 5 and (time.time() - _GTX_LAST_FAIL_TIME < 15.0):
        return None
    _throttle_remote()
    for attempt in range(2):
        try:
            encoded = urllib.parse.quote(chunk.strip())
            url = (
                "https://translate.googleapis.com/translate_a/single"
                f"?client=gtx&sl=en&tl={target_lang}&dt=t&q={encoded}"
            )
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HamotechLMS/2.0"},
            )
            with urllib.request.urlopen(req, timeout=8.0) as response:
                payload = json.loads(response.read().decode("utf-8"))
                if isinstance(payload, list) and payload and isinstance(payload[0], list):
                    translated = "".join(
                        seg[0] for seg in payload[0] if isinstance(seg, list) and seg and seg[0]
                    ).strip()
                    if translated:
                        _GTX_FAIL_COUNT = 0
                        return translated
            _GTX_FAIL_COUNT += 1
            _GTX_LAST_FAIL_TIME = time.time()
            break
        except urllib.error.HTTPError as exc:
            logger.debug(f"GTX HTTP error {exc.code}: {exc}")
            if exc.code == 429 and attempt == 0:
                time.sleep(1.2)
                continue
            _GTX_FAIL_COUNT += 1
            _GTX_LAST_FAIL_TIME = time.time()
            break
        except Exception as exc:
            logger.debug(f"GTX translation error: {exc}")
            _GTX_FAIL_COUNT += 1
            _GTX_LAST_FAIL_TIME = time.time()
            break
    return None


def _call_mymemory_single_chunk(chunk: str, target_lang: str) -> Optional[str]:
    """Fallback single-chunk translation via MyMemory API."""
    global _MYMEMORY_FAIL_COUNT, _MYMEMORY_LAST_FAIL_TIME
    if not chunk or not chunk.strip():
        return ""
    if _MYMEMORY_FAIL_COUNT >= 3 and (time.time() - _MYMEMORY_LAST_FAIL_TIME < 45.0):
        return None
    try:
        encoded = urllib.parse.quote(chunk.strip())
        url = f"https://api.mymemory.translated.net/get?q={encoded}&langpair=en|{target_lang}"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HamotechLMS/2.0"},
        )
        with urllib.request.urlopen(req, timeout=5.0) as response:
            payload = json.loads(response.read().decode("utf-8"))
            res_data = payload.get("responseData", {})
            if payload.get("responseStatus") == 200 and res_data.get("translatedText"):
                _MYMEMORY_FAIL_COUNT = 0
                return res_data["translatedText"]
        _MYMEMORY_FAIL_COUNT += 1
        _MYMEMORY_LAST_FAIL_TIME = time.time()
    except Exception as exc:
        logger.debug(f"MyMemory fallback error: {exc}")
        _MYMEMORY_FAIL_COUNT += 1
        _MYMEMORY_LAST_FAIL_TIME = time.time()
    return None


def _translate_single_chunk(chunk: str, target_lang: str) -> Optional[str]:
    res = _call_gtx_single_chunk(chunk, target_lang)
    if res:
        return res
    res = _call_clients5_single_chunk(chunk, target_lang)
    if res:
        return res
    if len(chunk) <= 450:
        return _call_mymemory_single_chunk(chunk, target_lang)
    return None


def _call_remote_translate(text: str, target_lang: str) -> Optional[str]:
    chunks = _chunk_text(text, max_len=1250)
    if not chunks:
        return None
    if len(chunks) == 1:
        return _translate_single_chunk(chunks[0], target_lang)

    with ThreadPoolExecutor(max_workers=min(len(chunks), 2)) as executor:
        translated_chunks = list(
            executor.map(lambda c: _translate_single_chunk(c, target_lang), chunks)
        )
    if all(r for r in translated_chunks):
        return " ".join(translated_chunks)
    # Partial recovery if some chunks succeeded
    merged = [r if r else orig for r, orig in zip(translated_chunks, chunks)]
    if any(r for r in translated_chunks):
        return " ".join(merged)
    return None


def translate_text(text: str, target_lang: str) -> str:
    """
    Translates English text into target_lang ('te', 'ta', 'ms') cleanly while keeping
    Python code snippets intact and caching translations in memory.
    """
    if not text or not text.strip():
        return ""

    text = text.strip()
    target_lang = target_lang.lower().strip()
    if target_lang not in ("te", "ta", "ms"):
        return text

    text = _normalize_english_heading_case(text)
    if re.match(r"^Hands-On:\s*", text, re.I):
        prefix = BLOCK_LABELS_I18N.get(target_lang, {}).get("practice_prefix", "Practice")
        rest = re.sub(r"^Hands-On:\s*", "", text, flags=re.I)
        rest_trans = translate_text(rest, target_lang) if rest else ""
        return f"{prefix}: {rest_trans}".strip() if rest_trans else prefix

    cache_key = f"{target_lang}:{text}"
    if cache_key in _TRANSLATION_CACHE:
        return _TRANSLATION_CACHE[cache_key]

    paragraphs = text.split("\n\n")
    para_results: List[Optional[str]] = [None] * len(paragraphs)
    trans_items: List[tuple[int, str, List[str]]] = []

    for idx, para in enumerate(paragraphs):
        para_clean = para.strip()
        if not para_clean:
            para_results[idx] = ""
            continue

        if para_clean.startswith("```") or (
            para_clean.startswith("#") and "\n" not in para_clean
        ):
            para_results[idx] = para_clean
            continue

        protected_para, placeholders = _protect_code_snippets(para_clean)
        trans_items.append((idx, protected_para, placeholders))

    if trans_items:
        # Pack multiple short paragraphs into ~900-char GTX batches for speed
        batches: List[List[tuple[int, str, List[str]]]] = []
        cur_batch: List[tuple[int, str, List[str]]] = []
        cur_len = 0
        for item in trans_items:
            p_txt = item[1]
            if "\n[[0]]\n" in p_txt or len(p_txt) > 750:
                if cur_batch:
                    batches.append(cur_batch)
                    cur_batch, cur_len = [], 0
                batches.append([item])
            elif cur_batch and cur_len + len(p_txt) + 8 > 900:
                batches.append(cur_batch)
                cur_batch, cur_len = [item], len(p_txt)
            else:
                cur_batch.append(item)
                cur_len += len(p_txt) + 8
        if cur_batch:
            batches.append(cur_batch)

        def _exec_para_batch(batch: List[tuple[int, str, List[str]]]):
            if len(batch) == 1:
                idx, p_txt, ph = batch[0]
                res = _call_remote_translate(p_txt, target_lang) or p_txt
                return [(idx, _restore_code_snippets(res, ph))]
            joined = "\n[[0]]\n".join(x[1] for x in batch)
            raw = _call_remote_translate(joined, target_lang)
            if raw:
                parts = [p.strip() for p in re.split(r"\[\s*\[\s*0\s*\]\s*\]", raw)]
                if len(parts) == len(batch) and all(parts):
                    return [
                        (idx, _restore_code_snippets(part, ph))
                        for (idx, _p, ph), part in zip(batch, parts)
                    ]
            # Fallback to parallel per-paragraph translate
            out = []
            for idx, p_txt, ph in batch:
                res = _call_remote_translate(p_txt, target_lang) or p_txt
                out.append((idx, _restore_code_snippets(res, ph)))
            return out

        with ThreadPoolExecutor(max_workers=min(len(batches), 2)) as executor:
            for batch_out in executor.map(_exec_para_batch, batches):
                for idx, final_p in batch_out:
                    para_results[idx] = final_p

    translated_paras = [p for p in para_results if p]

    result = "\n\n".join(translated_paras)
    if result and not is_poor_translation(result, target_lang):
        _TRANSLATION_CACHE[cache_key] = result
    return result


def translate_blocks(blocks: List[Dict[str, Any]], target_lang: str) -> List[Dict[str, Any]]:
    """
    Translates all human-readable fields inside modular lesson content blocks into
    target_lang ('te', 'ta', 'ms') concurrently while preserving code, outputs, and URLs.
    """
    lang = (target_lang or "en").lower().strip()
    if lang not in ("te", "ta", "ms") or not blocks:
        return copy.deepcopy(blocks or [])

    # Collect unique prose strings that need translation
    strings_to_translate: List[str] = []
    seen = set()
    para_segments_by_idx: Dict[int, List[tuple[str, str]]] = {}

    def _collect(val: Any):
        if not isinstance(val, str):
            return
        s = _normalize_english_heading_case(val.strip())
        if s.count("**") % 2 == 1 and s.endswith("**"):
            s = s[:-2].strip()
        if not s or len(s) <= 1:
            return
        # Skip purely numeric values or pure code assignments/URLs
        if s.startswith(("http://", "https://", "/assets/")):
            return
        if re.fullmatch(r"[\d\s.,:%+\-*/=<>()\[\]{}'\"]+", s):
            return
        if _is_python_code_line(s):
            return
        if s not in seen:
            seen.add(s)
            strings_to_translate.append(s)

    for b_idx, b in enumerate(blocks):
        if not isinstance(b, dict):
            continue
        btype = b.get("type", "")
        if btype in ("heading", "subheading"):
            _collect(b.get("text"))
        elif btype == "paragraph":
            raw_p = b.get("text")
            if isinstance(raw_p, str) and raw_p.strip():
                segs = _split_mixed_prose_and_code(raw_p)
                para_segments_by_idx[b_idx] = segs
                for kind, seg_txt in segs:
                    if kind == "prose":
                        _collect(seg_txt)
        elif btype == "note":
            _collect(b.get("title"))
            _collect(b.get("text"))
        elif btype == "list":
            for item in b.get("items") or []:
                _collect(item)
        elif btype == "table":
            _collect(b.get("title"))
            for h in b.get("headers") or []:
                _collect(h)
            for row in b.get("rows") or []:
                if isinstance(row, list):
                    for cell in row:
                        _collect(cell)
        elif btype == "practice":
            _collect(b.get("title"))
            _collect(b.get("prompt"))
            _collect(b.get("hint"))
            _collect(b.get("explanation"))
        elif btype in ("code", "output"):
            _collect(b.get("title"))
        elif btype == "image":
            _collect(b.get("caption"))
            _collect(b.get("alt"))

    translated_map: Dict[str, str] = {}
    if strings_to_translate:
        can_batch = type(translate_text).__name__ == "function" and len(strings_to_translate) > 2
        if can_batch:
            batches: List[List[str]] = []
            cur_batch: List[str] = []
            cur_len = 0
            for s in strings_to_translate:
                if "\n[[0]]\n" in s or len(s) > 750:
                    if cur_batch:
                        batches.append(cur_batch)
                        cur_batch, cur_len = [], 0
                    batches.append([s])
                elif cur_batch and cur_len + len(s) + 8 > 900:
                    batches.append(cur_batch)
                    cur_batch, cur_len = [s], len(s)
                else:
                    cur_batch.append(s)
                    cur_len += len(s) + 8
            if cur_batch:
                batches.append(cur_batch)

            def _run_batch(batch: List[str]) -> List[str]:
                if len(batch) == 1:
                    return [translate_text(batch[0], lang) or batch[0]]
                joined = "\n[[0]]\n".join(batch)
                protected_joined, placeholders = _protect_code_snippets(joined)
                raw = _call_remote_translate(protected_joined, lang)
                if raw:
                    restored = _restore_code_snippets(raw, placeholders)
                    parts = [p.strip() for p in re.split(r"\[\s*\[\s*0\s*\]\s*\]", restored)]
                    if len(parts) == len(batch) and all(parts):
                        return parts
                return [translate_text(item, lang) or item for item in batch]

            with ThreadPoolExecutor(max_workers=min(len(batches), 2)) as executor:
                batch_results = list(executor.map(_run_batch, batches))
            for batch, res_list in zip(batches, batch_results):
                for src, dst in zip(batch, res_list):
                    translated_map[src] = dst or src
        else:
            with ThreadPoolExecutor(max_workers=min(len(strings_to_translate), 2)) as executor:
                results = list(
                    executor.map(lambda txt: translate_text(txt, lang), strings_to_translate)
                )
            for src, dst in zip(strings_to_translate, results):
                translated_map[src] = dst or src

    def _apply(val: Any) -> Any:
        if not isinstance(val, str):
            return val
        s = _normalize_english_heading_case(val.strip())
        if s.count("**") % 2 == 1 and s.endswith("**"):
            s = s[:-2].strip()
        res = translated_map.get(s, val)
        if isinstance(res, str) and res.count("**") % 2 == 1 and res.endswith("**"):
            res = res[:-2].strip()
        return res

    out_blocks = copy.deepcopy(blocks)
    for b_idx, b in enumerate(out_blocks):
        if not isinstance(b, dict):
            continue
        btype = b.get("type", "")
        if btype in ("heading", "subheading"):
            b["text"] = _apply(b.get("text"))
        elif btype == "paragraph":
            if b_idx in para_segments_by_idx:
                rebuilt = []
                for kind, seg_txt in para_segments_by_idx[b_idx]:
                    if kind == "prose":
                        rebuilt.append(_apply(seg_txt))
                    else:
                        rebuilt.append(seg_txt)
                b["text"] = "\n".join(rebuilt)
            else:
                b["text"] = _apply(b.get("text"))
        elif btype == "note":
            if b.get("title"):
                b["title"] = _apply(b.get("title"))
            b["text"] = _apply(b.get("text"))
        elif btype == "list" and isinstance(b.get("items"), list):
            b["items"] = [_apply(item) for item in b["items"]]
        elif btype == "table":
            if b.get("title"):
                b["title"] = _apply(b.get("title"))
            if isinstance(b.get("headers"), list):
                b["headers"] = [_apply(h) for h in b["headers"]]
            if isinstance(b.get("rows"), list):
                b["rows"] = [
                    [_apply(cell) for cell in row] if isinstance(row, list) else row
                    for row in b["rows"]
                ]
        elif btype == "practice":
            if b.get("title"):
                b["title"] = _apply(b.get("title"))
            b["prompt"] = _apply(b.get("prompt"))
            if b.get("hint"):
                b["hint"] = _apply(b.get("hint"))
            if b.get("explanation"):
                b["explanation"] = _apply(b.get("explanation"))
        elif btype in ("code", "output"):
            if b.get("title"):
                b["title"] = _apply(b.get("title"))
        elif btype == "image":
            if b.get("caption"):
                b["caption"] = _apply(b.get("caption"))
            if b.get("alt"):
                b["alt"] = _apply(b.get("alt"))

    return out_blocks


def auto_generate_multilingual_lessons_for_topic(
    topic,
    english_data: Optional[Dict[str, Any]] = None,
    target_langs: Optional[Any] = None,
):
    """
    Automatically translates and persists LocalizedLesson (including translated content_blocks
    when modular content_blocks exist) for Telugu ('te'), Tamil ('ta'), and Malay ('ms').
    """
    from courses.models import LocalizedLesson

    en_lesson = topic.localized_lessons.filter(language_code="en").first()

    title_en = (
        (english_data.get("title") if english_data else None)
        or (en_lesson.title if en_lesson else None)
        or topic.lesson_title
        or topic.name
    )
    what_why_en = (
        (english_data.get("what_and_why") if english_data else None)
        or (en_lesson.what_and_why if en_lesson else None)
        or topic.notes_text
        or topic.summary
        or f"Core learning notes for {title_en}."
    )
    syntax_en = (
        (english_data.get("syntax_sample") if english_data else None)
        or (en_lesson.syntax_sample if en_lesson else None)
        or f"# Code implementation for {title_en}\nprint('Ready')\n"
    )
    line_by_line_en = (
        (english_data.get("line_by_line_explanation") if english_data else None)
        or (en_lesson.line_by_line_explanation if en_lesson else None)
        or "Detailed line by line breakdown of this program."
    )
    mistakes_en = (
        (english_data.get("common_mistakes") if english_data else None)
        or (en_lesson.common_mistakes if en_lesson else None)
        or "Avoid naming syntax violations and indentation errors."
    )

    LocalizedLesson.objects.update_or_create(
        topic=topic,
        language_code="en",
        defaults={
            "title": str(title_en)[:200],
            "what_and_why": what_why_en,
            "syntax_sample": syntax_en,
            "line_by_line_explanation": line_by_line_en,
            "common_mistakes": mistakes_en,
            "content_blocks": topic.content_blocks or [],
        },
    )

    base_blocks = topic.content_blocks if isinstance(topic.content_blocks, list) else []
    generated_results = {}
    langs_to_process = tuple(target_langs) if target_langs else ("te", "ta", "ms")

    for lang in langs_to_process:
        existing = LocalizedLesson.objects.filter(topic=topic, language_code=lang).first()

        title_trans = (translate_text(title_en, lang) or title_en)[:200]
        if existing and is_poor_translation(title_trans, lang) and not is_poor_translation(existing.title, lang):
            title_trans = existing.title

        what_why_trans = translate_text(what_why_en, lang) or what_why_en
        if existing and is_poor_translation(what_why_trans, lang) and not is_poor_translation(existing.what_and_why, lang):
            what_why_trans = existing.what_and_why

        line_by_line_trans = translate_text(line_by_line_en, lang) or line_by_line_en
        if existing and is_poor_translation(line_by_line_trans, lang) and not is_poor_translation(existing.line_by_line_explanation, lang):
            line_by_line_trans = existing.line_by_line_explanation

        mistakes_trans = translate_text(mistakes_en, lang) or mistakes_en
        if existing and is_poor_translation(mistakes_trans, lang) and not is_poor_translation(existing.common_mistakes, lang):
            mistakes_trans = existing.common_mistakes

        blocks_trans = translate_blocks(base_blocks, lang) if base_blocks else []
        if existing and base_blocks and not blocks_trans and existing.content_blocks:
            blocks_trans = existing.content_blocks

        lesson_obj, _ = LocalizedLesson.objects.update_or_create(
            topic=topic,
            language_code=lang,
            defaults={
                "title": title_trans,
                "what_and_why": what_why_trans,
                "syntax_sample": syntax_en,
                "line_by_line_explanation": line_by_line_trans,
                "common_mistakes": mistakes_trans,
                "content_blocks": blocks_trans,
            },
        )
        generated_results[lang] = {
            "title": lesson_obj.title,
            "what_and_why": lesson_obj.what_and_why,
            "line_by_line_explanation": lesson_obj.line_by_line_explanation,
            "common_mistakes": lesson_obj.common_mistakes,
            "content_blocks_count": len(lesson_obj.content_blocks or []),
        }

    return generated_results


def get_multilingual_translations_payload(
    title: str,
    what_and_why: str,
    line_by_line: str = "",
    common_mistakes: str = "",
    syntax_sample: str = "",
) -> Dict[str, Any]:
    """
    Returns immediate translations for 'te', 'ta', 'ms' for the editorial studio preview.
    """
    payload = {}
    for lang in ("te", "ta", "ms"):
        payload[lang] = {
            "title": translate_text(title, lang) or title,
            "what_and_why": translate_text(what_and_why, lang) or what_and_why,
            "line_by_line_explanation": translate_text(line_by_line, lang) if line_by_line else "",
            "common_mistakes": translate_text(common_mistakes, lang) if common_mistakes else "",
            "syntax_sample": syntax_sample,
        }
    return payload


def schedule_multilingual_generation(
    topic,
    english_data: Optional[Dict[str, Any]] = None,
    target_langs: Optional[Any] = None,
    invalidate_cached_blocks: bool = True,
):
    """
    Updates multilingual translations asynchronously during live requests so HTTP saves return
    immediately without hitting client timeouts, while running synchronously under unit tests.
    """
    from courses.models import LocalizedLesson, Topic
    from django.db import connections

    langs = tuple(target_langs) if target_langs else ("te", "ta", "ms")
    if invalidate_cached_blocks:
        LocalizedLesson.objects.filter(topic=topic, language_code__in=langs).update(content_blocks=[])

    if "test" in sys.argv:
        return auto_generate_multilingual_lessons_for_topic(
            topic, english_data=english_data, target_langs=langs
        )

    topic_id = topic.id

    def _worker():
        try:
            fresh_topic = Topic.objects.filter(id=topic_id).first()
            if fresh_topic:
                auto_generate_multilingual_lessons_for_topic(
                    fresh_topic, english_data=english_data, target_langs=langs
                )
        except Exception as exc:
            logger.warning(f"Background translation sync warning for topic {topic_id}: {exc}")
        finally:
            connections.close_all()

    threading.Thread(target=_worker, daemon=True).start()
    return None
