import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  TrendingUp,
  Award,
  Clock,
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Play,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Users,
  Code2,
  Check,
  ShieldCheck,
  FileText,
  ExternalLink,
  Laptop
} from 'lucide-react';
import { publicService, HomePageData } from '../../services/publicService';

// Default images mapping in case of missing paths
const COURSE_IMAGE_FALLBACKS: Record<string, string> = {
  'python-programming': '/assets/courses/python.jpg',
  'full-stack-development': '/assets/courses/fullstack.jpg',
  'java-programming': '/assets/courses/java.jpg',
  'software-testing': '/assets/courses/testing.jpg',
};

export const HomePage: React.FC = () => {
  const [data, setData] = useState<HomePageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Hero Quick Enquiry Form State
  const [heroName, setHeroName] = useState('');
  const [heroMobile, setHeroMobile] = useState('');
  const [heroCourse, setHeroCourse] = useState('Full Stack Python & Django');
  const [heroSubmitting, setHeroSubmitting] = useState(false);
  const [heroSubmitted, setHeroSubmitted] = useState(false);
  const [heroError, setHeroError] = useState('');

  useEffect(() => {
    publicService.getHomePage()
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load home page data", err))
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeroError('');
    if (!heroName.trim()) {
      setHeroError("Please enter your name");
      return;
    }
    if (!heroMobile.trim() || heroMobile.length < 10) {
      setHeroError("Please enter a valid 10-digit mobile number");
      return;
    }

    setHeroSubmitting(true);
    try {
      await publicService.submitEnquiry({
        name: heroName,
        mobile: heroMobile,
        course_interested: heroCourse,
        message: "Free demo booking submitted from Homepage Hero card."
      });
      setHeroSubmitted(true);
      setHeroName('');
      setHeroMobile('');
    } catch (err) {
      setHeroError("Failed to submit enquiry. Please call us at 9884166198 directly.");
    } finally {
      setHeroSubmitting(false);
    }
  };

  // Filter courses based on active category
  const filteredCourses = (data?.popular_courses || []).filter((course) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'fullstack') return course.slug.includes('stack') || course.slug.includes('python') || course.slug.includes('java');
    if (activeCategory === 'testing') return course.slug.includes('test');
    if (activeCategory === 'programming') return course.slug.includes('python') || course.slug.includes('java');
    return true;
  });

  return (
    <div className="space-y-16 py-8 pb-20">
      {/* 1. Hero Section with High-Converting Demo Form (NareshIT Style) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-white via-white to-red-50/40 rounded-3xl p-6 sm:p-10 lg:p-12 border border-[#E5E7EB] shadow-sm relative overflow-hidden">
          {/* Subtle glow background */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-100/50 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            {/* Left Column: Headlines & Pillars (Span 7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[#E52320] animate-pulse" />
                <span>Est. 2015 &bull; India&apos;s Trusted Software Training &amp; Placement Institute</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.12]">
                Learn Job-Ready Tech.<br />
                <span className="bg-gradient-to-r from-[#E52320] to-[#FF4B47] bg-clip-text text-transparent">
                  Get Hired in Top MNCs.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
                Industry-crafted training for <strong>Fresh Graduates</strong>, <strong>Working Professionals</strong>,
                and <strong>Non-Tech Students switching to IT</strong>. Master full-stack development, automation testing,
                and cloud tech with real-time mentors and 100% placement support.
              </p>

              {/* Highlights Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-700 font-semibold pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Classroom &amp; Online Interactive Live Batches</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% Placement Assistance &amp; 50+ Hiring Partners</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Real-Time Industry Faculty (10+ Yrs Exp)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Over 1,000+ Students Successfully Placed</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#courses"
                  className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-bold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg transition flex items-center gap-2 group"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <Link
                  to="/contact"
                  className="px-6 py-3.5 bg-red-50 hover:bg-red-100 text-[#E52320] border border-red-200 text-sm font-bold rounded-xl transition shadow-xs flex items-center gap-2"
                >
                  <Play className="w-4 h-4 text-[#E52320] fill-[#E52320]/20" />
                  <span>Book Free Demo</span>
                </Link>
                <Link
                  to="/about"
                  className="px-5 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] hover:bg-gray-50 text-sm font-semibold rounded-xl transition shadow-xs flex items-center gap-2"
                >
                  <span>Our 2015 Story</span>
                </Link>
              </div>

              {/* Social Proof Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-[#6B7280] border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <div className="w-7 h-7 rounded-full bg-[#E52320] text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                      1000+
                    </div>
                  </div>
                  <span className="font-semibold text-gray-700">Placed in Top Tech</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-gray-800">4.9 / 5 Rating</span>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Highest CTC ₹12 LPA</span>
                </div>
              </div>
            </div>

            {/* Right Column: Attractive Boy & Girl EdTech Hero Photo with Floating Badges */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-lg">
                {/* Outer Glow frame */}
                <div className="relative rounded-3xl p-2.5 bg-gradient-to-tr from-[#FEE2E2] via-white to-[#FEE2E2] shadow-2xl shadow-red-500/15">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[5/4] bg-gray-100">
                    <img
                      src="/assets/hero-students.jpg"
                      alt="Hamotech Students Learning - Boy and Girl with Laptop"
                      className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.src.includes('collab')) {
                          target.src = '/assets/hero-students-collab.jpg';
                        } else {
                          target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';
                        }
                      }}
                    />
                    {/* Subtle gradient vignette at bottom */}
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-5">
                      <div className="space-y-0.5">
                        <p className="text-white text-xs font-bold drop-shadow-sm flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Industry-Ready Classroom &amp; Live Online Mentorship</span>
                        </p>
                        <p className="text-gray-300 text-[11px]">
                          1,000+ Students Transformed into Software Engineers
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Badge 1: 100% Placement Assistance (Top Right) */}
                <div className="absolute -top-3.5 -right-3.5 sm:-right-5 bg-white/95 backdrop-blur-md border border-[#FEE2E2] shadow-xl rounded-2xl p-3 sm:p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center shrink-0 border border-red-100">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900 leading-tight">100% Placement</p>
                    <p className="text-[10px] text-gray-500 font-semibold">Assistance Guaranteed</p>
                  </div>
                </div>

                {/* Floating Badge 2: CTC & Hiring Partners (Bottom Left) */}
                <div className="absolute -bottom-4 -left-3.5 sm:-left-5 bg-white/95 backdrop-blur-md border border-gray-100 shadow-xl rounded-2xl p-3 sm:p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900 leading-tight">Highest ₹12 LPA</p>
                    <p className="text-[10px] text-emerald-600 font-bold">50+ Hiring Partners</p>
                  </div>
                </div>

                {/* Floating Badge 3: 4.9 Star Rating (Top Left) */}
                <div className="hidden sm:flex absolute top-6 -left-4 bg-white/95 backdrop-blur-md border border-gray-100 shadow-lg rounded-2xl px-3 py-2 items-center gap-2">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-gray-800">4.9 / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Statistics Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center border border-red-100 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">Students Trained</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">1,000+</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">Years of Legacy</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">Since 2015</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">Hiring Partners</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">50+ MNCs</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">Highest Package</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">₹12 LPA</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Who We Train - 3 Key Transformation Cohorts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            Empowering Every Aspirant
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            Who Can Join Hamotech LMS?
          </h2>
          <p className="text-sm text-gray-600">
            Since 2015, our specialized training has transformed over 1,000+ candidates across three core backgrounds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Track 1: Fresh Graduates */}
          <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xs hover:border-red-200 hover:shadow-lg transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Fresh Graduates</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              For B.Tech, BCA, MCA, and B.Sc passouts who want to bypass campus placement limits and crack
              direct software engineer jobs at top tech corporations.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Industry-ready full-stack portfolio</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Aptitude, coding &amp; mock HR interviews</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Direct interview referrals across 50+ MNCs</span>
              </li>
            </ul>
          </div>

          {/* Track 2: Working Professionals */}
          <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xs hover:border-red-200 hover:shadow-lg transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Working Professionals</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              For professionals stuck in legacy technologies, support, or manual QA roles looking to jump
              into high-demand Full-Stack, Cloud &amp; DevOps with 50% to 150% salary hikes.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Flexible morning, evening &amp; weekend live batches</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Modern microservices &amp; cloud architectures</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Resume rebranding for senior tech lead roles</span>
              </li>
            </ul>
          </div>

          {/* Track 3: Non-Tech Students Switching to IT */}
          <div className="bg-white rounded-3xl p-8 border-2 border-red-200 shadow-md hover:shadow-xl transition-all space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#E52320] text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
              Zero to Hero Track
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Non-Tech Students to IT</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              From Mechanical, Civil, Commerce, B.Sc, or career breaks. Absolutely zero prior programming
              experience needed. We guide you step-by-step with patient 1-on-1 mentors.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Zero-jargon programming logic &amp; foundations</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Daily interactive doubt clearance labs</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Over 350+ non-tech alumni successfully placed</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Featured Courses Grid with Category Tabs */}
      <section id="courses" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E52320] block mb-1">
              Job-Oriented Curriculum
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              Trending Software Programs
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {[
              { id: 'all', label: 'All Courses' },
              { id: 'fullstack', label: 'Full Stack' },
              { id: 'programming', label: 'Python & Java' },
              { id: 'testing', label: 'Testing QA' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-[#E52320] text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCourses.map((course) => {
            const courseImg = course.image || COURSE_IMAGE_FALLBACKS[course.slug] || '/assets/courses/python.jpg';
            const badgeText = course.badge || "Trending";
            const ratingText = course.rating || "4.9";
            const studentsCount = course.students_count || "500+";

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E5E7EB] shadow-xs hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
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
                      <span>{course.duration}</span>
                    </div>

                    <div className="absolute bottom-2.5 left-3 text-white text-[11px] font-medium drop-shadow-xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{course.level || "Classroom + Online"}</span>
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
                        100% Placement
                      </span>
                    </div>

                    <h3 className="font-extrabold text-base text-[#111827] group-hover:text-[#E52320] transition-colors line-clamp-1">
                      {course.title}
                    </h3>

                    {course.tagline && (
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {course.tagline}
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
                  <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between">
                    <Link
                      to="/contact"
                      className="text-[11px] font-bold text-gray-600 hover:text-[#E52320] flex items-center gap-1"
                    >
                      <span>Book Demo</span>
                    </Link>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="text-xs font-bold text-[#E52320] group-hover:text-[#C51D1A] flex items-center gap-1 hover:underline"
                    >
                      <span>Syllabus &rarr;</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Why Choose Hamotech - 6 Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            The Hamotech Methodology
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            6 Reasons Students Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              1
            </div>
            <h4 className="font-bold text-base text-gray-900">Real-Time Industry Faculty</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every trainer is an active software lead with 10+ years of building enterprise production applications.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              2
            </div>
            <h4 className="font-bold text-base text-gray-900">100% Placement Cell</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Dedicated placement coordinators coordinate resume building, interview calls, and recruitment drives.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              3
            </div>
            <h4 className="font-bold text-base text-gray-900">Interactive Coding Lab &amp; LMS</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Write code directly in our built-in web IDE with instant test case verification and syntax challenges.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              4
            </div>
            <h4 className="font-bold text-base text-gray-900">Live Enterprise Projects</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Build and deploy 4+ capstone projects from scratch that stand out on your GitHub profile and resume.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              5
            </div>
            <h4 className="font-bold text-base text-gray-900">Daily Video Backups</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Revisit any class anytime. HD session recordings, notes, and code repositories available 24/7.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              6
            </div>
            <h4 className="font-bold text-base text-gray-900">Dedicated Doubt Clearance</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Never get stuck on an error. Join our morning &amp; evening mentor desks for 1-on-1 code debugging.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Hiring Partners Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Our Placements Network
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
            50+ Top IT Companies Hire Our Alumni
          </h2>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 items-center justify-items-center">
            {['TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'Capgemini', 'HCL Tech', 'Tech Mahindra'].map((company) => (
              <div
                key={company}
                className="w-full py-4 px-3 bg-gray-50 rounded-xl border border-gray-100 text-center font-extrabold text-sm text-gray-700 hover:text-[#E52320] hover:bg-red-50 transition"
              >
                {company}
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/placements"
              className="text-xs font-bold text-[#E52320] hover:underline inline-flex items-center gap-1"
            >
              <span>Explore Verified Placements &amp; Alum Profiles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Call To Action Footer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="space-y-3 text-center md:text-left relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1 rounded-full">
              Speak With Senior Counselor
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Launch Your Software Career with Hamotech Today
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xl">
              Classes available in Classroom (Guduvanchery, Chennai) and Online Interactive Live mode.
              Call our counseling helpline at <strong>+91 9884166198</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 relative z-10">
            <a
              href="tel:+919884166198"
              className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold text-sm rounded-xl shadow-md transition flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Call +91 9884166198</span>
            </a>
            <Link
              to="/contact"
              className="px-6 py-3.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-semibold text-sm rounded-xl transition"
            >
              Book Free Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
