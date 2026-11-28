import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from '../components/navigation/LanguageSwitcher';

const LanguageTestProbe = () => {
  const { currentLanguage, activeLanguageMeta } = useLanguage();
  return (
    <div>
      <LanguageSwitcher />
      <div data-testid="current-lang">{currentLanguage}</div>
      <div data-testid="native-label">{activeLanguageMeta.nativeLabel}</div>
    </div>
  );
};

describe('Multi-Language Switching Tests', () => {
  it('defaults to English and allows switching to Telugu and Tamil', async () => {
    render(
      <LanguageProvider>
        <LanguageTestProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('current-lang').textContent).toBe('en');

    // Open language dropdown
    const switchBtn = screen.getByLabelText(/Select learning language/i);
    fireEvent.click(switchBtn);

    // Click Telugu
    const teluguBtn = screen.getByText('తెలుగు');
    fireEvent.click(teluguBtn);

    expect(screen.getByTestId('current-lang').textContent).toBe('te');
    expect(screen.getByTestId('native-label').textContent).toBe('తెలుగు');

    // Switch to Tamil
    fireEvent.click(screen.getByLabelText(/Select learning language/i));
    const tamilBtn = screen.getByText('தமிழ்');
    fireEvent.click(tamilBtn);

    expect(screen.getByTestId('current-lang').textContent).toBe('ta');
    expect(screen.getByTestId('native-label').textContent).toBe('தமிழ்');

    // Switch to Malay (Singapore)
    fireEvent.click(screen.getByLabelText(/Select learning language/i));
    const malayBtn = screen.getByText('Melayu');
    fireEvent.click(malayBtn);

    expect(screen.getByTestId('current-lang').textContent).toBe('ms');
    expect(screen.getByTestId('native-label').textContent).toBe('Melayu');
  });
});
