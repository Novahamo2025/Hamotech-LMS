import React, { useState } from 'react';
import { progressService } from '../../services/progressService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { MessageSquareHeart, Star, CheckCircle2, Send } from 'lucide-react';

export const CourseFeedbackPage: React.FC = () => {
  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<string>('lecture_clarity');
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);
    try {
      await progressService.submitFeedback({
        courseId: 'crs_py_101',
        rating,
        category,
        feedbackText,
      });
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquareHeart className="w-5 h-5 text-[#D92332]" />
          <h1 className="text-xl font-black text-[#20242B]">
            Student Course & Faculty Feedback
          </h1>
        </div>
        <p className="text-xs text-[#737B88] leading-relaxed">
          Your feedback is reviewed directly by the HAMOTECH Academic Board to continuously 
          enhance curriculum clarity, coding practice difficulty, and regional language translations.
        </p>
      </div>

      <Card className="p-6 sm:p-8 space-y-5">
        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[#20242B]">Feedback Recorded Successfully</h3>
            <p className="text-xs text-[#737B88] max-w-sm mx-auto">
              Thank you for helping us make HAMOTECH LMS the most empowering software training experience!
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSubmitted(false);
                setFeedbackText('');
              }}
            >
              Submit Another Review
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Star Rating */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#20242B]">
                Overall Learning Satisfaction Rating:
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-7 h-7 ${star <= rating ? 'fill-amber-400' : 'text-gray-300'}`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-[#20242B] ml-2">{rating} out of 5</span>
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#20242B]">Feedback Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
              >
                <option value="lecture_clarity">Concept Explanation & Lecture Quality</option>
                <option value="coding_exercises">5-Program Coding Exercises & Sandboxes</option>
                <option value="multilingual">Regional Language Explanations (Telugu / Tamil)</option>
                <option value="mcq_assessments">MCQ Sets & Mock Examination</option>
                <option value="mentor_support">Doubt Support & Mentor Guidance</option>
              </select>
            </div>

            {/* Comments */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#20242B]">
                Detailed Comments & Suggestions <span className="text-[#D92332]">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="What did you enjoy most about this module? Which concepts or sandbox exercises need further explanation?"
                className="w-full rounded-lg border border-[#E5E7EB] p-3 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
              />
            </div>

            <Button type="submit" isLoading={isSubmitting} leftIcon={<Send className="w-4 h-4" />}>
              Submit Feedback
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};
