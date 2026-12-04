import React, { useState, useEffect, useRef } from 'react';
import { MonacoCodeEditor } from './MonacoCodeEditor';
import { codingService } from '../../services/codingService';
import { Play, RotateCcw, Copy, Check, Terminal, Code2, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { LanguageCode } from '../../types';
import { UI_I18N } from '../../data/multilingualContent';

interface InlineCodeSandboxProps {
  initialCode: string;
  title?: string;
  expectedOutput?: string;
  language?: 'python' | 'javascript';
  lang?: LanguageCode;
  className?: string;
}

function guessDefaultStdin(code: string): string {
  const inputCalls = code.match(/input\s*\([^)]*\)/g) || [];
  if (inputCalls.length === 0) return '';
  return inputCalls
    .map((call) => {
      const lower = call.toLowerCase();
      if (lower.includes('age') || lower.includes('num') || lower.includes('marks') || lower.includes('price') || lower.includes('qty')) {
        return '22';
      }
      return 'Ravi';
    })
    .join('\n');
}

export const InlineCodeSandbox: React.FC<InlineCodeSandboxProps> = ({
  initialCode,
  title,
  expectedOutput,
  language = 'python',
  lang = 'en',
  className,
}) => {
  const t = UI_I18N[lang] || UI_I18N.en;
  const resolvedTitle = title || t.interactivePythonExample;
  const [code, setCode] = useState<string>(initialCode);
  const [stdinText, setStdinText] = useState<string>(() => guessDefaultStdin(initialCode));
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [stderrOutput, setStderrOutput] = useState<string>('');
  const [execTimeMs, setExecTimeMs] = useState<number | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [shouldMountMonaco, setShouldMountMonaco] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(initialCode);
    setStdinText(guessDefaultStdin(initialCode));
    setConsoleOutput('');
    setStderrOutput('');
    setExitCode(null);
    setExecTimeMs(null);
  }, [initialCode]);

  // Lazy-mount Monaco when visible in/near viewport so pages with many examples stay instant
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setShouldMountMonaco(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMountMonaco(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const lineCount = Math.max(1, code.split('\n').length);
  const editorHeightPx = Math.min(340, Math.max(116, lineCount * 22 + 34));
  const needsStdin = /\binput\s*\(/.test(code);

  const hasMeaningfulExpected =
    Boolean(expectedOutput) &&
    expectedOutput !== 'Output calculated' &&
    expectedOutput !== 'Code executed successfully.';

  const handleRun = async () => {
    setIsRunning(true);
    setConsoleOutput('');
    setStderrOutput('');
    setExitCode(null);
    try {
      const res = await codingService.executeCode({
        code,
        language,
        stdin: needsStdin ? stdinText : undefined,
      });
      setExitCode(res.exitCode);
      setExecTimeMs(res.executionTimeMs);
      if (res.stderr) {
        setStderrOutput(res.stderr);
      }
      if (res.stdout) {
        setConsoleOutput(res.stdout);
      } else if (!res.stderr && res.exitCode === 0) {
        setConsoleOutput('✓ Executed cleanly (Exit 0). Add print(...) statements to observe variable values in the console.');
      }
    } catch {
      setExitCode(1);
      setStderrOutput('Sandbox execution error. Please check your syntax and try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(initialCode);
    setStdinText(guessDefaultStdin(initialCode));
    setConsoleOutput('');
    setStderrOutput('');
    setExitCode(null);
    setExecTimeMs(null);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const normalizedOut = consoleOutput.trim();
  const normalizedExpected = (expectedOutput || '').trim();
  const matchesExpected =
    hasMeaningfulExpected &&
    exitCode === 0 &&
    normalizedOut.length > 0 &&
    normalizedOut === normalizedExpected;

  return (
    <div
      ref={containerRef}
      className={cn(
        'rounded-xl overflow-hidden border border-gray-300 shadow-xs bg-[#1E1E1E]',
        className
      )}
    >
      {/* Top Toolbar */}
      <div className="px-4 py-2 bg-[#252526] flex items-center justify-between text-xs border-b border-gray-700/80 flex-wrap gap-2">
        <span className="font-bold flex items-center gap-2 text-gray-100 font-mono">
          <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{resolvedTitle}</span>
          <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded bg-gray-700/80 text-gray-300 uppercase">
            {t.editableSandbox}
          </span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 rounded-md text-[11px] text-gray-300 hover:text-white hover:bg-gray-700/70 flex items-center gap-1 cursor-pointer transition"
            title={t.copy}
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? t.copied : t.copy}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-2 py-1 rounded-md text-[11px] text-gray-300 hover:text-white hover:bg-gray-700/70 flex items-center gap-1 cursor-pointer transition"
            title={t.reset}
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.reset}</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer transition disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>{isRunning ? t.running : t.runAndTest}</span>
          </button>
        </div>
      </div>

      {/* Interactive Editable Code Editor */}
      <div>
        {shouldMountMonaco ? (
          <MonacoCodeEditor
            code={code}
            onChange={(val) => setCode(val ?? '')}
            language={language}
            height={`${editorHeightPx}px`}
            theme="vs-dark"
          />
        ) : (
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            style={{ height: `${editorHeightPx}px` }}
            className="w-full p-4 bg-[#1E1E1E] text-gray-100 font-mono text-[13px] leading-5 resize-none focus:outline-none"
          />
        )}
      </div>

      {/* Optional stdin box when example calls input() */}
      {needsStdin && (
        <div className="px-4 py-2 bg-[#161B22] border-t border-gray-800 flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
          <span className="text-[11px] font-bold text-amber-300 shrink-0">
            {t.testInputStdin}
          </span>
          <input
            type="text"
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
            placeholder={t.enterInputPlaceholder}
            className="flex-1 px-2.5 py-1 bg-[#0D1117] border border-gray-700 rounded-md text-xs font-mono text-gray-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      )}

      {/* Live Sandbox Output & Expected Output */}
      {(consoleOutput || stderrOutput || hasMeaningfulExpected) && (
        <div className="p-3.5 bg-[#0D1117] border-t border-gray-800 font-mono text-xs space-y-2">
          {(consoleOutput || stderrOutput) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold">
                <span className={cn('flex items-center gap-1.5', stderrOutput ? 'text-rose-400' : 'text-emerald-400')}>
                  <Terminal className="w-3 h-3" />
                  <span>{t.sandboxOutputLabel}</span>
                  {matchesExpected && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.matchesExpected}
                    </span>
                  )}
                  {stderrOutput && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      <AlertCircle className="w-3 h-3" />
                      {t.runtimeErrorLabel}
                    </span>
                  )}
                </span>
                {execTimeMs !== null && (
                  <span className="text-gray-500 font-normal">{execTimeMs} ms</span>
                )}
              </div>
              {consoleOutput && (
                <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">{consoleOutput}</pre>
              )}
              {stderrOutput && (
                <pre className="text-rose-300 whitespace-pre-wrap leading-relaxed">{stderrOutput}</pre>
              )}
            </div>
          )}

          {hasMeaningfulExpected && (
            <div className={cn((consoleOutput || stderrOutput) ? 'pt-2 border-t border-gray-800/80' : '')}>
              <div className="text-[10px] uppercase font-bold text-gray-400 pb-0.5">
                {t.expectedOutputLabel}
              </div>
              <pre className="text-gray-300 whitespace-pre-wrap">{expectedOutput}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
