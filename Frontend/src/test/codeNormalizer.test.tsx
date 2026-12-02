import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { normalizeLessonBlocks } from '../utils/normalizeLessonBlocks';
import { InlineCodeSandbox } from '../components/editor/InlineCodeSandbox';
import { codingService } from '../services/codingService';

describe('Lesson Code Block Auto-Detection & Inline Sandbox', () => {
  it('extracts inline Python assignments and merges multi-block examples cleanly', () => {
    const rawBlocks: any[] = [
      { id: '1', type: 'paragraph', text: '## Main Python Data Types\nFor example:' },
      { id: '2', type: 'paragraph', text: 'student_name = "Ravi"\nage = 22\nmarks = 85.5\nHere:' },
      { id: '3', type: 'paragraph', text: '- `student_name` stores `"Ravi"`.' },
      { id: '4', type: 'code', title: 'Demonstration Code', code: 'product_price = 1500\nquantity = 2', expected_output: 'Output calculated' },
      { id: '5', type: 'paragraph', text: 'total_amount = product_price * quantity' },
      { id: '6', type: 'paragraph', text: 'print("Total Amount:", total_amount)' },
      { id: '7', type: 'paragraph', text: 'Output:' },
      { id: '8', type: 'paragraph', text: 'Total Amount: 3000' },
    ];

    const normalized = normalizeLessonBlocks(rawBlocks);

    // Block 1: '## Main Python Data Types\nFor example:' kept as prose, NOT code
    expect(normalized[0]).toMatchObject({ type: 'paragraph', text: '## Main Python Data Types\nFor example:' });
    // Block 2: Extracted code block for student_name / age / marks
    expect(normalized[1]).toMatchObject({
      type: 'code',
      code: 'student_name = "Ravi"\nage = 22\nmarks = 85.5',
    });
    // Block 3: 'Here:' split back to prose
    expect(normalized[2]).toMatchObject({ type: 'paragraph', text: 'Here:' });
    // Block 4: Bullet prose preserved as paragraph
    expect(normalized[3]).toMatchObject({ type: 'paragraph', text: '- `student_name` stores `"Ravi"`.' });
    // Block 5: Merged code example with attached Expected Output
    expect(normalized[4]).toMatchObject({
      type: 'code',
      code: 'product_price = 1500\nquantity = 2\ntotal_amount = product_price * quantity\nprint("Total Amount:", total_amount)',
      expected_output: 'Total Amount: 3000',
    });
    expect(normalized).toHaveLength(5);
  });

  it('allows editing code and running sandbox test inside InlineCodeSandbox', async () => {
    const execSpy = vi.spyOn(codingService, 'executeCode').mockResolvedValue({
      stdout: 'Ravi 22 85.5\n',
      stderr: '',
      exitCode: 0,
      executionTimeMs: 12,
      testsPassed: 1,
      totalTests: 1,
      testDetails: [],
    });

    render(
      <InlineCodeSandbox
        initialCode={'student_name = "Ravi"\nage = 22\nprint(student_name, age)'}
        title="Example Sandbox"
      />
    );

    const runBtn = screen.getByRole('button', { name: /Run & Test/i });
    fireEvent.click(runBtn);

    await waitFor(() => {
      expect(execSpy).toHaveBeenCalled();
      expect(screen.getByText(/Ravi 22 85.5/)).toBeInTheDocument();
    });

    execSpy.mockRestore();
  });
});
