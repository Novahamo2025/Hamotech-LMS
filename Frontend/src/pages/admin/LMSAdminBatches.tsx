import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Calendar, Users, Plus, BookOpen, Clock } from 'lucide-react';

interface Batch {
  id: string;
  code: string;
  name: string;
  courseTitle: string;
  leadTrainer: string;
  studentCount: number;
  capacity: number;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'UPCOMING' | 'COMPLETED';
}

const BATCHES: Batch[] = [
  {
    id: 'b1',
    code: 'BATCH_2026_A1',
    name: 'Python Full Stack Morning Cohort',
    courseTitle: 'Full Stack Python & Enterprise AI Engineering',
    leadTrainer: 'Dr. Suresh Varma',
    studentCount: 42,
    capacity: 45,
    startDate: '01 Sep 2026',
    endDate: '15 Jan 2027',
    status: 'ACTIVE',
  },
  {
    id: 'b2',
    code: 'BATCH_2026_B2',
    name: 'Java Enterprise Weekend Special',
    courseTitle: 'Enterprise Java, Spring Boot & Cloud Microservices',
    leadTrainer: 'Kalyan Chakravarthy',
    studentCount: 38,
    capacity: 40,
    startDate: '15 Sep 2026',
    endDate: '28 Feb 2027',
    status: 'ACTIVE',
  },
  {
    id: 'b3',
    code: 'BATCH_2027_C1',
    name: 'Frontend React Architecture Evening',
    courseTitle: 'Modern Frontend Architecture with React, TypeScript & Next.js',
    leadTrainer: 'Anitha Sundaram',
    studentCount: 22,
    capacity: 50,
    startDate: '01 Dec 2026',
    endDate: '28 Feb 2027',
    status: 'UPCOMING',
  },
];

export const LMSAdminBatches: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              Training Batches &amp; Cohort Management
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Schedule cohorts, assign faculty leads, and configure enrollment quotas across coaching programs.
          </p>
        </div>

        <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
          Create New Batch
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BATCHES.map((b) => (
          <Card key={b.id} className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-gray-500">{b.code}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  b.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  {b.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-[#20242B]">{b.name}</h3>
              <p className="text-xs text-[#737B88] line-clamp-1">{b.courseTitle}</p>

              <div className="space-y-1 pt-2 border-t border-gray-100 text-xs text-[#737B88]">
                <div className="flex justify-between">
                  <span>Mentor Lead:</span>
                  <strong className="text-[#20242B]">{b.leadTrainer}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Enrollment Quota:</span>
                  <strong className="text-[#D92332]">{b.studentCount} / {b.capacity} Students</strong>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>{b.startDate} - {b.endDate}</span>
                </div>
              </div>
            </div>

            <Button variant="secondary" size="sm" className="w-full">
              Manage Enrolled Students
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};
