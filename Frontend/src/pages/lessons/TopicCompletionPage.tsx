import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { CheckCircle2, Award, ArrowRight, BookOpen, Code2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export const TopicCompletionPage: React.FC = () => {
  const { courseId = 'crs_py_101', topicId = 'top_11' } = useParams<{ courseId?: string; topicId?: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  }, []);

  return (
    <div className="max-w-xl mx-auto py-12">
      <Card className="p-8 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Topic Mastered!
          </span>
          <h1 className="text-2xl font-black text-[#20242B]">
            Lesson Successfully Completed
          </h1>
          <p className="text-xs text-[#737B88] leading-relaxed">
            You have reviewed all 10 core concepts and passed practical coding exercises. 
            Your progress has been recorded in the academic database.
          </p>
        </div>

        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-[#737B88]">Points Earned:</span>
            <strong className="text-[#20242B]">+50 XP</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#737B88]">Module 2 Progress:</span>
            <strong className="text-emerald-600">62% Complete</strong>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={() => navigate(`/courses/${courseId}/syllabus`)}
            leftIcon={<BookOpen className="w-4 h-4" />}
          >
            Course Syllabus
          </Button>
          <Button
            onClick={() => navigate(`/courses/${courseId}/learn/top_12`)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Next Lesson: Break & Continue
          </Button>
        </div>
      </Card>
    </div>
  );
};
