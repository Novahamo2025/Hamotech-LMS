import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Clock,
  Star,
  RotateCw,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Laptop,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { COURSE_CARD_I18N } from '../../data/publicI18n';
import { PopularCourseItem } from '../../services/publicService';
import { EnrollAuthModal } from './EnrollAuthModal';

interface CourseFlipCardProps {
  course: PopularCourseItem;
  index: number;
  fallbackImage: string;
}

/**
 * 3D Flip Course Card for "Trending Software Programs".
 * Automatically executes a staggered 3D flip reveal when scrolled into the viewport,
 * and supports manual flip toggling to preview quick program highlights.
 */
export const CourseFlipCard: React.FC<CourseFlipCardProps> = ({
  course,
  index,
  fallbackImage,
}) => {
  const { isAuthenticated, role } = useAuth();
  const { currentLanguage } = useLanguage();
  const tc = COURSE_CARD_I18N[currentLanguage] || COURSE_CARD_I18N.en;
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(stageRef, { once: false, amount: 0.12 });
  const prefersReducedMotion = useReducedMotion();

  const [isManualFlipped, setIsManualFlipped] = useState(false);
  const [entranceCompleted, setEntranceCompleted] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Public cards link to public course details unless already signed in as a student
  const syllabusPath =
    isAuthenticated && role === 'student'
      ? '/dashboard'
      : `/courses/${course.slug || course.id}`;

  const handleEnrollClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated || role !== 'student') {
      setShowAuthModal(true);
      return;
    }
    navigate('/dashboard');
  };

  // Reset flip state cleanly when scrolled completely out of viewport so scrolling back replays the reveal
  useEffect(() => {
    if (!isInView) {
      setEntranceCompleted(false);
      setIsManualFlipped(false);
    }
  }, [isInView]);

  const courseImg = course.image || fallbackImage;
  const localizedMeta = tc.localizedCourseText[course.slug || ''];
  const displayTitle = localizedMeta?.title || course.title;
  const displayTagline = localizedMeta?.tagline || course.tagline;
  const displayDuration = localizedMeta?.duration || course.duration;
  const badgeText = localizedMeta?.badge || course.badge || 'Trending';
  const ratingText = course.rating || '4.9';
  const studentsCount = course.students_count || '500+';

  const targetRotateY = prefersReducedMotion
    ? isManualFlipped
      ? 180
      : 0
    : isInView
    ? isManualFlipped
      ? 180
      : 0
    : -180;

  return (
    <div
      ref={stageRef}
      style={{ perspective: '1400px' }}
      className="h-full"
    >
      <motion.div
        style={{ transformStyle: 'preserve-3d' }}
        initial={
          prefersReducedMotion
            ? { opacity: 1, rotateY: 0, y: 0, scale: 1 }
            : { opacity: 0, rotateY: -180, y: 28, scale: 0.94 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1, rotateY: targetRotateY, y: 0, scale: 1 }
            : isInView
            ? {
                opacity: 1,
                rotateY: targetRotateY,
                y: 0,
                scale: 1,
              }
            : {
                opacity: 0,
                rotateY: -180,
                y: 28,
                scale: 0.94,
              }
        }
        whileHover={
          !prefersReducedMotion && isInView && !isManualFlipped
            ? { y: -6 }
            : undefined
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.15 }
            : isInView
            ? {
                duration: entranceCompleted || isManualFlipped ? 0.55 : 0.82,
                delay: entranceCompleted || isManualFlipped ? 0 : index * 0.11,
                ease: [0.22, 1, 0.36, 1],
                y: { duration: 0.22, ease: 'easeOut' },
              }
            : { duration: 0.15 }
        }
        onAnimationComplete={() => {
          if (isInView && !entranceCompleted) {
            setEntranceCompleted(true);
          }
        }}
        className="relative h-full w-full"
      >
        {/* ================= FRONT FACE ================= */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(0deg)',
          }}
          className={`relative h-full bg-white rounded-2xl border border-[#E5E7EB] shadow-xs hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between overflow-hidden group ${
            isManualFlipped ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <div>
            {/* Banner Image */}
            <div className="relative h-44 w-full overflow-hidden bg-gray-100">
              <img
                src={courseImg}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/assets/courses/python.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

              <div className="absolute top-3 left-3 bg-[#E52320] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                {badgeText}
              </div>

              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs text-gray-800 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#E52320]" />
                <span>{displayDuration}</span>
              </div>

              <div className="absolute bottom-2.5 left-3 text-white text-[11px] font-medium drop-shadow-xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{currentLanguage === 'en' ? (course.level || tc.levelFallback) : tc.levelFallback}</span>
              </div>
            </div>

            {/* Course Body */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{ratingText}</span>
                  <span className="text-gray-400 font-normal">({studentsCount})</span>
                </div>
                <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  {tc.placement100}
                </span>
              </div>

              <h3 className="font-extrabold text-base text-[#111827] group-hover:text-[#E52320] transition-colors line-clamp-1">
                {displayTitle}
              </h3>

              {displayTagline && (
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                  {displayTagline}
                </p>
              )}

              {course.skills && course.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {course.skills.slice(0, 3).map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="bg-gray-100 group-hover:bg-red-50 group-hover:text-[#E52320] text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Card Action Footer */}
          <div className="p-5 pt-0">
            <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between gap-2">
              <Link
                to="/contact#book-demo"
                className="text-[11px] font-bold text-gray-600 hover:text-[#E52320] flex items-center gap-1"
              >
                <span>{tc.bookDemo}</span>
              </Link>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsManualFlipped(true);
                }}
                className="text-[10px] font-semibold text-gray-500 hover:text-[#E52320] bg-gray-50 hover:bg-red-50 px-2 py-1 rounded-md border border-gray-200/70 transition-colors flex items-center gap-1 cursor-pointer"
                title={tc.flipTooltip}
              >
                <RotateCw className="w-3 h-3" />
                <span>{tc.highlights}</span>
              </button>

              <Link
                to={syllabusPath}
                className="text-[11px] font-bold text-gray-600 hover:text-[#E52320] hover:underline"
              >
                <span>{tc.syllabusArrow}</span>
              </Link>

              <button
                type="button"
                onClick={handleEnrollClick}
                className="text-xs font-bold bg-[#E52320] hover:bg-[#C51D1A] text-white px-2.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1 transition cursor-pointer"
              >
                <span>{tc.enrollNow}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* ================= BACK FACE ================= */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className={`absolute inset-0 h-full w-full rounded-2xl bg-gradient-to-br from-[#111827] via-[#1F2937] to-[#7F1D1D] text-white border border-red-500/30 shadow-xl p-5 flex flex-col justify-between overflow-hidden ${
            isManualFlipped ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Decorative glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-red-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 bg-white/10 border border-white/15 text-red-200 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>{badgeText}</span>
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsManualFlipped(false);
                }}
                className="text-[11px] font-bold text-gray-200 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                <span>{tc.front}</span>
              </button>
            </div>

            <div>
              <h4 className="font-extrabold text-base text-white leading-snug line-clamp-2">
                {displayTitle}
              </h4>
              <p className="text-[11px] text-red-200/90 font-medium mt-0.5">
                {displayDuration} &bull; {currentLanguage === 'en' ? (course.level || tc.levelFallback) : tc.levelFallback}
              </p>
            </div>

            <ul className="space-y-2 text-[11px] text-gray-200 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{tc.bullets[0]}</span>
              </li>
              <li className="flex items-center gap-2">
                <Laptop className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{tc.bullets[1]}</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-red-300 shrink-0" />
                <span>{tc.bullets[2]}</span>
              </li>
            </ul>

            {course.skills && course.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {course.skills.slice(0, 4).map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className="bg-white/10 border border-white/15 text-white text-[10px] font-medium px-2 py-0.5 rounded-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="relative z-10 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
            <Link
              to={syllabusPath}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition"
            >
              {tc.fullSyllabus}
            </Link>
            <button
              type="button"
              onClick={handleEnrollClick}
              className="flex-1 justify-center px-3 py-2 rounded-lg bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-md transition flex items-center gap-1 cursor-pointer"
            >
              <span>{tc.enrollNow}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>

      <EnrollAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        courseTitle={displayTitle}
        courseSlug={course.slug}
      />
    </div>
  );
};
