import React from 'react';
import { Terminal, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { ExecutionResult } from '../../types';

interface OutputConsoleProps {
  result: ExecutionResult | null;
  isLoading?: boolean;
}

export const OutputConsole: React.FC<OutputConsoleProps> = ({ result, isLoading }) => {
  return (
    <div className="bg-[#18181B] rounded-xl border border-gray-800 text-gray-200 overflow-hidden text-xs font-mono">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#202023] border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-gray-300">Terminal Output & Execution Log</span>
        </div>

        {result && (
          <div className="flex items-center gap-3 text-[11px] text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-gray-500" />
              {result.executionTimeMs} ms
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                result.exitCode === 0 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'
              }`}
            >
              Exit {result.exitCode}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 min-h-[110px] max-h-48 overflow-y-auto leading-relaxed">
        {isLoading ? (
          <div className="flex items-center gap-2 text-gray-400 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#D92332] animate-ping" />
            Executing on backend sandbox container...
          </div>
        ) : !result ? (
          <p className="text-gray-500 italic">
            Click &quot;Run Code&quot; to compile and execute in the Python sandbox.
          </p>
        ) : (
          <div className="space-y-2">
            {result.stdout && (
              <pre className="text-gray-200 whitespace-pre-wrap">{result.stdout}</pre>
            )}
            {result.stderr && (
              <pre className="text-red-400 whitespace-pre-wrap bg-red-950/40 p-2 rounded border border-red-900/50">
                {result.stderr}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
