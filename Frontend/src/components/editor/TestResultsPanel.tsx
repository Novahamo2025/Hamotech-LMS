import React from 'react';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { ExecutionResult } from '../../types';

interface TestResultsPanelProps {
  result: ExecutionResult | null;
}

export const TestResultsPanel: React.FC<TestResultsPanelProps> = ({ result }) => {
  if (!result || !result.testDetails || result.testDetails.length === 0) {
    return null;
  }

  const allPassed = result.testsPassed === result.totalTests;

  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 text-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#D92332]" />
          <span className="font-bold text-[#20242B]">Automated Unit Test Results</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
            allPassed ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {result.testsPassed} / {result.totalTests} Passed
        </span>
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto">
        {result.testDetails.map((td, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg border font-mono transition-colors ${
              td.passed ? 'bg-emerald-50/40 border-emerald-200 text-emerald-950' : 'bg-rose-50/40 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold flex items-center gap-1.5">
                {td.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                )}
                Test Case #{idx + 1}
              </span>
              <span className="text-[10px] text-gray-500 font-sans">
                {td.passed ? 'PASSED' : 'FAILED'}
              </span>
            </div>

            <div className="space-y-0.5 text-[11px]">
              <div>
                <span className="text-gray-500">Input: </span>
                <span className="text-[#20242B] font-semibold">{td.input}</span>
              </div>
              <div>
                <span className="text-gray-500">Expected: </span>
                <span className="text-emerald-700 font-semibold">{td.expected}</span>
              </div>
              {!td.passed && (
                <div>
                  <span className="text-gray-500">Actual: </span>
                  <span className="text-rose-700 font-semibold">{td.actual || 'None'}</span>
                </div>
              )}
              {td.error && <p className="text-rose-600 text-[10px] mt-1">{td.error}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
