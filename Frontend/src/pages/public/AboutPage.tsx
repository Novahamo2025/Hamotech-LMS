import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Briefcase,
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Clock,
  Laptop,
  Building2,
  ArrowRight,
  Phone,
  Mail,
  Compass,
  Target,
  ShieldCheck,
  Code2
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-16 py-10 pb-20">
      {/* 1. Hero Header Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-white via-white to-red-50/40 rounded-3xl p-8 sm:p-12 lg:p-16 border border-[#E5E7EB] shadow-sm relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-[#E52320] animate-pulse" />
              Started in 2015 &bull; 10+ Years of Excellence
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-tight">
              Empowering Careers in Tech.<br />
              <span className="bg-gradient-to-r from-[#E52320] to-[#FF4B47] bg-clip-text text-transparent">
                Over 1,000+ Success Stories.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              Founded in <strong>2015</strong>, Hamotech IT Solutions is one of the premier software
              training and career coaching institutes. For over a decade, we have been delivering hands-on,
              job-oriented programs that transform <strong>fresh college graduates</strong>,
              <strong> working professionals</strong>, and <strong>non-tech students</strong> into industry-ready
              software engineers.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/#courses"
                className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-bold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30 transition-all flex items-center gap-2 group"
              >
                <span>Explore Our Courses</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] hover:bg-gray-50 text-sm font-semibold rounded-xl transition shadow-sm"
              >
                Book Free Counseling & Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Trust Statistics Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center border border-red-100 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">1,000+</span>
                <span className="text-xs text-gray-500 font-medium">Trained &amp; Placed</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">Since 2015</span>
                <span className="text-xs text-gray-500 font-medium">10+ Years Legacy</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">50+</span>
                <span className="text-xs text-gray-500 font-medium">Hiring Partners</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#111827] block">₹12 LPA</span>
                <span className="text-xs text-gray-500 font-medium">Highest CTC Package</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Who We Train - 3 Dedicated Career Tracks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            Our Core Audiences
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
            Tailored Training for Every Career Stage
          </h2>
          <p className="text-sm text-gray-600">
            Whether you are fresh out of college, working in tech, or completely new to programming,
            our specialized tracks are crafted for your specific goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Fresh Graduates */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">For Fresh Graduates</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Bridge the gap between college theory and corporate expectations. We take B.Tech, MCA,
                and BCA graduates through rigorous hands-on coding, Git workflows, portfolio building,
                and mock placement drives to land their first high-paying job.
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Campus-to-Corporate transition bootcamp</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>4+ Live enterprise GitHub capstones</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Aptitude, reasoning &amp; technical interview prep</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-blue-600">Avg. 0 to 6 Months to Placement &rarr;</span>
            </div>
          </div>

          {/* Card 2: Working Professionals */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">For Working Professionals</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Accelerate your career, break out of support or manual testing roles, and transition into
                Full-Stack, Cloud &amp; DevOps, or AI engineering. Flexible weekend and evening live
                batches designed around your work commitments.
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Evening &amp; weekend interactive sessions</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Advanced microservices &amp; system architecture</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>50% to 150% salary hike career transitions</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-purple-600">Upskill to Tech Lead Roles &rarr;</span>
            </div>
          </div>

          {/* Card 3: Non-Tech Students Switching to IT */}
          <div className="bg-white rounded-3xl p-8 border-2 border-red-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#E52320] text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
              Speciality Track
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#111827]">Non-Tech to IT Transition</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                From Mechanical, Civil, Commerce, B.Sc, or career breaks into software engineering!
                Zero prior coding knowledge required. We teach from absolute fundamentals with patient,
                empathetic 1-on-1 mentorship until you write production code with confidence.
              </p>
              <ul className="space-y-2 text-xs text-gray-600 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Zero-jargon programming logic &amp; math basics</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Personal 1-on-1 mentor guidance &amp; doubt clearing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Complete career redirection with resume rebranding</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-[#E52320]">350+ Non-Tech Students Successfully Placed &rarr;</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Story & Milestones (2015 to Present) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gray-900 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none" />

          <div className="space-y-8 relative z-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B6B] block mb-1">
                Our Journey
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                A Decade of Shaping IT Careers (2015 – 2026)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
              <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700/80 space-y-3">
                <span className="text-2xl font-black text-[#FF6B6B]">2015</span>
                <h4 className="font-bold text-sm text-white">The Inception</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Founded with a mission to deliver practical, lab-based software coaching
                  focused on programming languages and core database engineering.
                </p>
              </div>

              <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700/80 space-y-3">
                <span className="text-2xl font-black text-amber-400">2018</span>
                <h4 className="font-bold text-sm text-white">Full Stack &amp; Corporate Cell</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Expanded curriculum to Full Stack Python, Java Microservices, and QA Automation,
                  partnering directly with 25+ software firms for hiring drives.
                </p>
              </div>

              <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700/80 space-y-3">
                <span className="text-2xl font-black text-emerald-400">2021</span>
                <h4 className="font-bold text-sm text-white">Hybrid Live Classroom</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Launched pan-India interactive live online batches alongside our physical classroom
                  center, introducing daily recording archives and cloud coding sandboxes.
                </p>
              </div>

              <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700/80 space-y-3">
                <span className="text-2xl font-black text-blue-400">2024–2026</span>
                <h4 className="font-bold text-sm text-white">1000+ Alumni Milestone</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Crossed over 1,000+ verified student placements, rolling out our next-generation
                  Hamotech LMS with AI practice, coding playgrounds, and dedicated career mentors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The Hamotech 6-Pillar Training System */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            The Hamotech Edge
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
            Why 1000+ Students Chose Hamotech
          </h2>
          <p className="text-sm text-gray-600">
            Our training methodology is designed around practical industry requirements rather than dry textbook theory.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              1
            </div>
            <h4 className="font-bold text-base text-gray-900">Real-Time Industry Faculty</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Learn directly from senior software developers and architects with 10+ years of active
              industry experience building real production systems.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              2
            </div>
            <h4 className="font-bold text-base text-gray-900">100% Placement Support</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Our dedicated placement team arranges direct interview drives, resume reviews, salary
              negotiation coaching, and mock interview drills.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              3
            </div>
            <h4 className="font-bold text-base text-gray-900">Hands-on LMS &amp; Coding Labs</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Practice coding inside our browser-based IDE with auto-graded test cases, syntax games,
              and step-by-step interactive topic tutorials.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              4
            </div>
            <h4 className="font-bold text-base text-gray-900">Live Enterprise Capstones</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Build full-scale web applications, REST APIs, and database schemas that solve real business
              problems and showcase them on your GitHub portfolio.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              5
            </div>
            <h4 className="font-bold text-base text-gray-900">Daily Video Backups &amp; Lifetime Access</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Missed a class? Revisit session recordings, code snippets, notes, and cheat sheets anytime
              through your personalized student portal.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold">
              6
            </div>
            <h4 className="font-bold text-base text-gray-900">Personal Doubt Mentorship</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Never get stuck on an error or syntax bug. Submit doubt tickets or join 1-on-1 lab trainer
              clearing desks every morning and evening.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Mission, Vision, and Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Our Mission</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              To democratize world-class software engineering education by removing jargon, providing
              affordable hands-on training, and connecting every passionate learner with rewarding IT careers.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Our Vision</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              To become India&apos;s most respected vocational technology institute where non-tech switchers,
              freshers, and working professionals gain genuine, verifiable competence that employers trust.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Our Values</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Integrity in placement metrics, relentless focus on student success, empathetic teaching,
              and commitment to continuous curriculum updates matching top tech stacks.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Call To Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-[#E52320] to-[#B91C1C] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 text-white px-3 py-1 rounded-full">
              Start Your IT Transformation
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">
              Ready to take your career to the next level?
            </h3>
            <p className="text-sm text-red-100 max-w-xl">
              Talk directly with our senior counselors. Get a free career roadmap, batch schedules,
              and reserve your seat for the upcoming free demo class.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a
              href="tel:+919884166198"
              className="px-6 py-3.5 bg-white text-[#E52320] font-bold text-sm rounded-xl hover:bg-gray-100 transition shadow flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#E52320]" />
              <span>Call +91 9884166198</span>
            </a>
            <Link
              to="/contact"
              className="px-6 py-3.5 bg-red-950/40 hover:bg-red-950/60 border border-white/30 text-white font-semibold text-sm rounded-xl transition"
            >
              Book Free Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
