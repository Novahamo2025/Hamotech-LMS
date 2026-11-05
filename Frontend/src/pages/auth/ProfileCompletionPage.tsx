import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Sparkles, ArrowRight, Compass, GraduationCap } from 'lucide-react';

export const ProfileCompletionPage: React.FC = () => {
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [yearOfPassing, setYearOfPassing] = useState('2026');
  const [careerGoal, setCareerGoal] = useState('Full Stack Software Engineer');
  const [preferredLang, setPreferredLang] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Lands directly on syllabus page!
      navigate('/courses/crs_py_101/syllabus');
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[#D92332] text-xs font-bold mb-2 border border-red-100">
          <Sparkles className="w-3.5 h-3.5" /> Final Step &bull; Setup Preferences
        </div>
        <h2 className="text-2xl font-black text-[#20242B] tracking-tight">
          Complete Your Learning Profile
        </h2>
        <p className="text-xs text-[#737B88] mt-1">
          Customize your coaching experience and curriculum milestones to match your career goals.
        </p>
      </div>

      <form onSubmit={handleFinish} className="space-y-4 text-xs">
        <div className="space-y-1.5">
          <label className="font-semibold text-[#20242B]">Academic Branch / Specialization</label>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
          >
            <option value="Computer Science & Engineering">Computer Science &amp; Engineering (CSE)</option>
            <option value="Information Technology">Information Technology (IT)</option>
            <option value="Electronics & Communication">Electronics &amp; Communication (ECE)</option>
            <option value="Data Science & AI">Data Science &amp; AI</option>
            <option value="Other">Other Engineering Stream</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-[#20242B]">Year of Graduation</label>
          <select
            value={yearOfPassing}
            onChange={(e) => setYearOfPassing(e.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
          >
            <option value="2025">2025 (Immediate Hiring Drive)</option>
            <option value="2026">2026 (Upcoming Campus Drive)</option>
            <option value="2027">2027</option>
            <option value="2028">2028</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-[#20242B]">Target Career Goal</label>
          <select
            value={careerGoal}
            onChange={(e) => setCareerGoal(e.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
          >
            <option value="Full Stack Software Engineer">Full Stack Python / Web Architect</option>
            <option value="Backend Microservices Specialist">Backend &amp; Cloud Microservices Engineer</option>
            <option value="AI / LLM Application Developer">AI &amp; Generative LLM Developer</option>
            <option value="Frontend UI/UX Architect">Frontend React / TypeScript Architect</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-[#20242B]">Preferred Lecture & Tutorial Language</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'en', label: 'English', sub: 'Global' },
              { id: 'te', label: 'తెలుగు', sub: 'Telugu' },
              { id: 'ta', label: 'தமிழ்', sub: 'Tamil' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => setPreferredLang(lang.id)}
                className={`p-2 rounded-lg border text-center transition-all ${
                  preferredLang === lang.id
                    ? 'border-[#D92332] bg-red-50 text-[#D92332] font-bold ring-1 ring-[#D92332]'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="font-bold">{lang.label}</div>
                <div className="text-[10px] text-gray-400">{lang.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full mt-3"
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Enter LMS Learning Workspace &rarr;
        </Button>
      </form>
    </div>
  );
};
