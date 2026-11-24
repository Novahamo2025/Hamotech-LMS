import React, { useEffect, useState } from 'react';
import {
  adminService,
  EnquiryItem,
  PlacementAdminItem,
  SiteSettingsProfile,
} from '../../../services/adminService';
import {
  Award,
  Globe,
  MessageSquareMore,
  Phone,
  Plus,
  Save,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';

interface AdminEnquiriesCMSTabProps {
  mode: 'enquiries' | 'site-cms';
  enquiries: EnquiryItem[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
  onConvertEnquiryToStudent: (enq: EnquiryItem) => void;
}

export const AdminEnquiriesCMSTab: React.FC<AdminEnquiriesCMSTabProps> = ({
  mode,
  enquiries,
  onRefresh,
  onToast,
  onConvertEnquiryToStudent,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  // Site CMS State
  const [siteProfile, setSiteProfile] = useState<SiteSettingsProfile | null>(null);
  const [partnersText, setPartnersText] = useState('');
  const [placements, setPlacements] = useState<PlacementAdminItem[]>([]);
  const [newPlacement, setNewPlacement] = useState({
    student_name: '',
    company: '',
    lpa_package: '',
    role: 'Software Developer',
  });
  const [savingCms, setSavingCms] = useState(false);

  useEffect(() => {
    const initial: Record<number, string> = {};
    enquiries.forEach((e) => {
      initial[e.id] = e.follow_up_notes || '';
    });
    setNotesDraft(initial);
  }, [enquiries]);

  useEffect(() => {
    if (mode !== 'site-cms') return;
    Promise.all([adminService.getSiteSettings(), adminService.getPlacements()])
      .then(([profile, plRes]) => {
        setSiteProfile(profile);
        setPartnersText((profile.hiring_partners_list || []).join(', '));
        setPlacements(plRes.placements || []);
      })
      .catch(() => onToast('Failed to load main site settings.', 'error'));
  }, [mode, onToast]);

  const handleUpdateEnquiry = async (id: number, status?: string, follow_up_notes?: string) => {
    try {
      await adminService.updateEnquiry(id, { status, follow_up_notes });
      onToast('Demo enquiry follow-up saved.');
      await onRefresh();
    } catch {
      onToast('Failed to update enquiry.', 'error');
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this demo enquiry?')) return;
    try {
      await adminService.deleteEnquiry(id);
      onToast('Enquiry deleted.');
      await onRefresh();
    } catch {
      onToast('Failed to delete enquiry.', 'error');
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteProfile) return;
    setSavingCms(true);
    try {
      await adminService.updateSiteSettings({
        ...siteProfile,
        hiring_partners_list: partnersText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onToast('Main website content updated! Changes are now live on the public homepage.');
    } catch {
      onToast('Failed to save website settings.', 'error');
    } finally {
      setSavingCms(false);
    }
  };

  const handleAddPlacement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlacement.student_name || !newPlacement.company || !newPlacement.lpa_package) {
      onToast('Student name, company, and package are required.', 'error');
      return;
    }
    try {
      const res = await adminService.createPlacement(newPlacement);
      setPlacements([res.placement, ...placements]);
      setNewPlacement({ student_name: '', company: '', lpa_package: '', role: 'Software Developer' });
      onToast('Placement record added to public site.');
    } catch {
      onToast('Failed to add placement record.', 'error');
    }
  };

  const handleDeletePlacement = async (id: number) => {
    try {
      await adminService.deletePlacement(id);
      setPlacements(placements.filter((p) => p.id !== id));
      onToast('Placement record removed.');
    } catch {
      onToast('Failed to remove placement.', 'error');
    }
  };

  const filteredEnquiries = enquiries.filter((e) => {
    const q = search.toLowerCase();
    const matchesSearch =
      e.name.toLowerCase().includes(q) ||
      e.mobile.toLowerCase().includes(q) ||
      e.course_interested.toLowerCase().includes(q) ||
      (e.message || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (mode === 'enquiries') {
    return (
      <div className="space-y-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
              <MessageSquareMore className="w-5 h-5 text-[#E52320]" />
              <span>Demo Requests &amp; Counselling Enquiries ({enquiries.length})</span>
            </h2>
            <p className="text-xs text-[#6B7280]">
              Follow up on &ldquo;Book Free Demo&rdquo; and contact enquiries, track status, and convert leads to students.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, mobile, or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#374151]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {filteredEnquiries.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#6B7280]">
            No demo requests or enquiries found.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="p-5 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#111827]">{enq.name}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E52320] bg-[#FFF1F1] px-2 py-0.5 rounded border border-[#FEE2E2]">
                        <Phone className="w-3 h-3" /> {enq.mobile}
                      </span>
                      <span className="text-[11px] font-semibold bg-white border border-gray-200 px-2 py-0.5 rounded text-[#374151]">
                        {enq.course_interested}
                      </span>
                    </div>
                    {enq.message && (
                      <p className="text-xs text-[#4B5563]">Message: {enq.message}</p>
                    )}
                    <p className="text-[10px] text-[#6B7280]">Submitted: {enq.created_at}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={enq.status}
                      onChange={(e) => handleUpdateEnquiry(enq.id, e.target.value, notesDraft[enq.id])}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        enq.status === 'new'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : enq.status === 'converted'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-[#374151] border-[#E5E7EB]'
                      }`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="closed">Closed</option>
                    </select>

                    <button
                      onClick={() => onConvertEnquiryToStudent(enq)}
                      className="px-3 py-1.5 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Convert to Student
                    </button>

                    <button
                      onClick={() => handleDeleteEnquiry(enq.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete enquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Follow-up notes */}
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-200">
                  <input
                    type="text"
                    placeholder="Add counselor follow-up notes (e.g. Demo scheduled for Saturday 10 AM)..."
                    value={notesDraft[enq.id] ?? ''}
                    onChange={(e) => setNotesDraft({ ...notesDraft, [enq.id]: e.target.value })}
                    className="flex-1 px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                  <button
                    onClick={() => handleUpdateEnquiry(enq.id, enq.status, notesDraft[enq.id] ?? '')}
                    className="px-4 py-2 bg-white hover:bg-red-50 text-[#E52320] border border-[#E52320] text-xs font-bold rounded-xl flex items-center justify-center gap-1 shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Follow-up
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Main Website / Public Dashboard CMS */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#E52320]" />
            <span>Super Admin Main Website &amp; Content Control</span>
          </h2>
          <p className="text-xs text-[#6B7280]">
            Modify hero headlines, trust statistics, hiring partners, and institute contact details displayed on the main website.
          </p>
        </div>

        {siteProfile ? (
          <form onSubmit={handleSaveSiteSettings} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Institute / Brand Name</label>
                <input
                  type="text"
                  value={siteProfile.company_name}
                  onChange={(e) => setSiteProfile({ ...siteProfile, company_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Hero Badge</label>
                <input
                  type="text"
                  value={siteProfile.badge_text}
                  onChange={(e) => setSiteProfile({ ...siteProfile, badge_text: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#374151] mb-1">Main Hero Headline</label>
              <input
                type="text"
                value={siteProfile.hero_title}
                onChange={(e) => setSiteProfile({ ...siteProfile, hero_title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#374151] mb-1">Main Hero Subtitle</label>
              <textarea
                rows={2}
                value={siteProfile.hero_subtitle}
                onChange={(e) => setSiteProfile({ ...siteProfile, hero_subtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Students Trained</label>
                <input
                  type="text"
                  value={siteProfile.students_trained}
                  onChange={(e) => setSiteProfile({ ...siteProfile, students_trained: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Hiring Partners</label>
                <input
                  type="text"
                  value={siteProfile.hiring_partners_count}
                  onChange={(e) => setSiteProfile({ ...siteProfile, hiring_partners_count: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Placement Rate</label>
                <input
                  type="text"
                  value={siteProfile.placement_rate}
                  onChange={(e) => setSiteProfile({ ...siteProfile, placement_rate: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Highest Package</label>
                <input
                  type="text"
                  value={siteProfile.highest_package}
                  onChange={(e) => setSiteProfile({ ...siteProfile, highest_package: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#374151] mb-1">Hiring Partners List (comma-separated)</label>
              <input
                type="text"
                value={partnersText}
                onChange={(e) => setPartnersText(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={siteProfile.phone}
                  onChange={(e) => setSiteProfile({ ...siteProfile, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Contact Email</label>
                <input
                  type="email"
                  value={siteProfile.email}
                  onChange={(e) => setSiteProfile({ ...siteProfile, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Center Address</label>
                <input
                  type="text"
                  value={siteProfile.address}
                  onChange={(e) => setSiteProfile({ ...siteProfile, address: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingCms}
                className="px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {savingCms ? 'Deploying Changes...' : 'Save & Deploy to Main Site'}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs text-[#6B7280]">Loading site settings...</p>
        )}
      </div>

      {/* Placement Records Manager */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#E52320]" />
            <span>Placed Alumni Records ({placements.length})</span>
          </h3>
          <p className="text-xs text-[#6B7280]">
            Add or remove placed student records displayed on the public Placements page.
          </p>
        </div>

        <form onSubmit={handleAddPlacement} className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
          <input
            type="text"
            placeholder="Student Name *"
            value={newPlacement.student_name}
            onChange={(e) => setNewPlacement({ ...newPlacement, student_name: e.target.value })}
            className="px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
          />
          <input
            type="text"
            placeholder="Company *"
            value={newPlacement.company}
            onChange={(e) => setNewPlacement({ ...newPlacement, company: e.target.value })}
            className="px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
          />
          <input
            type="text"
            placeholder="Package (e.g. 7.5 LPA) *"
            value={newPlacement.lpa_package}
            onChange={(e) => setNewPlacement({ ...newPlacement, lpa_package: e.target.value })}
            className="px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
          />
          <input
            type="text"
            placeholder="Job Role"
            value={newPlacement.role}
            onChange={(e) => setNewPlacement({ ...newPlacement, role: e.target.value })}
            className="px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#111827] hover:bg-black text-white font-bold rounded-xl flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Placement
          </button>
        </form>

        <div className="divide-y divide-[#F3F4F6] text-xs">
          {placements.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-[#111827]">
                  {p.student_name} &bull; <span className="text-[#E52320]">{p.company}</span>
                </p>
                <p className="text-[#6B7280]">
                  {p.role} &bull; {p.lpa_package}
                </p>
              </div>
              <button
                onClick={() => handleDeletePlacement(p.id)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                title="Delete placement"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
