import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { 
  Users, 
  HelpCircle, 
  FolderGit2, 
  Award, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  BookOpen,
  Layers,
  Edit3
} from 'lucide-react';
import { MOCK_DOUBTS, MOCK_PROJECT_DETAILS } from '../../data/mockData';
import { adminService, CourseManageItem } from '../../services/adminService';

export const TrainerDashboard: React.FC = () => {
  const [assignedCourses, setAssignedCourses] = useState<CourseManageItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    loadAssignedCourses();
  }, []);

  const loadAssignedCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await adminService.getInstructorAssignedCourses();
      setAssignedCourses(res.assigned_courses || []);
    } catch (e) {
      console.error("Error loading assigned courses:", e);
    } finally {
      setLoadingCourses(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mentor Welcome Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-50 text-[#D92332] text-xs font-bold px-2.5 py-0.5 rounded-full border border-red-100">
              Senior Faculty &bull; Assigned Instructor
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#20242B] mt-1">
            Trainer &amp; Content Studio Console
          </h1>
          <p className="text-xs text-[#737B88] mt-1 max-w-xl">
            Author granular multilingual tutorials, practice programs, mini games, and MCQs for assigned courses uploaded by Super Admin.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-3">
          <Link to="/trainer/studio">
            <Button size="sm" className="bg-[#D92332] text-white hover:bg-[#B71C1C]" leftIcon={<BookOpen className="w-4 h-4" />}>
              Open Content Studio ✍️
            </Button>
          </Link>
          <Link to="/trainer/doubts">
            <Button size="sm" variant="outline" leftIcon={<HelpCircle className="w-4 h-4" />}>
              Doubts Queue (2)
            </Button>
          </Link>
          <Link to="/trainer/projects">
            <Button size="sm" variant="outline" leftIcon={<FolderGit2 className="w-4 h-4" />}>
              Projects (1)
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Assigned Courses</span>
          <p className="text-2xl font-black text-[#20242B]">{assignedCourses.length || 2} Courses</p>
          <p className="text-[11px] text-blue-600 font-medium">Curriculum skeleton assigned by Super Admin</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Assigned Students</span>
          <p className="text-2xl font-black text-[#20242B]">42 Students</p>
          <p className="text-[11px] text-emerald-600 font-medium">Batch 2026-A1 &bull; 95% Active</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Open Doubts</span>
          <p className="text-2xl font-black text-amber-600">2 In Queue</p>
          <p className="text-[11px] text-[#737B88]">Avg resolution time: 24 mins</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Gateway Pass Rate</span>
          <p className="text-2xl font-black text-emerald-600">88.4%</p>
          <p className="text-[11px] text-emerald-700 font-medium">≥ 70/100 threshold met</p>
        </Card>
      </div>

      {/* Assigned Courses & Curriculum Studio Section */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#D92332]" />
              <h2 className="text-base font-bold text-[#20242B]">Assigned Courses &amp; Learning Path Status</h2>
            </div>
            <p className="text-xs text-[#737B88] mt-0.5">
              Super Admin created these courses and learning skeletons. Add notes, code exercises, and mini-games to publish them to students.
            </p>
          </div>
          <Link to="/trainer/studio">
            <Button size="sm" variant="outline" className="text-xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Open Full Studio
            </Button>
          </Link>
        </div>

        {loadingCourses ? (
          <div className="py-8 text-center text-xs text-gray-500">Loading assigned courses...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedCourses.map((course, idx) => {
              const readiness = course.readiness_percentage ?? 0;
              const totalTopics = course.topics_count ?? 0;
              const publishedTopics = course.published_topics_count ?? 0;

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="p-4 rounded-xl border border-gray-200 bg-white hover:border-red-200 hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                        {course.slug.toUpperCase()}
                      </span>
                      <h3 className="text-sm font-bold text-[#20242B] mt-1 line-clamp-1">{course.title}</h3>
                      <p className="text-xs text-gray-500">Fee: ₹{course.fee_amount} &bull; {course.duration_text}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      readiness >= 80 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      readiness >= 30 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {readiness}% Ready
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium">
                      <span>Course Readiness</span>
                      <span>{publishedTopics} of {totalTopics} Topics Published</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(readiness, 5)}%` }}
                        transition={{ duration: 0.75, delay: 0.15 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full ${
                          readiness >= 80 ? 'bg-emerald-500' : readiness >= 30 ? 'bg-amber-500' : 'bg-[#D92332]'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">
                      {course.modules_count || course.learning_path?.length || 0} Modules Outline
                    </span>
                    <Link to={`/trainer/courses/${course.id}/studio`}>
                      <Button size="sm" className="text-xs h-8 px-3" leftIcon={<Edit3 className="w-3.5 h-3.5" />}>
                        Author Content ✍️
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Grid: Pending Doubts & Pending Project Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Doubts (Col 7) */}
        <div className="lg:col-span-7">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Recent Student Doubts</h3>
                <p className="text-xs text-[#737B88]">Questions awaiting mentor clarification.</p>
              </div>
              <Link to="/trainer/doubts" className="text-xs font-bold text-[#D92332] hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_DOUBTS.map((d) => (
                <div key={d.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#20242B]">{d.studentName}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      d.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                  <p className="text-[#737B88] line-clamp-2">{d.question}</p>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-gray-200">
                    <span className="text-gray-400">Topic: {d.topicTitle}</span>
                    <Link to="/trainer/doubts" className="text-[#D92332] font-bold hover:underline">
                      Reply &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Pending Project Reviews (Col 5) */}
        <div className="lg:col-span-5">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Project Grading Queue</h3>
                <p className="text-xs text-[#737B88]">Review GitHub repos & pass scores.</p>
              </div>
              <Link to="/trainer/projects" className="text-xs font-bold text-[#D92332] hover:underline">
                Open Reviews &rarr;
              </Link>
            </div>

            <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#20242B]">Arun Kumar</span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  SUBMITTED
                </span>
              </div>
              <p className="font-semibold text-[#D92332]">{MOCK_PROJECT_DETAILS.title}</p>
              <p className="text-[#737B88] text-[11px] line-clamp-2">
                GitHub: {MOCK_PROJECT_DETAILS.submission?.githubUrl}
              </p>
              <div className="pt-2">
                <Link to="/trainer/projects">
                  <Button size="sm" className="w-full">
                    Review Code & Grade
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
