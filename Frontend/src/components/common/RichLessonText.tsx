import React from 'react';
import { cn } from '../../utils/cn';

interface RichLessonTextProps {
  text?: string | null;
  className?: string;
  /** Disable auto-bolding when rendering plain labels if needed */
  disableAutoBold?: boolean;
}

const TECH_TERMS_REGEX =
  /\b(Python|JavaScript|TypeScript|Java|HTML|CSS|React|Django|SQL|API|VS Code|Variable|Variables|Data Type|Data Types|Integer|Integers|Float|Floats|String|Strings|Boolean|Booleans|List|Lists|Tuple|Tuples|Dictionary|Dictionaries|Function|Functions|Loop|Loops|Conditional|Conditions|Syntax|Indentation|Case-sensitive|Keyword|Keywords|Memory|Interpreter|Compiler|Algorithm|Object|Objects|Class|Classes|Module|Modules|Output|Input|Parameter|Parameters|Argument|Arguments|Return|Exception|Exceptions|Debugging|IDE|Pembolehubah|Jenis Data|Fungsi|Sintaks|Indentasi)\b|\b[a-zA-Z_][a-zA-Z0-9_]*\(\)/gi;

const DIRECTIVE_SENTENCE_REGEX =
  /^(Always|Never|Remember|Important|Note|Tip|Warning|Crucial|Must|Rule|Make sure|Avoid|By default|In Python)\b/i;

/**
 * Renders inline markdown (**bold**, `code`) and automatically highlights key technical terms
 * and important clauses within normal prose.
 */
function renderInlineAutoBold(segment: string, keyPrefix: string, disableAutoBold = false): React.ReactNode[] {
  if (!segment) return [];

  // 1. Split explicit **bold**, __bold__, and `inline code` tokens first
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g;
  const parts = segment.split(tokenRegex);
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (!part) return;

    if (
      (part.startsWith('**') && part.endsWith('**') && part.length > 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length > 4)
    ) {
      nodes.push(
        <strong key={`${keyPrefix}_md_${idx}`} className="font-bold text-gray-950">
          {part.slice(2, -2)}
        </strong>
      );
      return;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      nodes.push(
        <code
          key={`${keyPrefix}_code_${idx}`}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-gray-100 text-[#C51D1A] font-mono text-[0.9em] font-semibold border border-gray-200/80"
        >
          {part.slice(1, -1)}
        </code>
      );
      return;
    }

    if (disableAutoBold) {
      nodes.push(<React.Fragment key={`${keyPrefix}_txt_${idx}`}>{part}</React.Fragment>);
      return;
    }

    // 2. Highlight technical terms and function calls like print(), input(), Variable, Python
    let lastIndex = 0;
    const subNodes: React.ReactNode[] = [];
    TECH_TERMS_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = TECH_TERMS_REGEX.exec(part)) !== null) {
      if (match.index > lastIndex) {
        subNodes.push(
          <React.Fragment key={`${keyPrefix}_p_${idx}_${lastIndex}`}>
            {part.slice(lastIndex, match.index)}
          </React.Fragment>
        );
      }

      const matchedToken = match[0];
      if (matchedToken.endsWith('()')) {
        subNodes.push(
          <code
            key={`${keyPrefix}_fn_${idx}_${match.index}`}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-red-50 text-[#C51D1A] font-mono text-[0.9em] font-bold border border-red-100"
          >
            {matchedToken}
          </code>
        );
      } else {
        subNodes.push(
          <strong key={`${keyPrefix}_kw_${idx}_${match.index}`} className="font-bold text-gray-950">
            {matchedToken}
          </strong>
        );
      }
      lastIndex = match.index + matchedToken.length;
    }

    if (lastIndex < part.length) {
      subNodes.push(
        <React.Fragment key={`${keyPrefix}_tail_${idx}`}>{part.slice(lastIndex)}</React.Fragment>
      );
    }

    nodes.push(...subNodes);
  });

  return nodes;
}

/**
 * Formats sentences within a line: auto-bolds directive/rule sentences and definition subjects.
 */
function renderSentencesWithAutoBold(text: string, keyPrefix: string, disableAutoBold = false): React.ReactNode {
  if (disableAutoBold) {
    return renderInlineAutoBold(text, keyPrefix, true);
  }

  // Split into sentences preserving trailing whitespace
  const sentences = text.split(/(?<=[.!?])\s+/);

  return sentences.map((sentence, sIdx) => {
    const trimmed = sentence.trim();
    const spacer = sIdx < sentences.length - 1 ? ' ' : '';

    // Auto-bold directive / rule / warning sentences (e.g. "Never start variable names with numbers.")
    if (DIRECTIVE_SENTENCE_REGEX.test(trimmed) && trimmed.length <= 140) {
      return (
        <React.Fragment key={`${keyPrefix}_s_${sIdx}`}>
          <strong className="font-bold text-[#111827]">
            {trimmed.replace(/\*\*/g, '')}
          </strong>
          {spacer}
        </React.Fragment>
      );
    }

    // Auto-bold definition subject (e.g. "A variable is a named storage location...")
    const defMatch = trimmed.match(/^((?:A|An|The)\s+[A-Za-z0-9_\s-]{2,35}?)\s+(is\s+(?:a|an|the)|refers\s+to|stores|allows)\b(.*)$/i);
    if (defMatch) {
      const [, subject, verb, rest] = defMatch;
      return (
        <React.Fragment key={`${keyPrefix}_def_${sIdx}`}>
          <strong className="font-bold text-[#111827]">{subject}</strong>{' '}
          {verb}
          {renderInlineAutoBold(rest, `${keyPrefix}_drest_${sIdx}`)}
          {spacer}
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={`${keyPrefix}_norm_${sIdx}`}>
        {renderInlineAutoBold(sentence, `${keyPrefix}_in_${sIdx}`)}
        {spacer}
      </React.Fragment>
    );
  });
}

/**
 * RichLessonText:
 * Automatically bolds headings, numbered/bulleted lead-ins, colon labels,
 * key definition subjects, directive sentences, markdown **bold**, and technical terms
 * across all student learning notes & multilingual explanations.
 */
export const RichLessonText: React.FC<RichLessonTextProps> = ({
  text,
  className,
  disableAutoBold = false,
}) => {
  if (!text || !text.trim()) return null;

  const lines = text.split('\n');

  return (
    <div className={cn('space-y-1.5', className)}>
      {lines.map((rawLine, lineIdx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={`empty_${lineIdx}`} className="h-1" />;
        }

        // 1. Standalone heading / subheading line (markdown ##, colon suffix, or short heading line)
        const cleanHeadingLine = line.replace(/^#{1,6}\s+/, '');
        const isStandaloneHeading =
          /^#{1,6}\s+/.test(line) ||
          (line.length <= 95 &&
            (line.endsWith(':') ||
              (!line.endsWith('.') &&
                !line.endsWith(',') &&
                !line.endsWith(';') &&
                !line.includes('=') &&
                (line.split(/\s+/).length <= 12 || /^\d+[\.\)]\s+/.test(line)))));

        if (isStandaloneHeading && !disableAutoBold) {
          return (
            <div key={`line_h_${lineIdx}`} className="font-extrabold text-[#111827] pt-1">
              {cleanHeadingLine.replace(/\*\*/g, '')}
            </div>
          );
        }

        // 2. Numbered / bulleted lead-in with colon or spaced dash (e.g. "1. Case-sensitive: Age and age...")
        const leadInMatch =
          line.match(/^((?:\d+[\.\)]|\-|\•|\*)\s+)?([^:]{2,65}:)\s+(.+)$/) ||
          line.match(/^((?:\d+[\.\)]|\-|\•|\*)\s+)?(.{2,60}\s+[–—-]\s+)(.+)$/);
        if (leadInMatch && !disableAutoBold) {
          const [, bulletPrefix = '', leadLabel, bodyText] = leadInMatch;
          // Avoid false positives on URLs like "https://..."
          if (!leadLabel.includes('http') && !leadLabel.includes('=')) {
            return (
              <div key={`line_lead_${lineIdx}`} className="leading-relaxed">
                <strong className="font-extrabold text-[#111827]">
                  {bulletPrefix}
                  {leadLabel.replace(/\*\*/g, '')}
                </strong>{' '}
                {renderSentencesWithAutoBold(bodyText.trim(), `lb_${lineIdx}`)}
              </div>
            );
          }
        }

        // 3. Standard line with sentence-level & inline auto-bold
        return (
          <div key={`line_${lineIdx}`} className="leading-relaxed">
            {renderSentencesWithAutoBold(line, `ls_${lineIdx}`, disableAutoBold)}
          </div>
        );
      })}
    </div>
  );
};
