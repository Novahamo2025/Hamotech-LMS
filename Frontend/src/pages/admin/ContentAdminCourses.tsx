import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BookOpen, Layers, Plus, Edit3, Trash2, CheckCircle2 } from 'lucide-react';
import { MOCK_COURSES, MOCK_MODULES } from '../../data/mockData';

export const ContentAdminCourses: React.FC = () => {
  const [courses] = useState(MOCK_COURSES);
  const [modules] = useState(MOCK_MODULES);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              Course, Module &amp; Topic Hierarchy
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Content Admin Portal: Manage curriculum architecture, syllabus modules, and gateway pass thresholds.
          </p>
        </div>

        <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
          Create New Module
        </Button>
      </div>

      <div className="space-y-4">
        {modules.map((m) => (
          <Card key={m.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Badge variant="moduleState" moduleState={m.state} size="sm" />
                  <span className="text-xs font-bold text-gray-500 font-mono">ORDER #{m.order}</span>
                </div>
                <h3 className="text-sm font-bold text-[#20242B]">{m.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" leftIcon={<Edit3 className="w-3.5 h-3.5" />}>
                  Edit Module
                </Button>
                <Button size="sm" variant="outline" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Add Topic
                </Button>
              </div>
            </div>

            {/* Topics inside */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
              {m.topics.map((t, idx) => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-lg border border-gray-200 bg-gray-50/60 text-xs space-y-1 hover:border-[#D92332] transition-colors"
                >
                  <span className="text-[10px] font-bold text-gray-400">Lesson {idx + 1}</span>
                  <p className="font-semibold text-[#20242B] line-clamp-1">{t.title}</p>
                  <p className="text-[10px] text-gray-500">{t.durationMinutes} mins &bull; 5 Exercises</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
