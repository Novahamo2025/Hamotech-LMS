import React, { createContext, useContext, useState } from 'react';
import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', region: 'Global' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', region: 'Andhra / Telangana' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', region: 'Chennai / Tamil Nadu' },
  { code: 'ms', label: 'Malay (Singapore)', nativeLabel: 'Melayu', region: 'Singapore / Malaysia' },
];

interface LanguageContextType {
  currentLanguage: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  activeLanguageMeta: LanguageOption;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('hamotech_lms_lang') as LanguageCode;
    return saved && ['en', 'te', 'ta', 'ms'].includes(saved) ? saved : 'en';
  });

  const handleSetLanguage = (lang: LanguageCode) => {
    setCurrentLanguage(lang);
    localStorage.setItem('hamotech_lms_lang', lang);
  };

  const activeLanguageMeta = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage: handleSetLanguage,
        activeLanguageMeta,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      currentLanguage: 'en' as LanguageCode,
      setLanguage: () => {},
      activeLanguageMeta: SUPPORTED_LANGUAGES[0],
    };
  }
  return context;
};
