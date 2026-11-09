import React, { useEffect, useState } from 'react';
import { publicService, PlacementsPageData } from '../../services/publicService';

export const PlacementsPage: React.FC = () => {
  const [data, setData] = useState<PlacementsPageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicService.getPlacements()
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load placements data", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight">
          {data?.title || "Placements that change careers"}
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">
          Placement results, recent offers and hiring partners.
        </p>
      </div>

      {/* 3 Metric Cards matching Screen W3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Placement Rate Circular Card */}
        <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider block mb-2">
              Placement rate
            </span>
            <span className="text-3xl font-extrabold text-[#111827]">
              {data?.stats.placement_rate || "90%"}
            </span>
          </div>
          {/* Circular red ring */}
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-16 h-16 transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="#FEE2E2"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="#E52320"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="163.36"
                strokeDashoffset="16.33"
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-bold text-[#E52320]">90%</span>
          </div>
        </div>

        {/* Highest Package Card */}
        <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col justify-center">
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider block mb-2">
            Highest package
          </span>
          <span className="text-3xl font-extrabold text-[#111827]">
            {data?.stats.highest_package || "[Rs. LPA]"}
          </span>
        </div>

        {/* Companies Visited Card */}
        <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm flex flex-col justify-center">
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider block mb-2">
            Companies visited
          </span>
          <span className="text-3xl font-extrabold text-[#111827]">
            {data?.stats.companies_visited || "[50+]"}
          </span>
        </div>
      </div>

      {/* Recently Placed Alumni Cards matching W3 */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#111827]">Recently placed</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data?.recently_placed.map((alumnus) => (
            <div
              key={alumnus.id}
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex items-center gap-4 hover:shadow-md transition"
            >
              <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] font-bold text-sm flex items-center justify-center border border-[#FEE2E2] shrink-0">
                {alumnus.initials}
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#111827]">
                  {alumnus.name}
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  <span className="font-medium text-[#374151]">{alumnus.company}</span> • {alumnus.package}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hiring Partners matching W3 */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#111827]">Hiring partners</h2>

        <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            {data?.hiring_partners.map((partner, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-semibold text-[#4B5563] rounded-xl"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
