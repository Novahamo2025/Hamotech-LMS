import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Languages, Save, CheckCircle2, FileEdit } from 'lucide-react';
import { MOCK_TOPIC_TUTORIAL, MOCK_TOPIC_LOCALIZATIONS } from '../../data/mockData';

export const ContentAdminMultilingualLessons: React.FC = () => {
  const [activeLang, setActiveLang] = useState<'en' | 'te' | 'ta'>('te');
  const [title, setTitle] = useState(
    MOCK_TOPIC_LOCALIZATIONS['top_11']['te'].title || ''
  );
  const [simpleExplanation, setSimpleExplanation] = useState(
    MOCK_TOPIC_LOCALIZATIONS['top_11']['te'].simpleExplanation || ''
  );
  const [whyThisMatters, setWhyThisMatters] = useState(
    MOCK_TOPIC_LOCALIZATIONS['top_11']['te'].whyThisMatters || ''
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleLangChange = (lang: 'en' | 'te' | 'ta') => {
    setActiveLang(lang);
    if (lang === 'en') {
      setTitle(MOCK_TOPIC_TUTORIAL['top_11'].content.title);
      setSimpleExplanation(MOCK_TOPIC_TUTORIAL['top_11'].content.simpleExplanation);
      setWhyThisMatters(MOCK_TOPIC_TUTORIAL['top_11'].content.whyThisMatters);
    } else {
      const loc = MOCK_TOPIC_LOCALIZATIONS['top_11'][lang];
      setTitle(loc?.title || '');
      setSimpleExplanation(loc?.simpleExplanation || '');
      setWhyThisMatters(loc?.whyThisMatters || '');
    }
    setSavedSuccess(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 mb-1">
          <Languages className="w-5 h-5 text-[#D92332]" />
          <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
            Multilingual Lesson &amp; Explanation Authoring
          </h1>
        </div>
        <p className="text-xs text-[#737B88]">
          Curate localized terminology, line-by-line breakdowns, and real-world analogies across 
          English, Andhra Telugu and Chennai Tamil.
        </p>
      </div>

      <Card className="p-6 space-y-5">
        {/* Topic & Language Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Editing Topic</span>
            <h3 className="text-sm font-bold text-[#20242B]">Topic 11: For Loops, Range() and Iterables</h3>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl text-xs">
            {[
              { id: 'en', label: 'English' },
              { id: 'te', label: 'తెలుగు (Telugu)' },
              { id: 'ta', label: 'தமிழ் (Tamil)' },
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => handleLangChange(l.id as any)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeLang === l.id
                    ? 'bg-[#D92332] text-white shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-[#20242B]">Localized Topic Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#20242B]">Simple Concept Explanation</label>
            <textarea
              rows={4}
              value={simpleExplanation}
              onChange={(e) => setSimpleExplanation(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-xs text-[#20242B] leading-relaxed focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#20242B]">Why This Concept Matters (Regional Context)</label>
            <textarea
              rows={3}
              value={whyThisMatters}
              onChange={(e) => setWhyThisMatters(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-xs text-[#20242B] leading-relaxed focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>

          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Language translation published to live student learning portal!</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit" leftIcon={<Save className="w-4 h-4" />}>
              Save &amp; Publish Translation
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
