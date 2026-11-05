import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { ShieldCheck, ClipboardList, Filter, Search } from 'lucide-react';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  details: string;
  ipAddress: string;
}

const AUDIT_LOGS: AuditLog[] = [
  { id: '1', timestamp: '2026-11-05 10:15:32', user: 'Arun Kumar', role: 'student', action: 'CODE_SUBMISSION', details: 'Passed 4/4 test cases on Exercise 1 (Even Accumulator)', ipAddress: '103.24.12.89' },
  { id: '2', timestamp: '2026-11-05 09:44:10', user: 'Dr. Suresh Varma', role: 'trainer', action: 'PROJECT_EVALUATION', details: 'Approved Retail Inventory CLI project with score 85/100', ipAddress: '182.74.88.14' },
  { id: '3', timestamp: '2026-11-05 08:30:00', user: 'Priya Narayanan', role: 'content_admin', action: 'CURRICULUM_TRANSLATION', details: 'Published Telugu translation for Topic 11 (For Loops)', ipAddress: '49.207.210.66' },
  { id: '4', timestamp: '2026-11-04 18:22:15', user: 'Arun Kumar', role: 'student', action: 'MOCK_EXAM_SUBMISSION', details: 'Completed Module 2 Qualifying Exam with score 84/100', ipAddress: '103.24.12.89' },
  { id: '5', timestamp: '2026-11-04 14:10:05', user: 'Rajesh Sharma', role: 'lms_admin', action: 'USER_ROLE_UPDATE', details: 'Assigned Lead Mentor permission to Dr. Suresh Varma', ipAddress: '14.139.112.5' },
];

export const LMSAdminAuditLogs: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 mb-1">
          <ClipboardList className="w-5 h-5 text-[#D92332]" />
          <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
            System Audit Trail &amp; Compliance Logs
          </h1>
        </div>
        <p className="text-xs text-[#737B88]">
          Immutable activity log tracking student examination submissions, mentor grading records, and curriculum publishing events.
        </p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-gray-50 border-b border-gray-200 text-[#737B88] uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="p-3.5 pl-6">Timestamp</th>
                <th className="p-3.5">User &amp; Role</th>
                <th className="p-3.5">Event Action</th>
                <th className="p-3.5">Log Details</th>
                <th className="p-3.5 pr-6">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
              {AUDIT_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="p-3.5 pl-6 text-gray-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="p-3.5 font-sans">
                    <p className="font-bold text-[#20242B]">{log.user}</p>
                    <span className="text-[10px] uppercase font-semibold text-[#D92332]">{log.role}</span>
                  </td>
                  <td className="p-3.5">
                    <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded font-bold text-[10px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-sans text-gray-700 max-w-md">{log.details}</td>
                  <td className="p-3.5 pr-6 text-gray-400">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
