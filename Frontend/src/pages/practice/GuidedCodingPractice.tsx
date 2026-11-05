import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MonacoCodeEditor } from '../../components/editor/MonacoCodeEditor';
import { OutputConsole } from '../../components/editor/OutputConsole';
import { TestResultsPanel } from '../../components/editor/TestResultsPanel';
import { codingService } from '../../services/codingService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ExecutionResult } from '../../types';
import { 
  Code2, 
  Play, 
  RotateCcw, 
  Lightbulb, 
  CheckCircle2, 
  ChevronRight, 
  BookOpen, 
  ArrowLeft 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const GuidedCodingPractice: React.FC = () => {
  const { courseId = 'crs_py_101', exerciseId = 'ex_1' } = useParams<{ courseId?: string; exerciseId?: string }>();

  const starter = `def sum_even_numbers(n: int) -> int:
    """
    Calculate and return the sum of all even numbers from 1 to n inclusive.
    Example: n = 10 -> 2 + 4 + 6 + 8 + 10 = 30
    """
    total = 0
    # Write your for loop here
    
    return total

print(sum_even_numbers(10))
`;

  const [code, setCode] = useState<string>(starter);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);

  const testCases = [
    { input: 'sum_even_numbers(10)', expectedOutput: '30' },
    { input: 'sum_even_numbers(6)', expectedOutput: '12' },
    { input: 'sum_even_numbers(1)', expectedOutput: '0' },
  ];

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await codingService.executeCode({
        code,
        language: 'python',
        exerciseId,
        testCases,
      });
      setResult(res);

      if (res.testsPassed === res.totalTests && res.totalTests > 0) {
        confetti({ particleCount: 50, spread: 60 });
      }
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-[#E5E7EB]">
        <Link
          to={`/courses/${courseId}/learn/top_11`}
          className="text-xs font-bold text-[#737B88] hover:text-[#D92332] flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to 3-Col Topic Reader
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">Easy</Badge>
          <span className="text-xs font-bold text-[#20242B]">Guided Coding Sandbox #01</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Problem & Instructions (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#20242B]">
              Exercise: Even Numbers Accumulator
            </h2>
            <p className="text-xs text-[#737B88] leading-relaxed">
              Write a Python function <code className="text-[#D92332] font-mono font-bold">sum_even_numbers(n)</code> that takes a positive integer n and sums all even numbers between 1 and n inclusive.
            </p>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-xs">
              <h4 className="font-bold text-[#20242B]">Sample Input / Output:</h4>
              <pre className="font-mono text-[11px] text-gray-700 bg-white p-2.5 rounded border border-gray-200">
Input: 10
Output: 30 (2 + 4 + 6 + 8 + 10)
              </pre>
            </div>

            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                Hint
              </div>
              <p className="text-[11px] leading-relaxed">
                Use range with a step: <code className="font-mono bg-white px-1 rounded">range(2, n + 1, 2)</code> or an if condition <code className="font-mono bg-white px-1 rounded">if i % 2 == 0</code> inside the loop.
              </p>
            </div>
          </Card>
        </div>

        {/* Right: Monaco Editor & Output (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <span className="text-xs font-bold text-[#20242B] flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#D92332]" />
                solution.py
              </span>
              <button
                onClick={() => setCode(starter)}
                className="text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            <MonacoCodeEditor
              code={code}
              onChange={(val) => setCode(val || '')}
              height="280px"
            />

            <Button
              onClick={handleRun}
              isLoading={isRunning}
              className="w-full"
              leftIcon={<Play className="w-4 h-4 fill-white" />}
            >
              Run Code & Evaluate Tests
            </Button>
          </Card>

          <OutputConsole result={result} isLoading={isRunning} />
          <TestResultsPanel result={result} />
        </div>
      </div>
    </div>
  );
};
