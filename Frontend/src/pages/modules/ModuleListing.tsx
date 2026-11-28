import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { moduleService } from '../../services/moduleService';
import { Module } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { 
  Layers, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Clock, 
  Award, 
  FolderGit2, 
  ChevronRight, 
  AlertCircle,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export const ModuleListing: React.FC = () => {
  const { courseId = 'crs_py_101' } = useParams<{ courseId?: string }>();
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchModules() {
      setIsLoading(true);
      try {
        const data = await moduleService.getModulesByCourse(courseId);
        setModules(data);
      } finally {
        setIsLoading(false);
      }
    }
    fetchModules();
  }, [courseId]);

  if (isLoading) {
    return <Spinner size="lg" text="Querying backend module progression & eligibility states..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Module Progression & Qualifying Gateways
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl">
            Module unlocking is verified strictly by the academic backend engine. Students must achieve 
            a minimum qualifying score of <strong className="text-[#D92332]">70/100</strong> and have their 
            live project approved before succeeding to the subsequent module.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 bg-[#F7F8FA] p-3 rounded-xl border border-gray-200 text-[11px]">
          <Badge variant="moduleState" moduleState="PASSED" size="sm" />
          <Badge variant="moduleState" moduleState="IN_PROGRESS" size="sm" />
          <Badge variant="moduleState" moduleState="AVAILABLE" size="sm" />
          <Badge variant="moduleState" moduleState="LOCKED" size="sm" />
        </div>
      </div>

      {/* Modules Roadmap Grid */}
      <div className="space-y-5">
        {modules.map((m, idx) => {
          const isLocked = m.state === 'LOCKED';
          const isPassed = m.state === 'PASSED';
          const isInProgress = m.state === 'IN_PROGRESS';

          return (
            <Card
              key={m.id}
              className={`p-6 transition-all border ${
                isInProgress
                  ? 'border-[#D92332]/50 shadow-card ring-1 ring-[#D92332]/20'
                  : isPassed
                  ? 'border-emerald-200'
                  : isLocked
                  ? 'border-gray-200 bg-gray-50/60'
                  : 'border-blue-200'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                {/* Left Meta */}
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-gray-500">
                      STEP {String(idx + 1).padStart(2, '0')}
                    </span>
                    <Badge variant="moduleState" moduleState={m.state} />
                    
                    {/* Project Status Pill */}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                        m.projectStatus === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : m.projectStatus === 'UNDER_REVIEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <FolderGit2 className="w-3 h-3" />
                      Project: {(m.projectStatus || 'NOT_SUBMITTED').replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-[#20242B]">{m.title}</h3>
                    <p className="text-xs text-[#737B88] mt-1 leading-relaxed max-w-3xl">
                      {m.description}
                    </p>
                  </div>

                  {/* Backend Eligibility / Unlock Requirements Notice */}
                  {isLocked && m.unlockRequirements && (
                    <div className="p-3 bg-gray-100 border border-gray-200 rounded-lg text-xs text-gray-600 flex items-start gap-2">
                      <Lock className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-gray-800">Locked by Academic Engine: </strong>
                        <span>{m.unlockRequirements.description}</span>
                        <span className="block text-[11px] text-gray-500 mt-0.5">
                          Official Gateway Threshold: ≥ {m.unlockRequirements.minAssessmentScore}/100
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Progress & Action Cluster */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 lg:w-64 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                  <div className="w-full space-y-1 text-left lg:text-right">
                    <div className="flex justify-between lg:justify-end gap-3 text-xs">
                      <span className="text-[#737B88]">Topics: {m.completedTopics}/{m.totalTopics}</span>
                      <strong className={isPassed ? 'text-emerald-700' : 'text-[#D92332]'}>
                        {m.completionPercentage}%
                      </strong>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isPassed ? 'bg-emerald-600' : 'bg-[#D92332]'
                        }`}
                        style={{ width: `${m.completionPercentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Assessment score indicator */}
                  <div className="flex items-center gap-2 text-xs">
                    <Award className="w-4 h-4 text-[#D92332]" />
                    <span className="text-[#737B88]">Qualifying Score:</span>
                    <strong className="text-[#20242B]">
                      {m.assessmentScore && m.assessmentScore > 0 ? `${m.assessmentScore} / 100` : 'Not Attempted'}
                    </strong>
                  </div>

                  {/* Action Link */}
                  {!isLocked ? (
                    <Link
                      to={`/courses/${courseId}/modules/${m.id}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white bg-[#D92332] hover:bg-[#A91624] transition-colors shadow-2xs"
                    >
                      <span>Explore Module</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-gray-400 bg-gray-200 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked (Prereq Required)</span>
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
