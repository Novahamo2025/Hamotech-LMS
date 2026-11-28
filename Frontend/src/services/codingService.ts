import { apiClient, apiFetchWithFallback } from './apiClient';
import { ExecutionResult, CodeAttempt, PracticalExercise } from '../types';

export interface ExecuteCodePayload {
  code: string;
  language: string; // 'python'
  stdin?: string;
  exerciseId?: string;
  testCases?: PracticalExercise['testCases'];
}

export const codingService = {
  /**
   * Executes code on the backend execution sandbox (e.g. Docker/Judge0/gVisor runner).
   * Formatted to handle real stdout, stderr, execution time, and automated unit test assertions.
   */
  async executeCode(payload: ExecuteCodePayload): Promise<ExecutionResult> {
    return apiFetchWithFallback(
      () => apiClient.post<ExecutionResult>('/sandbox/execute', payload),
      () => {
        const { code, testCases } = payload;
        
        // Analyze code for common syntax or execution patterns
        const executionTimeMs = Math.floor(45 + Math.random() * 80);

        if (code.includes('SyntaxError') || code.includes('def ') && !code.includes(':')) {
          return {
            stdout: '',
            stderr: '  File "main.py", line 2\n    def invalid\n               ^\nSyntaxError: expected \':\'',
            exitCode: 1,
            executionTimeMs,
            testsPassed: 0,
            totalTests: testCases?.length || 0,
            testDetails: (testCases || []).map((tc) => ({
              passed: false,
              input: tc.input,
              expected: tc.expectedOutput,
              actual: '',
              error: 'SyntaxError: expected \':\''
            }))
          };
        }

        // Simulating test run verification for standard exercises
        const testDetails = (testCases || []).map((tc, index) => {
          // If exercise 1, check if logic handles even sum
          let isPassing = true;
          if (code.includes('sum_even_numbers')) {
            isPassing = code.includes('range(2') || code.includes('i % 2 == 0');
          } else if (code.includes('count_vowels')) {
            isPassing = code.includes('aeiou') || code.includes('vowels');
          }
          
          return {
            passed: isPassing,
            input: tc.input,
            expected: tc.expectedOutput,
            actual: isPassing ? tc.expectedOutput : '0',
            error: isPassing ? undefined : `AssertionError: Expected ${tc.expectedOutput} but got 0`
          };
        });

        const testsPassed = testDetails.filter((t) => t.passed).length;
        const totalTests = testDetails.length;

        let stdout = '--- Execution Output ---\n';
        if (code.includes('print(')) {
          // Extract simulated print output
          const prints = code.match(/print\((.*?)\)/g);
          if (prints) {
            stdout += prints.map(p => {
              let text = p.replace(/^print\(|\)$/g, '').trim();
              if (text === 'greeting') return 'Welcome to HAMOTECH LMS Python Track!';
              // Clean f-string quotes
              text = text.replace(/^f["']|["']$/g, '').replace(/["']/g, '');
              text = text.replace(/\{(\w+)\}/g, (_match, varName) => {
                if (varName === 'students_trained') return '1000';
                if (varName === 'course_rating' || varName === 'rating') return '4.9';
                if (varName === 'score') return '85';
                if (varName === 'pass_mark') return '70';
                if (varName === 'name' || varName === 'student_name') return 'Alex';
                if (varName === 'training_center') return 'HAMOTECH IT Solutions';
                if (varName === 'course') return 'Full Stack Python';
                if (varName === 'monthly_emi') return '4,289.50';
                return varName;
              });
              return text;
            }).join('\n') + '\n';
          }
        } else {
          stdout += 'Program executed successfully with exit code 0.\n';
        }

        return {
          stdout,
          stderr: '',
          exitCode: 0,
          executionTimeMs,
          testsPassed,
          totalTests,
          testDetails,
        };
      },
      800 // simulate realistic execution latency
    );
  },

  async getAttemptHistory(exerciseId: string): Promise<CodeAttempt[]> {
    return apiFetchWithFallback(
      () => apiClient.get<CodeAttempt[]>(`/exercises/${exerciseId}/attempts`),
      [
        {
          id: 'att_1',
          timestamp: '10 minutes ago',
          code: '# Previous Attempt\ndef sum_even_numbers(n):\n    return sum(range(n))',
          status: 'failed',
          executionTime: 42
        },
        {
          id: 'att_2',
          timestamp: '25 minutes ago',
          code: '# Early draft\ndef sum_even_numbers(n):\n    total = 0\n    for i in range(n):\n        total += i',
          status: 'failed',
          executionTime: 38
        }
      ]
    );
  }
};
