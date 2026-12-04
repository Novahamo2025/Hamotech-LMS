import { ContentBlock } from '../types/lesson';

const PROSE_LABELS = new Set([
  'for example:',
  'example:',
  'here:',
  'output:',
  'expected output:',
  'வெளியீடு:',
  'எதிர்பார்க்கப்படும் வெளியீடு:',
  'అవుట్‌పుట్:',
  'ఆశించిన అవుట్‌పుట్:',
  'output dijangka:',
  'correct:',
  'incorrect:',
  'poor naming:',
  'better naming:',
  'not recommended:',
  'better:',
  'real-world applications',
  'real-world example',
  'key takeaway',
  'note:',
  'important:',
]);

/**
 * Determines whether a single line of lesson text is executable Python code
 * rather than prose explanation or bullet points.
 */
export function isPythonCodeLine(rawLine: string, prevWasCode = false): boolean {
  const trimmed = rawLine.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  if (PROSE_LABELS.has(lower)) return false;

  // Exclude bullet/numbered prose lists & markdown headings
  if (/^(?:-|•|\*|\d+[\.\)])\s+/.test(trimmed)) return false;
  if (/^(?:Note|Important|Remember|Tip|Warning|Example|For example|Output|Correct|Incorrect):/i.test(trimmed)) {
    return false;
  }

  // Exclude markdown headings (## Heading, ### Subheading)
  if (/^#{2,6}\s+/.test(trimmed)) return false;

  // Comment line (single #)
  if (trimmed.startsWith('#')) return true;

  // Control flow / definitions / imports / returns
  if (
    /^(?:if\s+.+:|elif\s+.+:|else\s*:|for\s+.+\s+in\s+.+:|while\s+.+:|def\s+[a-zA-Z_][a-zA-Z0-9_]*\s*\(.*\)\s*:|class\s+[a-zA-Z_][a-zA-Z0-9_]*.*:|return(?:\s+.*)?$|import\s+[a-zA-Z_]|from\s+[a-zA-Z_][a-zA-Z0-9_.]*\s+import\s+|try\s*:|except.*:|finally\s*:|with\s+.+:)/.test(
      trimmed
    )
  ) {
    return true;
  }

  // Indented body line inside a code block
  if (prevWasCode && (/^\s{2,}/.test(rawLine) || rawLine.startsWith('\t'))) {
    return true;
  }

  // Function call like print(...), input(...), obj.method(...)
  if (
    !/[\u0B80-\u0BFF\u0C00-\u0C7F]/.test(trimmed) &&
    !/\)\s+[a-zA-Z]{2,}/.test(trimmed) &&
    (/^(?:print|input|len|type|int|float|str|bool|list|dict|set|tuple|range|sum|max|min|sorted|abs|round)\s*\(.*\)\s*(?:#.*)?$/.test(
      trimmed
    ) ||
      /^[a-zA-Z_][a-zA-Z0-9_]*\.[a-zA-Z_][a-zA-Z0-9_]*\s*\(.*\)\s*(?:#.*)?$/.test(trimmed))
  ) {
    return true;
  }

  // Comparison expression with inline comment e.g. "age == 25 # Comparison"
  if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*(?:==|!=|<=|>=|<|>)\s*[^=]+#.*$/.test(trimmed)) {
    return true;
  }

  // Assignment statement: identifier (or invalid example like 1student) = expression (excluding URLs/prose)
  if (/^(?:[a-zA-Z_][a-zA-Z0-9_]*|\d+[a-zA-Z_][a-zA-Z0-9_]*)(?:\s*,\s*[a-zA-Z_][a-zA-Z0-9_]*)*\s*(?:\+|-|\*|\/|%|\/\/|\*\*)?=\s*.+$/.test(trimmed)) {
    // Reject obvious English prose that happens to contain '='
    if (!/https?:\/\//i.test(trimmed)) {
      return true;
    }
  }

  return false;
}

/**
 * Splits a mixed text or code block into clean prose and code segments,
 * stripping accidental prose labels (e.g. "Here:", "Real-world applications", "Output: ...")
 * from inside code blocks.
 */
const OUTPUT_LABEL_RE =
  /^(?:Output|Expected Output|வெளியீடு|எதிர்பார்க்கப்படும் வெளியீடு|అవుట్‌పుట్|ఆశించిన అవుట్‌పుట్|Output Dijangka)\s*:\s*$/i;

function splitMixedLinesToBlocks(
  rawText: string,
  baseId: string,
  preferCodeDefaultTitle = 'Interactive Python Example',
  isOriginallyCode = false,
  outputDefaultTitle = 'Expected Output'
): ContentBlock[] {
  const lines = rawText.split('\n');
  const results: ContentBlock[] = [];
  let buffer: string[] = [];
  let bufferType: 'prose' | 'code' | 'output' | null = null;
  let inFence = false;
  let segIdx = 0;

  const flush = () => {
    const joined = buffer.join('\n').trim();
    buffer = [];
    if (!joined) {
      bufferType = null;
      return;
    }

    if (bufferType === 'output') {
      const prev = results[results.length - 1];
      if (prev && prev.type === 'code') {
        prev.expected_output = joined;
      } else {
        results.push({
          id: `${baseId}_out_${segIdx++}`,
          type: 'output',
          title: outputDefaultTitle,
          output: joined,
        });
      }
    } else if (bufferType === 'code') {
      results.push({
        id: `${baseId}_code_${segIdx++}`,
        type: 'code',
        title: preferCodeDefaultTitle,
        language: 'python',
        code: joined,
      });
    } else {
      results.push({
        id: `${baseId}_p_${segIdx++}`,
        type: 'paragraph',
        text: joined,
      });
    }
    bufferType = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      flush();
      inFence = !inFence;
      continue;
    }

    if (inFence) {
      if (bufferType !== 'code') flush();
      bufferType = 'code';
      buffer.push(rawLine);
      continue;
    }

    if (!trimmed) {
      if (bufferType === 'code' || bufferType === 'output') {
        // Keep blank lines inside multi-line code only if next non-empty line is code
        const nextNonEmpty = lines.slice(i + 1).find((l) => l.trim().length > 0);
        if (bufferType === 'code' && nextNonEmpty && isPythonCodeLine(nextNonEmpty, true)) {
          buffer.push('');
          continue;
        }
        flush();
      } else if (buffer.length > 0) {
        buffer.push('');
      }
      continue;
    }

    // Handle "Output:" inside a mixed block right after code
    if (OUTPUT_LABEL_RE.test(trimmed) && results[results.length - 1]?.type === 'code') {
      flush();
      bufferType = 'output';
      continue;
    }
    if (OUTPUT_LABEL_RE.test(trimmed) && bufferType === 'code') {
      flush();
      bufferType = 'output';
      continue;
    }

    if (bufferType === 'output') {
      // Collect short output lines (not starting a full prose sentence with Important:/Note:)
      if (!/^(?:Important|Note|Remember|Tip|Warning):/i.test(trimmed) && trimmed.length < 90) {
        buffer.push(rawLine);
        continue;
      } else {
        flush();
      }
    }

    const prevWasCode = bufferType === 'code';
    let lineIsCode = isPythonCodeLine(rawLine, prevWasCode);

    // If originally a code block, keep lines that aren't obviously English prose headers
    if (isOriginallyCode && !lineIsCode) {
      const looksLikeEnglishProseHeader =
        PROSE_LABELS.has(trimmed.toLowerCase()) ||
        (/^[A-Z][a-z]+(?:\s+[a-z-]+){1,6}$/.test(trimmed) && !trimmed.includes('=') && !trimmed.includes('('));
      if (!looksLikeEnglishProseHeader) {
        lineIsCode = true;
      }
    }

    const nextType: 'code' | 'prose' = lineIsCode ? 'code' : 'prose';
    if (bufferType !== nextType) {
      flush();
      bufferType = nextType;
    }
    buffer.push(nextType === 'code' ? rawLine : trimmed);
  }

  flush();
  return results;
}

/**
 * Normalizes lesson content blocks so EVERY code example (whether authored as a code block
 * or embedded inline inside prose paragraphs) is cleanly extracted into an editable
 * code block, adjacent code lines from the same example are merged, and inline "Output:"
 * blocks are attached as expected outputs.
 */
export function normalizeLessonBlocks(
  blocks: ContentBlock[],
  options?: { codeTitle?: string; outputTitle?: string }
): ContentBlock[] {
  if (!Array.isArray(blocks) || blocks.length === 0) return [];
  const defaultCodeTitle = options?.codeTitle || 'Interactive Python Example';
  const defaultOutputTitle = options?.outputTitle || 'Expected Output';

  const expanded: ContentBlock[] = [];

  for (const block of blocks) {
    if (block.type === 'paragraph' && block.text) {
      const splitBlocks = splitMixedLinesToBlocks(
        block.text,
        block.id,
        defaultCodeTitle,
        false,
        defaultOutputTitle
      );
      expanded.push(...splitBlocks);
    } else if (block.type === 'code' && block.code) {
      const splitBlocks = splitMixedLinesToBlocks(
        block.code,
        block.id,
        block.title || defaultCodeTitle,
        true,
        defaultOutputTitle
      );
      // Preserve explicit expected_output on the primary code block
      const firstCode = splitBlocks.find((b) => b.type === 'code') as any;
      if (firstCode && block.expected_output && !firstCode.expected_output) {
        firstCode.expected_output = block.expected_output;
      }
      if (firstCode && block.language) {
        firstCode.language = block.language;
      }
      expanded.push(...splitBlocks);
    } else {
      expanded.push(block);
    }
  }

  // Second pass: merge consecutive code blocks from the same example & attach trailing "Output:" prose
  const merged: ContentBlock[] = [];
  for (let i = 0; i < expanded.length; i++) {
    const curr = { ...expanded[i] } as any;
    const prev = merged[merged.length - 1] as any;

    // Merge consecutive code blocks unless distinct named main syntax block
    if (
      curr.type === 'code' &&
      prev?.type === 'code' &&
      !curr.id?.includes('blk_code_main_') &&
      !prev.id?.includes('blk_code_main_')
    ) {
      prev.code = `${prev.code}\n${curr.code}`.trim();
      if (curr.expected_output && curr.expected_output !== 'Output calculated') {
        prev.expected_output = curr.expected_output;
      }
      continue;
    }

    // Attach standalone "Output:" + output value paragraph right after a code block
    if (
      curr.type === 'paragraph' &&
      OUTPUT_LABEL_RE.test((curr.text || '').trim()) &&
      prev?.type === 'code' &&
      expanded[i + 1]?.type === 'paragraph'
    ) {
      const nextPara = expanded[i + 1] as any;
      const nextText = (nextPara.text || '').trim();
      if (nextText && nextText.length <= 200 && !/^(?:Important|Note|Without|Here):/i.test(nextText)) {
        prev.expected_output = nextText;
        i += 1; // Consume the Output: label and its value
        continue;
      }
    }

    merged.push(curr);
  }

  return merged;
}
