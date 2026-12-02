import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RichLessonText } from '../components/common/RichLessonText';

describe('RichLessonText Auto-Bold Formatter', () => {
  it('auto-bolds standalone headings, numbered colon lead-ins, directive sentences, and technical terms', () => {
    const sample = [
      'Variables in Python',
      'A variable is a named storage location used to hold data. Always choose meaningful names.',
      '1. Case-sensitive: Age and age are distinct.',
      'Use `print()` and **explicit bold** cleanly in Python.',
    ].join('\n');

    const { container } = render(<RichLessonText text={sample} />);

    // Standalone heading
    expect(screen.getByText('Variables in Python')).toHaveClass('font-extrabold');

    // Auto-bolded definition subject, directive sentence, and numbered lead-in
    const strongElements = Array.from(container.querySelectorAll('strong')).map((el) => el.textContent);
    expect(strongElements).toContain('A variable');
    expect(strongElements).toContain('Always choose meaningful names.');
    expect(strongElements).toContain('1. Case-sensitive:');
    expect(strongElements).toContain('explicit bold');
    expect(strongElements).toContain('Python');

    // Inline function pill
    const codeElements = Array.from(container.querySelectorAll('code')).map((el) => el.textContent);
    expect(codeElements).toContain('print()');
  });
});
