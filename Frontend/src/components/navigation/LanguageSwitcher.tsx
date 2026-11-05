import React, { useState, useRef, useEffect } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../context/LanguageContext';
import { Languages, ChevronDown, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export const LanguageSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { currentLanguage, setLanguage, activeLanguageMeta } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select learning language"
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#20242B] hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-2xs',
          isOpen && 'border-[#D92332] ring-1 ring-[#D92332]'
        )}
      >
        <Languages className="w-3.5 h-3.5 text-[#D92332]" />
        {!compact ? (
          <span className="flex items-center gap-1.5">
            <span>{activeLanguageMeta.label}</span>
            <span className="text-[#737B88] font-normal">({activeLanguageMeta.nativeLabel})</span>
          </span>
        ) : (
          <span>{activeLanguageMeta.nativeLabel}</span>
        )}
        <ChevronDown className="w-3 h-3 text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl shadow-elevated border border-[#E5E7EB] py-1.5 z-50">
          <div className="px-3 py-1.5 border-b border-gray-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#737B88]">
              Learning Explanations Language
            </p>
          </div>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors hover:bg-red-50/60',
                  isSelected ? 'bg-red-50 text-[#D92332] font-bold' : 'text-[#20242B]'
                )}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span>{lang.nativeLabel}</span>
                    <span className="text-[11px] text-[#737B88] font-normal">({lang.label})</span>
                  </div>
                  <span className="text-[10px] text-gray-400 block">{lang.region}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#D92332]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
