import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Users, Search, Award, CheckCircle2, AlertCircle, BookOpen } from 'lucide-react';
import { adminService, EnrolledStudentInCourse } from '../../services/adminService';

interface StudentRosterItem {
  id: string;
  name: string;
  studentId: string;
  college: string;
  email?: string;
  courseTitle?: string;
  batchName?: string;
  gender?: string;
  educationLevel?: string;
  completedTopics: number;
  totalTopics: number;
  progressPercentage?: number;
  mockScore: number | null;
  projectStatus: string;
  attendance: number;
}

const DEFAULT_ROSTER: StudentRosterItem[] = [
  { id: '1', name: 'Arun Kumar', studentId: 'HT-PY-2026-089', college: 'JNTU Hyderabad', courseTitle: 'Python Basics', batchName: 'Morning', completedTopics: 10, totalTopics: 10, mockScore: 84, projectStatus: 'UNDER_REVIEW', attendance: 96 },
  { id: '2', name: 'Divya Reddy', studentId: 'HT-PY-2026-092', college: 'Osmania University', courseTitle: 'Python Basics', batchName: 'Morning', completedTopics: 9, totalTopics: 10, mockScore: 92, projectStatus: 'APPROVED', attendance: 100 },
  { id: '3', name: 'Karthik Raja', studentId: 'HT-PY-2026-104', college: 'Anna University, Chennai', courseTitle: 'Full Stack Development', batchName: 'Morning', completedTopics: 11, totalTopics: 29, mockScore: 68, projectStatus: 'CHANGES_REQUESTED', attendance: 88 },
  { id: '4', name: 'Sneha Patel', studentId: 'HT-PY-2026-115', college: 'VNR VJIET', courseTitle: 'Python Basics', batchName: 'Morning', completedTopics: 8, totalTopics: 10, mockScore: 88, projectStatus: 'APPROVED', attendance: 92 },
  { id: '5', name: 'Manoj Krishna', studentId: 'HT-PY-2026-121', college: 'CBIT Hyderabad', courseTitle: 'Full Stack Development', batchName: 'Evening', completedTopics: 10, totalTopics: 29, mockScore: 72, projectStatus: 'SUBMITTED', attendance: 90 },
];

export const TrainerStudentsRoster: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [rosterData, setRosterData] = useState<StudentRosterItem[]>(DEFAULT_ROSTER);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLiveStudents() {
      try {
        setLoading(true);
        const res = await adminService.getInstructorAssignedCourses();
        const liveStudents: EnrolledStudentInCourse[] = res.all_enrolled_students || [];
        const mapped: StudentRosterItem[] = liveStudents.map((st) => ({
          id: `db-${st.id}`,
          name: st.name,
          studentId: st.student_id_code || `HAMO-STD-2026-${st.id}`,
          college: st.college || 'Institute Student',
          email: st.email,
          gender: st.gender || '',
          educationLevel: st.education_level || '',
          courseTitle: st.course_title || 'Python Basics',
          batchName: st.batch_name || 'Morning',
          completedTopics: st.completed_topics ?? 0,
          totalTopics: st.total_topics ?? 0,
          progressPercentage: st.progress_percentage ?? 0,
          mockScore: st.quiz_best_score ?? null,
          projectStatus: st.status ? st.status.toUpperCase() : 'ACTIVE',
          attendance: 100,
        }));
        setRosterData(mapped);
      } catch (e) {
        console.error('Error fetching live student roster:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchLiveStudents();
  }, []);

  const filtered = rosterData.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.college.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.courseTitle && s.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              Assigned Students Cohort Roster ({rosterData.length})
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Enrolled students across your allocated courses and teaching cohorts.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search student, ID, or course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
          />
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-200 text-[#737B88] uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="p-3.5 pl-6">Student &amp; College</th>
                <th className="p-3.5">Student ID</th>
                <th className="p-3.5">Enrolled Course</th>
                <th className="p-3.5">Topics Done</th>
                <th className="p-3.5">Mock Score (≥70)</th>
                <th className="p-3.5">Project Status</th>
                <th className="p-3.5">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="p-3.5 pl-6">
                    <p className="font-bold text-[#20242B]">{s.name}</p>
                    {s.email && <p className="text-[11px] text-gray-500">{s.email}</p>}
                    {(s.gender || s.educationLevel) && (
                      <p className="text-[10px] text-blue-700 font-semibold">
                        {[s.gender, s.educationLevel].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="text-[10px] text-gray-400">{s.college}</p>
                  </td>
                  <td className="p-3.5 font-mono font-semibold text-gray-600">
                    {s.studentId}
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-gray-900">{s.courseTitle || 'Python Basics'}</p>
                    <p className="text-[10px] text-gray-500">Batch: {s.batchName || 'Morning'}</p>
                  </td>
                  <td className="p-3.5 font-bold text-[#20242B]">
                    {s.completedTopics} / {s.totalTopics}
                    {typeof s.progressPercentage === 'number' && (
                      <span className="ml-1.5 text-[11px] font-extrabold text-emerald-600">
                        ({s.progressPercentage}%)
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">
                    {s.mockScore !== null ? (
                      <span
                        className={`font-black px-2 py-0.5 rounded text-xs ${
                          s.mockScore >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {s.mockScore}%
                      </span>
                    ) : (
                      <span className="text-[11px] text-gray-400">No Quiz Yet</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                      {s.projectStatus}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-emerald-600">
                    {s.attendance}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
