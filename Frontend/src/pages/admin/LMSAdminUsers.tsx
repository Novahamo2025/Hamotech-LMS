import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Users, Search, UserPlus, Shield, ShieldCheck } from 'lucide-react';
import { UserRole } from '../../types';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  batch: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

const INITIAL_USERS: UserRecord[] = [
  { id: '1', name: 'Arun Kumar', email: 'arun.kumar@student.hamotech.com', role: 'student', batch: '2026-A1', status: 'ACTIVE' },
  { id: '2', name: 'Dr. Suresh Varma', email: 'suresh.varma@hamotech.com', role: 'trainer', batch: '2026-A1', status: 'ACTIVE' },
  { id: '3', name: 'Priya Narayanan', email: 'priya.n@hamotech.com', role: 'content_admin', batch: 'Global', status: 'ACTIVE' },
  { id: '4', name: 'Rajesh Sharma', email: 'admin@hamotech.com', role: 'lms_admin', batch: 'Global', status: 'ACTIVE' },
  { id: '5', name: 'Divya Reddy', email: 'divya.r@student.hamotech.com', role: 'student', batch: '2026-A1', status: 'ACTIVE' },
];

export const LMSAdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              User Directory &amp; Role Assignments
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Manage student registrations, faculty assignments, content permissions, and system administrators.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>
          <Button size="sm" leftIcon={<UserPlus className="w-4 h-4" />}>
            New User
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-200 text-[#737B88] uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="p-3.5 pl-6">Full Name &amp; Email</th>
                <th className="p-3.5">Assigned Role</th>
                <th className="p-3.5">Assigned Batch</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="p-3.5 pl-6">
                    <p className="font-bold text-[#20242B]">{u.name}</p>
                    <p className="text-[11px] text-gray-400">{u.email}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold uppercase text-[10px] bg-red-50 text-[#D92332] px-2 py-0.5 rounded border border-red-100">
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-gray-600">
                    {u.batch}
                  </td>
                  <td className="p-3.5">
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {u.status}
                    </span>
                  </td>
                  <td className="p-3.5 pr-6 text-right">
                    <button className="text-xs font-semibold text-[#D92332] hover:underline">
                      Edit Permissions
                    </button>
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
