import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { projectService } from '../../services/projectService';
import { ProjectDetails } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { Spinner } from '../../components/common/Spinner';
import { 
  FolderGit2, 
  GitBranch, 
  UploadCloud, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Award, 
  AlertCircle,
  ExternalLink,
  RotateCcw
} from 'lucide-react';

export const LiveProjectSubmission: React.FC = () => {
  const { moduleId = 'mod_02' } = useParams<{ moduleId?: string }>();
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [githubUrl, setGithubUrl] = useState<string>('');
  const [liveUrl, setLiveUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [githubError, setGithubError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await projectService.getProjectDetails(moduleId);
        setProject(data);
        if (data.submission) {
          setGithubUrl(data.submission.githubUrl || '');
          setLiveUrl(data.submission.liveUrl || '');
          setFileName(data.submission.fileName || '');
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [moduleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGithubError(null);

    const trimmedUrl = githubUrl.trim();
    if (!trimmedUrl) {
      setGithubError('GitHub repository URL is mandatory for evaluation');
      return;
    }

    // Verify valid GitHub repo URL pattern
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/;
    if (!githubPattern.test(trimmedUrl)) {
      setGithubError('Invalid repository URL. Must be in format: https://github.com/username/repository');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await projectService.submitProject(moduleId, {
        githubUrl: trimmedUrl,
        liveUrl: liveUrl.trim() || undefined,
        fileName: fileName || 'project_archive.zip',
      });
      setProject(updated);
      setSubmitSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !project) {
    return <Spinner size="lg" text="Loading Live Project Specifications..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-[#D92332]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#D92332]">
              Module 2 Capstone Deliverable
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
            {project.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#737B88] font-medium">Review Status:</span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              project.status === 'APPROVED'
                ? 'bg-emerald-100 text-emerald-800'
                : project.status === 'UNDER_REVIEW'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {project.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Project Description, Milestones & Expected Output (Col 7) */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#737B88] mb-1">
                Project Overview & Business Context
              </h3>
              <p className="text-sm text-[#20242B] leading-relaxed">
                {project.description}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
              <h4 className="text-xs font-bold text-[#20242B]">Problem Statement:</h4>
              <p className="text-xs text-[#737B88] leading-relaxed">
                {project.problemStatement}
              </p>
            </div>

            {/* Milestones Checklist */}
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#737B88]">
                Architectural Milestones Checklist:
              </h4>
              <div className="space-y-2">
                {project.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 bg-white border border-[#E5E7EB] rounded-lg flex items-start gap-3"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        m.isCompleted ? 'text-emerald-600' : 'text-gray-300'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[#20242B]">{m.title}</p>
                      <p className="text-[11px] text-[#737B88] mt-0.5">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Expected Output */}
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200 space-y-1">
              <h4 className="text-xs font-bold text-blue-950">Expected Software Output:</h4>
              <p className="text-xs text-blue-900 leading-relaxed">{project.expectedOutput}</p>
            </div>
          </Card>
        </div>

        {/* Right: Submission Form & Trainer Feedback (Col 5) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Trainer Feedback Banner if exists */}
          {project.submission?.trainerFeedback && (
            <Card className="p-5 border-amber-200 bg-amber-50/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-bold text-amber-950">
                    Faculty Review & Feedback
                  </h4>
                </div>
                {project.submission.trainerScore && (
                  <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                    Score: {project.submission.trainerScore} / 100
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-900 leading-relaxed bg-white/70 p-3 rounded-lg border border-amber-200">
                &ldquo;{project.submission.trainerFeedback}&rdquo;
              </p>
              <div className="flex items-center justify-between text-[11px] text-amber-800">
                <span>Evaluator: Dr. Suresh Varma</span>
                <span>Submitted: {new Date(project.submission.submittedAt).toLocaleDateString()}</span>
              </div>
            </Card>
          )}

          {/* Submission / Resubmission Card */}
          <Card className="p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-[#20242B]">
                {project.submission ? 'Resubmit Project Update' : 'Submit Project for Review'}
              </h3>
              <p className="text-xs text-[#737B88] mt-0.5">
                Provide public GitHub repository URL and optional archive upload.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="GitHub Repository URL"
                required
                placeholder="https://github.com/username/project-repo"
                value={githubUrl}
                onChange={(e) => {
                  setGithubUrl(e.target.value);
                  if (githubError) setGithubError(null);
                }}
                error={githubError || undefined}
                leftIcon={<GitBranch className="w-4 h-4" />}
                helperText="Ensure repository permissions are set to Public for mentor review."
              />

              <Input
                label="Live Demo URL (Optional)"
                placeholder="https://my-lms-project.vercel.app"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                leftIcon={<ExternalLink className="w-4 h-4" />}
              />

              {/* File upload simulator */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#20242B]">
                  Project Archive ZIP (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-[#D92332] transition-colors cursor-pointer bg-gray-50/50">
                  <UploadCloud className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">
                    {fileName ? fileName : 'Click to select project archive (.zip or .tar.gz)'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Maximum size: 25 MB</p>
                  <input
                    type="file"
                    className="hidden"
                    id="project-file"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setFileName(e.target.files[0].name);
                      }
                    }}
                  />
                  <label
                    htmlFor="project-file"
                    className="inline-block mt-2 text-[11px] font-bold text-[#D92332] hover:underline cursor-pointer"
                  >
                    Browse Files
                  </label>
                </div>
              </div>

              {submitSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Project submitted successfully! Placed in mentor review queue.</span>
                </div>
              )}

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full"
                leftIcon={project.submission ? <RotateCcw className="w-4 h-4" /> : <UploadCloud className="w-4 h-4" />}
              >
                {project.submission ? 'Submit Revised Version' : 'Submit for Academic Review'}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
