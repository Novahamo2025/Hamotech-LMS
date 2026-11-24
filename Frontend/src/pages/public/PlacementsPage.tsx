import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Building2,
  CheckCircle2,
  Sparkles,
  Briefcase,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { publicService, PlacementsPageData } from '../../services/publicService';

// Mapping of student names to local profile pictures
const STUDENT_IMAGES: Record<string, string> = {
  'Karthik M': '/assets/students/karthik.jpg',
  'Priya S': '/assets/students/priya.jpg',
  'Ravi Kumar': '/assets/students/ravi.jpg',
  'Ananya Sharma': '/assets/students/ananya.jpg',
  'Rahul Verma': '/assets/students/rahul.jpg',
  'Sneha Reddy': '/assets/students/sneha.jpg',
};

// Mapping of company names to their official authentic vector logos
const COMPANY_LOGOS: Record<string, { logo: string; name: string }> = {
  'TCS': { logo: '/assets/companies/tcs.svg', name: 'Tata Consultancy Services' },
  'Tata Consultancy Services': { logo: '/assets/companies/tcs.svg', name: 'Tata Consultancy Services' },
  'Infosys': { logo: '/assets/companies/infosys.svg', name: 'Infosys' },
  'Wipro': { logo: '/assets/companies/wipro.svg', name: 'Wipro' },
  'Cognizant': { logo: '/assets/companies/cognizant.svg', name: 'Cognizant' },
  'HCL': { logo: '/assets/companies/hcl.svg', name: 'HCLTech' },
  'HCLTech': { logo: '/assets/companies/hcl.svg', name: 'HCLTech' },
  'Accenture': { logo: '/assets/companies/accenture.svg', name: 'Accenture' },
  'Tech Mahindra': { logo: '/assets/companies/tech-mahindra.svg', name: 'Tech Mahindra' },
  'Capgemini': { logo: '/assets/companies/capgemini.svg', name: 'Capgemini' },
  'Zoho': { logo: '/assets/companies/zoho.svg', name: 'Zoho' },
  'Amazon': { logo: '/assets/companies/amazon.svg', name: 'Amazon' },
};

export const PlacementsPage: React.FC = () => {
  const [data, setData] = useState<PlacementsPageData | null>(null);
  const [, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/success-stories') {
      setTimeout(() => {
        document.getElementById('success-stories')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [location.pathname]);

  useEffect(() => {
    publicService.getPlacements()
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load placements data", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="space-y-2"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Verified Career Transformations
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-[#111827] tracking-tight">
          {data?.title || "Placements that change careers"}
        </h1>
        <p className="text-base text-[#4B5563] max-w-2xl">
          Real students, real offers. Discover our recently placed software engineers and our premier hiring partner network.
        </p>
      </motion.div>

      {/* 3 Metric Cards matching Screen W3 with upgraded visuals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Placement Rate Circular Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.45, delay: 0 }}
          className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
              Placement rate
            </span>
            <span className="text-4xl font-black text-[#111827]">
              {data?.stats.placement_rate || "90%"}
            </span>
            <p className="text-xs font-medium text-emerald-600 mt-2 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Consistent track record
            </p>
          </div>
          {/* Circular red progress indicator */}
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="#FEE2E2"
                strokeWidth="7"
                fill="transparent"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="32"
                stroke="#E52320"
                strokeWidth="7"
                fill="transparent"
                strokeDasharray="201.06"
                initial={{ strokeDashoffset: 201.06 }}
                animate={{ strokeDashoffset: 20.1 }}
                transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-sm font-black text-[#E52320]">90%</span>
          </div>
        </motion.div>

        {/* Highest Package Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
              Highest package
            </span>
            <span className="text-4xl font-black text-[#111827]">
              {data?.stats.highest_package || "Rs. 12 LPA"}
            </span>
            <p className="text-xs text-gray-500 mt-2">
              Average offer: <span className="font-bold text-gray-800">Rs. 6.8 LPA</span>
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-100 shrink-0">
            <TrendingUp className="w-7 h-7" />
          </div>
        </motion.div>

        {/* Companies Visited Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-2">
              Companies visited
            </span>
            <span className="text-4xl font-black text-[#111827]">
              {data?.stats.companies_visited || "50+"}
            </span>
            <p className="text-xs text-gray-500 mt-2">
              Tier-1 MNCs & Product Startups
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center border border-[#FEE2E2] shrink-0">
            <Building2 className="w-7 h-7" />
          </div>
        </motion.div>
      </div>

      {/* Recently Placed Alumni Cards with REAL STUDENT IMAGES */}
      <div id="success-stories" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E52320] block mb-1">
              Hall of Fame
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Recently placed students
            </h2>
          </div>
          <p className="text-xs font-medium text-gray-500">
            Profiles verified by Hamotech Training & Placement Cell
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.recently_placed.map((alumnus, idx) => {
            const studentImg = alumnus.image || STUDENT_IMAGES[alumnus.name] || '/assets/students/karthik.jpg';
            const companyMeta = COMPANY_LOGOS[alumnus.company];
            const companyLogo = alumnus.company_logo || companyMeta?.logo || '';

            return (
              <motion.div
                key={alumnus.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.08 }}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Profile Picture + Name & Role */}
                  <div className="flex items-start gap-4">
                    {/* Student Portrait Photo */}
                    <div className="relative shrink-0">
                      <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden border-2 border-white shadow-md ring-2 ring-gray-100 group-hover:ring-red-200 transition">
                        <img
                          src={studentImg}
                          alt={alumnus.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/assets/students/karthik.jpg';
                          }}
                        />
                      </div>
                      {/* Verified Badge Icon */}
                      <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-sm border-2 border-white">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Name & Job Role */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-extrabold text-base text-[#111827] group-hover:text-[#E52320] transition-colors truncate">
                        {alumnus.name}
                      </h3>
                      <p className="text-xs text-gray-500 font-medium truncate mt-0.5">
                        {alumnus.role || "Software Engineer"}
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                        {alumnus.batch || "Cohort 2025"}
                      </span>
                    </div>
                  </div>

                  {/* Company & Offer Details Card */}
                  <div className="mt-5 p-3 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between gap-3">
                    {/* Company Logo & Name */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      {companyLogo ? (
                        <div className="h-8 w-24 flex items-center justify-center shrink-0 bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-2xs">
                          <img
                            src={companyLogo}
                            alt={alumnus.company}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-gray-200 text-gray-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {alumnus.company[0]}
                        </div>
                      )}
                      <span className="font-bold text-xs text-[#1F2937] truncate">
                        {alumnus.company}
                      </span>
                    </div>

                    {/* Salary Package Badge */}
                    <div className="shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-black text-xs px-2.5 py-1 rounded-lg shadow-2xs">
                      {alumnus.package}
                    </div>
                  </div>
                </div>

                {/* Footer Micro Tag */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                  <span className="flex items-center gap-1 text-gray-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Offer Letter Verified
                  </span>
                  <span className="text-[#E52320] font-semibold group-hover:underline flex items-center gap-0.5">
                    Success Story <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Hiring Partners Section WITH OFFICIAL COLOR LOGOS */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E52320] block mb-1">
              Top Recruiters
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Our hiring partners
            </h2>
          </div>
          <p className="text-xs font-medium text-gray-500">
            50+ companies regularly hire our students through dedicated campus placement drives
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm">
          {/* Logo Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
            {data?.hiring_partners.map((partner, idx) => {
              const meta = COMPANY_LOGOS[partner];
              const logoUrl = meta?.logo || `/assets/companies/${partner.toLowerCase().replace(/[^a-z0-9]/g, '-')}.svg`;
              const displayName = meta?.name || partner;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.94 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                  className="p-6 rounded-2xl bg-white border border-gray-200 hover:border-red-200 hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center gap-3 text-center group cursor-pointer"
                >
                  {/* Company Logo Display with True Brand Colors */}
                  <div className="h-12 w-full flex items-center justify-center px-3">
                    <img
                      src={logoUrl}
                      alt={displayName}
                      className="max-h-10 max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>

                  {/* Company Name */}
                  <span className="text-xs font-bold text-gray-700 group-hover:text-[#E52320] transition-colors">
                    {partner}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Hiring Partners Assurance Banner */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#E52320]" />
              <span>Are you a recruiter? Hire our job-ready students directly with zero placement fees.</span>
            </div>
            <a
              href="/contact"
              className="text-[#E52320] font-bold hover:underline shrink-0"
            >
              Partner with Hamotech →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
