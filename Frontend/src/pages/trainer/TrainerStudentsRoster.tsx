import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Users, Search, Award, CheckCircle2, AlertCircle } from 'lucide-react';

interface StudentRosterItem {
  id: string;
  name: string;
  studentId: string;
  college: string;
  completedTopics: number;
  mockScore: number;
  projectStatus: string;
  attendance: number;
}

const ROSTER_DATA: StudentRosterItem[] = [
  { id: '1', name: 'Arun Kumar', studentId: 'HT-PY-2026-089', college: 'JNTU Hyderabad', completedTopics: 13, mockScore: 84, projectStatus: 'UNDER_REVIEW', attendance: 96 },
  { id: '2', name: 'Divya Reddy', studentId: 'HT-PY-2026-092', college: 'Osmania University', completedTopics: 15, mockScore: 92, projectStatus: 'APPROVED', attendance: 100 },
  { id: '3', name: 'Karthik Raja', studentId: 'HT-PY-2026-104', college: 'Anna University, Chennai', completedTopics: 11, mockScore: 68, projectStatus: 'CHANGES_REQUESTED', attendance: 88 },
  { id: '4', name: 'Sneha Patel', studentId: 'HT-PY-2026-115', college: 'VNR VJIET', completedTopics: 14, mockScore: 88, projectStatus: 'APPROVED', attendance: 92 },
  { id: '5', name: 'Manoj Krishna', studentId: 'HT-PY-2026-121', college: 'CBIT Hyderabad', completedTopics: 10, mockScore: 72, projectStatus: 'SUBMITTED', attendance: 90 },
];

export const TrainerStudentsRoster: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = ROSTER_DATA.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.college.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              Assigned Students Cohort Roster
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Batch 2026-A1 &bull; Full Stack Python &amp; Enterprise AI Engineering.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search student or college..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
          />
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-200 text-[#737B88] uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="p-3.5 pl-6">Student &amp; College</th>
                <th className="p-3.5">Student ID</th>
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
                    <p className="text-[11px] text-gray-400">{s.college}</p>
                  </td>
                  <td className="p-3.5 font-mono font-semibold text-gray-600">
                    {s.studentId}
                  </td>
                  <td className="p-3.5 font-bold text-[#20242B]">
                    {s.completedTopics} / 32
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`font-black px-2 py-0.5 rounded text-xs ${
                        s.mockScore >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {s.mockScore} / 100
                    </span>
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
