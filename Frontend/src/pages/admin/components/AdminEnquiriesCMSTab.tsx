import React, { useEffect, useState } from 'react';
import {
  adminService,
  EnquiryItem,
  EventEnrollmentItem,
  PlacementAdminItem,
  SiteSettingsProfile,
} from '../../../services/adminService';
import {
  DASHBOARD_WEBINARS,
  DASHBOARD_WORKSHOPS,
  WebinarItem,
  WorkshopItem,
} from '../../../data/studentDashboardData';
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
  Video,
  Wrench,
  Edit2,
  Clock,
  Calendar,
  X,
  CheckCircle2,
  ExternalLink,
  Users,
} from 'lucide-react';

interface AdminEnquiriesCMSTabProps {
  mode: 'enquiries' | 'site-cms' | 'events';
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

  // Student Dashboard Webinars & Workshops CMS State
  const [webinars, setWebinars] = useState<WebinarItem[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [editingWebinar, setEditingWebinar] = useState<WebinarItem | null>(null);
  const [isWebinarModalOpen, setIsWebinarModalOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<WorkshopItem | null>(null);
  const [isWorkshopModalOpen, setIsWorkshopModalOpen] = useState(false);
  const [savingEvents, setSavingEvents] = useState(false);
  const [webinarEnrollments, setWebinarEnrollments] = useState<EventEnrollmentItem[]>([]);
  const [workshopEnrollments, setWorkshopEnrollments] = useState<EventEnrollmentItem[]>([]);
  const [eventCounts, setEventCounts] = useState<Record<string, number>>({});
  const [selectedWebinarFilter, setSelectedWebinarFilter] = useState<string>('all');
  const [selectedWorkshopFilter, setSelectedWorkshopFilter] = useState<string>('all');

  useEffect(() => {
    const initial: Record<number, string> = {};
    enquiries.forEach((e) => {
      initial[e.id] = e.follow_up_notes || '';
    });
    setNotesDraft(initial);
  }, [enquiries]);

  const loadEventEnrollmentsData = async () => {
    try {
      const enrRes = await adminService.getEventEnrollments();
      setWebinarEnrollments(enrRes.webinar_enrollments || []);
      setWorkshopEnrollments(enrRes.workshop_enrollments || []);
      setEventCounts(enrRes.counts || {});
    } catch {
      // ignore initial error
    }
  };

  useEffect(() => {
    if (mode !== 'site-cms' && mode !== 'events') return;
    Promise.all([
      adminService.getSiteSettings(),
      adminService.getPlacements(),
      adminService.getEventEnrollments().catch(() => ({
        total_count: 0,
        webinar_enrollments: [],
        workshop_enrollments: [],
        counts: {},
      })),
    ])
      .then(([profile, plRes, enrRes]) => {
        setSiteProfile(profile);
        setPartnersText((profile.hiring_partners_list || []).join(', '));
        setPlacements(plRes.placements || []);

        const initialWebinars = (profile.webinars_list && profile.webinars_list.length > 0)
          ? profile.webinars_list
          : DASHBOARD_WEBINARS;
        const initialWorkshops = (profile.workshops_list && profile.workshops_list.length > 0)
          ? profile.workshops_list
          : DASHBOARD_WORKSHOPS;

        setWebinars(initialWebinars);
        setWorkshops(initialWorkshops);
        setWebinarEnrollments(enrRes.webinar_enrollments || []);
        setWorkshopEnrollments(enrRes.workshop_enrollments || []);
        setEventCounts(enrRes.counts || {});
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
        webinars_list: webinars,
        workshops_list: workshops,
      });
      onToast('Main website and student dashboard content saved & published live!');
    } catch {
      onToast('Failed to save website settings.', 'error');
    } finally {
      setSavingCms(false);
    }
  };

  const handleDeployEventsToStudentPortal = async () => {
    if (!siteProfile) return;
    setSavingEvents(true);
    try {
      await adminService.updateSiteSettings({
        ...siteProfile,
        webinars_list: webinars,
        workshops_list: workshops,
      });
      onToast('Student Dashboard Webinars & Workshops updated and published live!');
    } catch {
      onToast('Failed to deploy events to Student Portal.', 'error');
    } finally {
      setSavingEvents(false);
    }
  };

  const handleOpenAddWebinar = () => {
    setEditingWebinar({
      id: `web_${Date.now()}`,
      topic: { en: '', te: '', ta: '', ms: '' },
      subtitle: { en: '', te: '', ta: '', ms: '' },
      speaker: '',
      speakerRole: 'Principal Technical Lead',
      date: { en: 'Saturday, Dec 15', te: 'శనివారం', ta: 'சனிக்கிழமை', ms: 'Sabtu' },
      timing: '06:00 PM - 07:30 PM IST',
      mode: 'Interactive Live Class (Zoom/Meet)',
      badge: { en: 'Free for Enrolled Students', te: 'ఉచితం', ta: 'இலவசம்', ms: 'Percuma' },
      tags: ['Full Stack', 'Cloud'],
      joinUrl: 'https://meet.google.com',
    });
    setIsWebinarModalOpen(true);
  };

  const handleEditWebinar = (item: WebinarItem) => {
    setEditingWebinar({ ...item });
    setIsWebinarModalOpen(true);
  };

  const persistEventsList = async (
    nextWebinars: WebinarItem[],
    nextWorkshops: WorkshopItem[],
    successMsg: string
  ) => {
    setSavingEvents(true);
    try {
      await adminService.updateSiteSettings({
        ...(siteProfile || {}),
        webinars_list: nextWebinars,
        workshops_list: nextWorkshops,
      });
      onToast(successMsg);
    } catch {
      onToast('Saved in preview, but failed to persist to database. Click Deploy to retry.', 'error');
    } finally {
      setSavingEvents(false);
    }
  };

  const handleSaveWebinarModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWebinar || !editingWebinar.topic.en) {
      onToast('Webinar English topic is required.', 'error');
      return;
    }
    const exists = webinars.some((w) => w.id === editingWebinar.id);
    const nextWebinars = exists
      ? webinars.map((w) => (w.id === editingWebinar.id ? editingWebinar : w))
      : [editingWebinar, ...webinars];
    setWebinars(nextWebinars);
    setIsWebinarModalOpen(false);
    setEditingWebinar(null);
    await persistEventsList(
      nextWebinars,
      workshops,
      exists ? 'Live Webinar updated and published to Student Portal!' : 'New Live Webinar added and published!'
    );
  };

  const handleDeleteWebinar = async (id: string) => {
    if (!window.confirm('Delete this webinar from Student Dashboard?')) return;
    const nextWebinars = webinars.filter((w) => w.id !== id);
    setWebinars(nextWebinars);
    await persistEventsList(nextWebinars, workshops, 'Webinar removed and Student Portal updated.');
  };

  const handleOpenAddWorkshop = () => {
    setEditingWorkshop({
      id: `ws_${Date.now()}`,
      topic: { en: '', te: '', ta: '', ms: '' },
      deliverable: { en: '', te: '', ta: '', ms: '' },
      duration: { en: '3 Hours Hands-On Sprint', te: '3 గంటల స్ప్రింట్', ta: '3 மணி நேர பயிற்சி', ms: 'Pecutan 3 Jam' },
      tools: ['React', 'Node.js', 'PostgreSQL'],
      schedule: { en: 'Saturday · 10:00 AM', te: 'శనివారం', ta: 'சனிக்கிழமை', ms: 'Sabtu' },
      badge: { en: 'Project Portfolio Verified', te: 'సర్టిఫైడ్', ta: 'சான்றளிக்கப்பட்டது', ms: 'Disahkan' },
      seatsLeft: 15,
    });
    setIsWorkshopModalOpen(true);
  };

  const handleEditWorkshop = (item: WorkshopItem) => {
    setEditingWorkshop({ ...item });
    setIsWorkshopModalOpen(true);
  };

  const handleSaveWorkshopModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorkshop || !editingWorkshop.topic.en) {
      onToast('Workshop English topic is required.', 'error');
      return;
    }
    const exists = workshops.some((w) => w.id === editingWorkshop.id);
    const nextWorkshops = exists
      ? workshops.map((w) => (w.id === editingWorkshop.id ? editingWorkshop : w))
      : [editingWorkshop, ...workshops];
    setWorkshops(nextWorkshops);
    setIsWorkshopModalOpen(false);
    setEditingWorkshop(null);
    await persistEventsList(
      webinars,
      nextWorkshops,
      exists ? 'Workshop updated and published to Student Portal!' : 'New Workshop added and published!'
    );
  };

  const handleDeleteWorkshop = async (id: string) => {
    if (!window.confirm('Delete this workshop from Student Dashboard?')) return;
    const nextWorkshops = workshops.filter((w) => w.id !== id);
    setWorkshops(nextWorkshops);
    await persistEventsList(webinars, nextWorkshops, 'Workshop removed and Student Portal updated.');
  };

  const handleRemoveEventEnrollment = async (enrollmentId: number) => {
    try {
      await adminService.deleteEventEnrollment(enrollmentId);
      onToast('Event enrollment removed.');
      await loadEventEnrollmentsData();
    } catch {
      onToast('Failed to remove enrollment.', 'error');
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
      {mode === 'site-cms' && (
        <>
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
        </>
      )}

      {/* ================================================================= */}
      {/* 3. STUDENT DASHBOARD WEBINARS CMS                                  */}
      {/* ================================================================= */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
              <Video className="w-5 h-5 text-[#E52320]" />
              <span>Upcoming Live Webinars &amp; Masterclasses ({webinars.length})</span>
            </h3>
            <p className="text-xs text-[#6B7280] mt-1">
              Add, edit, or remove live interactive masterclasses displayed in the Student Dashboard events banner.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOpenAddWebinar}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-[#E52320] border border-red-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Webinar</span>
            </button>
            <button
              onClick={handleDeployEventsToStudentPortal}
              disabled={savingEvents}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingEvents ? 'Deploying...' : 'Deploy to Student Portal'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {webinars.map((w) => {
            const topicText = w.topic?.en || (typeof w.topic === 'string' ? w.topic : 'Untitled Webinar');
            const subtitleText = w.subtitle?.en || (typeof w.subtitle === 'string' ? w.subtitle : '');
            const badgeText = w.badge?.en || (typeof w.badge === 'string' ? w.badge : 'Live');
            const dateText = w.date?.en || (typeof w.date === 'string' ? w.date : '');

            return (
              <div
                key={w.id}
                className="p-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] flex flex-col justify-between hover:border-red-200 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#E52320] text-[10px] font-extrabold uppercase">
                      {badgeText}
                    </span>
                    <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {w.timing}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-[#111827] text-sm line-clamp-2 leading-snug">
                      {topicText}
                    </h4>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{subtitleText}</p>
                  </div>

                  <div className="text-[11px] text-gray-600 bg-white p-2.5 rounded-xl border border-gray-100">
                    <p className="font-bold text-gray-900">{w.speaker}</p>
                    <p className="text-gray-500 text-[10px]">{w.speakerRole}</p>
                    <p className="text-gray-400 text-[10px] mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#E52320]" />
                      {dateText} &bull; {w.mode}
                    </p>
                  </div>

                  {w.tags && w.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {w.tags.map((t: string) => (
                        <span key={t} className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-[9px] font-bold rounded">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedWebinarFilter((prev) =>
                        prev === String(w.id) ? 'all' : String(w.id)
                      )
                    }
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 transition cursor-pointer ${
                      selectedWebinarFilter === String(w.id)
                        ? 'bg-[#E52320] text-white'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                    title="Filter enrolled students for this webinar"
                  >
                    <Users className="w-3 h-3" />
                    <span>{eventCounts[`webinar:${w.id}`] ?? webinarEnrollments.filter((e) => e.event_id === String(w.id)).length} Enrolled</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditWebinar(w)}
                      className="px-2.5 py-1 text-xs font-semibold text-gray-700 hover:text-[#E52320] bg-white border border-gray-200 rounded-lg flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteWebinar(w.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete webinar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Enrolled Students for Live Webinars & Masterclasses */}
        <div className="pt-4 border-t border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#E52320]" />
              <span>
                Enrolled Students — Upcoming Live Webinars &amp; Masterclasses (
                {(selectedWebinarFilter === 'all'
                  ? webinarEnrollments
                  : webinarEnrollments.filter((e) => e.event_id === selectedWebinarFilter)
                ).length}
                )
              </span>
            </h4>
            {selectedWebinarFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedWebinarFilter('all')}
                className="text-[11px] font-bold text-[#E52320] hover:underline cursor-pointer"
              >
                Show All Webinars
              </button>
            )}
          </div>

          {(selectedWebinarFilter === 'all'
            ? webinarEnrollments
            : webinarEnrollments.filter((e) => e.event_id === selectedWebinarFilter)
          ).length === 0 ? (
            <div className="p-5 text-center bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-xs text-gray-500">
              No students have enrolled for this webinar/masterclass yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-[#F9FAFB] border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-4">Contact Number</th>
                    <th className="py-2.5 px-4">Email</th>
                    <th className="py-2.5 px-4">Webinar / Masterclass</th>
                    <th className="py-2.5 px-4">Enrolled Date</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(selectedWebinarFilter === 'all'
                    ? webinarEnrollments
                    : webinarEnrollments.filter((e) => e.event_id === selectedWebinarFilter)
                  ).map((enr) => (
                    <tr key={enr.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-gray-900">{enr.full_name}</td>
                      <td className="py-3 px-4 text-gray-700 font-medium">{enr.phone || '—'}</td>
                      <td className="py-3 px-4 text-gray-600">{enr.email}</td>
                      <td className="py-3 px-4 font-semibold text-[#E52320]">{enr.event_title}</td>
                      <td className="py-3 px-4 text-gray-500">{enr.enrolled_at}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleRemoveEventEnrollment(enr.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Remove enrollment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 4. STUDENT DASHBOARD WORKSHOPS CMS                                 */}
      {/* ================================================================= */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#E52320]" />
              <span>Hands-on Workshops &amp; Project Bootcamps ({workshops.length})</span>
            </h3>
            <p className="text-xs text-[#6B7280] mt-1">
              Configure guided coding sprints and capstone bootcamps displayed on the Student Dashboard.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOpenAddWorkshop}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-[#E52320] border border-red-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Workshop</span>
            </button>
            <button
              onClick={handleDeployEventsToStudentPortal}
              disabled={savingEvents}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingEvents ? 'Deploying...' : 'Deploy to Student Portal'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {workshops.map((ws) => {
            const topicText = ws.topic?.en || (typeof ws.topic === 'string' ? ws.topic : 'Untitled Workshop');
            const deliverableText = ws.deliverable?.en || (typeof ws.deliverable === 'string' ? ws.deliverable : '');
            const badgeText = ws.badge?.en || (typeof ws.badge === 'string' ? ws.badge : 'Workshop');
            const durationText = ws.duration?.en || (typeof ws.duration === 'string' ? ws.duration : '');
            const scheduleText = ws.schedule?.en || (typeof ws.schedule === 'string' ? ws.schedule : '');

            return (
              <div
                key={ws.id}
                className="p-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] flex flex-col justify-between hover:border-red-200 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                      {badgeText}
                    </span>
                    <span className="text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {ws.seatsLeft} seats left
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-[#111827] text-sm line-clamp-2 leading-snug">
                      {topicText}
                    </h4>
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{deliverableText}</p>
                  </div>

                  <div className="text-[11px] text-gray-600 bg-white p-2.5 rounded-xl border border-gray-100 space-y-1">
                    <p className="text-gray-700 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E52320]" />
                      <span>{durationText}</span>
                    </p>
                    <p className="text-gray-500 text-[10px] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#E52320]" />
                      <span>{scheduleText}</span>
                    </p>
                  </div>

                  {ws.tools && ws.tools.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {ws.tools.map((t: string) => (
                        <span key={t} className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-[9px] font-bold rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedWorkshopFilter((prev) =>
                        prev === String(ws.id) ? 'all' : String(ws.id)
                      )
                    }
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 transition cursor-pointer ${
                      selectedWorkshopFilter === String(ws.id)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                    title="Filter enrolled students for this workshop"
                  >
                    <Users className="w-3 h-3" />
                    <span>{eventCounts[`workshop:${ws.id}`] ?? workshopEnrollments.filter((e) => e.event_id === String(ws.id)).length} Enrolled</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditWorkshop(ws)}
                      className="px-2.5 py-1 text-xs font-semibold text-gray-700 hover:text-[#E52320] bg-white border border-gray-200 rounded-lg flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteWorkshop(ws.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete workshop"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Enrolled Students for Hands-on Workshops & Project Bootcamps */}
        <div className="pt-4 border-t border-gray-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>
                Enrolled Students — Hands-on Workshops &amp; Project Bootcamps (
                {(selectedWorkshopFilter === 'all'
                  ? workshopEnrollments
                  : workshopEnrollments.filter((e) => e.event_id === selectedWorkshopFilter)
                ).length}
                )
              </span>
            </h4>
            {selectedWorkshopFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedWorkshopFilter('all')}
                className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Show All Workshops
              </button>
            )}
          </div>

          {(selectedWorkshopFilter === 'all'
            ? workshopEnrollments
            : workshopEnrollments.filter((e) => e.event_id === selectedWorkshopFilter)
          ).length === 0 ? (
            <div className="p-5 text-center bg-gray-50 border border-dashed border-gray-200 rounded-2xl text-xs text-gray-500">
              No students have enrolled for this workshop/bootcamp yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-[#F9FAFB] border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-4">Contact Number</th>
                    <th className="py-2.5 px-4">Email</th>
                    <th className="py-2.5 px-4">Workshop / Bootcamp</th>
                    <th className="py-2.5 px-4">Enrolled Date</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(selectedWorkshopFilter === 'all'
                    ? workshopEnrollments
                    : workshopEnrollments.filter((e) => e.event_id === selectedWorkshopFilter)
                  ).map((enr) => (
                    <tr key={enr.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-gray-900">{enr.full_name}</td>
                      <td className="py-3 px-4 text-gray-700 font-medium">{enr.phone || '—'}</td>
                      <td className="py-3 px-4 text-gray-600">{enr.email}</td>
                      <td className="py-3 px-4 font-semibold text-indigo-700">{enr.event_title}</td>
                      <td className="py-3 px-4 text-gray-500">{enr.enrolled_at}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleRemoveEventEnrollment(enr.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Remove enrollment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODAL 1: ADD / EDIT WEBINAR MODAL                                 */}
      {/* ================================================================= */}
      {isWebinarModalOpen && editingWebinar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-gray-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#E52320]" />
                <span>{webinars.some((w) => w.id === editingWebinar.id) ? 'Edit Live Webinar' : 'Add New Live Webinar'}</span>
              </h3>
              <button
                onClick={() => {
                  setIsWebinarModalOpen(false);
                  setEditingWebinar(null);
                }}
                className="p-1 text-gray-400 hover:text-black rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWebinarModal} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Topic Title (English) *</label>
                <input
                  type="text"
                  required
                  value={editingWebinar.topic.en}
                  onChange={(e) =>
                    setEditingWebinar({
                      ...editingWebinar,
                      topic: { ...editingWebinar.topic, en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="e.g. AI & Generative AI: Building Autonomous Agents"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Telugu Topic</label>
                  <input
                    type="text"
                    value={editingWebinar.topic.te || ''}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        topic: { ...editingWebinar.topic, te: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="తెలుగు శీర్షిక..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Tamil Topic</label>
                  <input
                    type="text"
                    value={editingWebinar.topic.ta || ''}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        topic: { ...editingWebinar.topic, ta: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="தமிழ் தலைப்பு..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Malay Topic (Singapore)</label>
                  <input
                    type="text"
                    value={editingWebinar.topic.ms || ''}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        topic: { ...editingWebinar.topic, ms: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Tajuk Melayu..."
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Subtitle / Key Takeaway</label>
                <textarea
                  rows={2}
                  value={editingWebinar.subtitle.en}
                  onChange={(e) =>
                    setEditingWebinar({
                      ...editingWebinar,
                      subtitle: { ...editingWebinar.subtitle, en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="Master function calling, prompt orchestration, and production API integration."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Speaker Name *</label>
                  <input
                    type="text"
                    required
                    value={editingWebinar.speaker}
                    onChange={(e) => setEditingWebinar({ ...editingWebinar, speaker: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="e.g. Mr. Arun Kumar"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Speaker Role / Experience</label>
                  <input
                    type="text"
                    value={editingWebinar.speakerRole}
                    onChange={(e) => setEditingWebinar({ ...editingWebinar, speakerRole: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="e.g. Principal Cloud & AI Architect (12+ Yrs)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Date</label>
                  <input
                    type="text"
                    value={editingWebinar.date.en}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        date: { ...editingWebinar.date, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="e.g. Saturday, Nov 29"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Timing</label>
                  <input
                    type="text"
                    value={editingWebinar.timing}
                    onChange={(e) => setEditingWebinar({ ...editingWebinar, timing: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="06:00 PM - 07:30 PM IST"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Badge</label>
                  <input
                    type="text"
                    value={editingWebinar.badge.en}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        badge: { ...editingWebinar.badge, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Free for Enrolled Students"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={editingWebinar.tags.join(', ')}
                    onChange={(e) =>
                      setEditingWebinar({
                        ...editingWebinar,
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Python, GenAI, LLM Agents"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Join / Meeting Link</label>
                  <input
                    type="url"
                    value={editingWebinar.joinUrl || ''}
                    onChange={(e) => setEditingWebinar({ ...editingWebinar, joinUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="https://meet.google.com/..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsWebinarModalOpen(false);
                    setEditingWebinar(null);
                  }}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Save Webinar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: ADD / EDIT WORKSHOP MODAL                                */}
      {/* ================================================================= */}
      {isWorkshopModalOpen && editingWorkshop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-gray-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#E52320]" />
                <span>{workshops.some((ws) => ws.id === editingWorkshop.id) ? 'Edit Workshop' : 'Add New Workshop'}</span>
              </h3>
              <button
                onClick={() => {
                  setIsWorkshopModalOpen(false);
                  setEditingWorkshop(null);
                }}
                className="p-1 text-gray-400 hover:text-black rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkshopModal} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Workshop Topic (English) *</label>
                <input
                  type="text"
                  required
                  value={editingWorkshop.topic.en}
                  onChange={(e) =>
                    setEditingWorkshop({
                      ...editingWorkshop,
                      topic: { ...editingWorkshop.topic, en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="e.g. Build & Deploy a Production FinTech REST API in 3 Hours"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Telugu Topic</label>
                  <input
                    type="text"
                    value={editingWorkshop.topic.te || ''}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        topic: { ...editingWorkshop.topic, te: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="వర్క్‌షాప్ శీర్షిక..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Tamil Topic</label>
                  <input
                    type="text"
                    value={editingWorkshop.topic.ta || ''}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        topic: { ...editingWorkshop.topic, ta: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="பட்டறை தலைப்பு..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Malay Topic (Singapore)</label>
                  <input
                    type="text"
                    value={editingWorkshop.topic.ms || ''}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        topic: { ...editingWorkshop.topic, ms: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Tajuk Bengkel Melayu..."
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Deliverable / Learning Outcome</label>
                <textarea
                  rows={2}
                  value={editingWorkshop.deliverable.en}
                  onChange={(e) =>
                    setEditingWorkshop({
                      ...editingWorkshop,
                      deliverable: { ...editingWorkshop.deliverable, en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="Complete JWT authentication, payment gateway integration, and Swagger documentation."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={editingWorkshop.duration.en}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        duration: { ...editingWorkshop.duration, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="3 Hours Hands-On Sprint"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Schedule</label>
                  <input
                    type="text"
                    value={editingWorkshop.schedule.en}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        schedule: { ...editingWorkshop.schedule, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Saturday, Dec 06 · 10:00 AM"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Seats Left</label>
                  <input
                    type="number"
                    min={0}
                    value={editingWorkshop.seatsLeft}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        seatsLeft: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tools / Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={editingWorkshop.tools.join(', ')}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        tools: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Python, Django REST, PostgreSQL"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Badge</label>
                  <input
                    type="text"
                    value={editingWorkshop.badge.en}
                    onChange={(e) =>
                      setEditingWorkshop({
                        ...editingWorkshop,
                        badge: { ...editingWorkshop.badge, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="Project Portfolio Verified"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsWorkshopModalOpen(false);
                    setEditingWorkshop(null);
                  }}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Save Workshop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
