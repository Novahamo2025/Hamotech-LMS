import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { useLearning } from '../../context/LearningContext';
import { Course } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { BookOpen, Clock, Users, Star, ArrowRight, CheckCircle2 } from 'lucide-react';

export const CourseSelector: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { enrolledCourseIds, enrollInCourse } = useLearning();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await courseService.getCourses();
        setCourses(data);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleEnroll = async (courseId: string) => {
    enrollInCourse(courseId);
    await courseService.enrollCourse(courseId);
    navigate(`/courses/${courseId}/syllabus`);
  };

  if (isLoading) {
    return <Spinner size="lg" text="Loading HAMOTECH Course Catalog..." />;
  }

  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2 py-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D92332] bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Software Coaching Institute Catalog
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-[#20242B] tracking-tight">
          Select Your Industry Training Track
        </h1>
        <p className="text-xs sm:text-sm text-[#737B88] leading-relaxed">
          Comprehensive career-launching cohorts featuring direct mentor feedback, daily coding sandboxes, 
          and certified portfolio projects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c) => {
          const isEnrolled = enrolledCourseIds.has(c.id) || c.isEnrolled;
          return (
            <Card key={c.id} className="p-0 overflow-hidden flex flex-col justify-between hover:shadow-elevated transition-all">
              <div>
                <div className="relative h-44 w-full bg-gray-200 overflow-hidden">
                  <img
                    src={c.thumbnail}
                    alt={c.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/90 backdrop-blur-xs text-[#20242B] text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                      {c.level}
                    </span>
                  </div>
                  {isEnrolled && (
                    <div className="absolute top-3 right-3">
                      <span className="bg-[#D92332] text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                        <CheckCircle2 className="w-3 h-3" /> Enrolled
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider">
                    {c.code}
                  </span>
                  <h3 className="text-base font-bold text-[#20242B] leading-snug line-clamp-2">
                    {c.title}
                  </h3>
                  <p className="text-xs text-[#737B88] line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-[#737B88] pt-2 border-t border-gray-100">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {c.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-gray-400" />
                      {c.totalModules} Modules
                    </span>
                    <span className="flex items-center gap-1 text-amber-600 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {c.rating}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                {isEnrolled ? (
                  <Button
                    onClick={() => navigate(`/courses/${c.id}/syllabus`)}
                    className="w-full"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Continue to Syllabus
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => handleEnroll(c.id)}
                    className="w-full"
                  >
                    Enroll in Cohort
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
