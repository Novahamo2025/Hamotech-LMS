import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from '../components/navigation/LanguageSwitcher';
import {
  SIDEBAR_TOPICS_I18N,
  isMixedOrUntranslatedTitle,
  translateCourseTitle,
  translateCurriculumTitle,
} from '../data/multilingualContent';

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

  it('rejects mixed English-gloss titles and provides pure single-language curriculum titles', () => {
    expect(isMixedOrUntranslatedTitle('పరిచయం (Introduction) to వేరియబుల్స్ (Variables)', 'te')).toBe(true);
    expect(isMixedOrUntranslatedTitle('Creating and Assigning மாறிகள் (Variables)', 'ta')).toBe(true);
    expect(isMixedOrUntranslatedTitle('Pengenalan to pembolehubah (Variables)', 'ms')).toBe(true);
    expect(isMixedOrUntranslatedTitle('Python Operators', 'te')).toBe(true);
    expect(isMixedOrUntranslatedTitle('Python Operators', 'ms')).toBe(true);

    expect(isMixedOrUntranslatedTitle('వేరియబుల్స్ పరిచయం', 'te')).toBe(false);
    expect(isMixedOrUntranslatedTitle('மாறிகளை உருவாக்குதல் மற்றும் ஒதுக்குதல்', 'ta')).toBe(false);
    expect(isMixedOrUntranslatedTitle('Operator Python', 'ms')).toBe(false);

    expect(translateCurriculumTitle('Python Operators', 'te', '1.11')).toBe('పైథాన్ ఆపరేటర్లు');
    expect(translateCurriculumTitle('Python Operators', 'ta', '3.1')).toBe('பைதான் செயல்பாட்டுக் குறிகள்');
    expect(translateCurriculumTitle('Python Operators', 'ms', '3.1')).toBe('Operator Python');
    expect(translateCourseTitle('Python Basics', 'te')).toBe('పైథాన్ బేసిక్స్');

    // Ensure none of SIDEBAR_TOPICS_I18N contain legacy parenthetical English markers
    for (const [key, entry] of Object.entries(SIDEBAR_TOPICS_I18N)) {
      for (const lang of ['te', 'ta', 'ms'] as const) {
        expect(isMixedOrUntranslatedTitle(entry[lang], lang), `Topic ${key} (${lang})`).toBe(false);
      }
    }
  });
});
