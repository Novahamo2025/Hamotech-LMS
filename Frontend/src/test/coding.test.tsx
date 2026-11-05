import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OutputConsole } from '../components/editor/OutputConsole';
import { TestResultsPanel } from '../components/editor/TestResultsPanel';
import { ExecutionResult } from '../types';
import { codingService } from '../services/codingService';

describe('Coding Sandbox & Execution Components', () => {
  it('displays empty console state before code run', () => {
    render(<OutputConsole result={null} isLoading={false} />);
    expect(screen.getByText(/Click "Run Code" to compile and execute/i)).toBeInTheDocument();
  });

  it('displays loading state while executing code', () => {
    render(<OutputConsole result={null} isLoading={true} />);
    expect(screen.getByText(/Executing on backend sandbox container/i)).toBeInTheDocument();
  });

  it('renders stdout and execution duration', () => {
    const mockResult: ExecutionResult = {
      stdout: 'Hello HAMOTECH!\n',
      stderr: '',
      exitCode: 0,
      executionTimeMs: 48,
      testsPassed: 4,
      totalTests: 4,
      testDetails: [],
    };

    render(<OutputConsole result={mockResult} isLoading={false} />);
    expect(screen.getByText(/Hello HAMOTECH!/i)).toBeInTheDocument();
    expect(screen.getByText(/48 ms/i)).toBeInTheDocument();
    expect(screen.getByText(/Exit 0/i)).toBeInTheDocument();
  });

  it('renders automated test case details with passed/failed assertions', () => {
    const mockResult: ExecutionResult = {
      stdout: '',
      stderr: '',
      exitCode: 0,
      executionTimeMs: 50,
      testsPassed: 1,
      totalTests: 2,
      testDetails: [
        { passed: true, input: 'sum_even_numbers(6)', expected: '12', actual: '12' },
        { passed: false, input: 'sum_even_numbers(10)', expected: '30', actual: '0', error: 'AssertionError' },
      ],
    };

    render(<TestResultsPanel result={mockResult} />);
    expect(screen.getByText('1 / 2 Passed')).toBeInTheDocument();
    expect(screen.getByText('Test Case #1')).toBeInTheDocument();
    expect(screen.getByText('Test Case #2')).toBeInTheDocument();
  });

  it('executes python code via codingService contract', async () => {
    const result = await codingService.executeCode({
      code: 'print("HAMOTECH LMS")',
      language: 'python',
      testCases: [{ input: 'main()', expectedOutput: 'HAMOTECH LMS' }],
    });

    expect(result.exitCode).toBe(0);
    expect(result.executionTimeMs).toBeGreaterThan(0);
    expect(result.totalTests).toBe(1);
  });
});
