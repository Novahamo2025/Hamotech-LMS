import { apiClient, apiFetchWithFallback } from './apiClient';
import { ProjectDetails } from '../types';
import { MOCK_PROJECT_DETAILS } from '../data/mockData';

export const projectService = {
  async getProjectDetails(moduleId: string): Promise<ProjectDetails> {
    return apiFetchWithFallback(
      () => apiClient.get<ProjectDetails>(`/modules/${moduleId}/project`),
      MOCK_PROJECT_DETAILS
    );
  },

  async submitProject(moduleId: string, data: { githubUrl: string; liveUrl?: string; fileName?: string }): Promise<ProjectDetails> {
    return apiFetchWithFallback(
      () => apiClient.post<ProjectDetails>(`/modules/${moduleId}/project/submit`, data),
      () => ({
        ...MOCK_PROJECT_DETAILS,
        status: 'UNDER_REVIEW',
        submission: {
          githubUrl: data.githubUrl,
          liveUrl: data.liveUrl,
          fileName: data.fileName || 'project-submission.zip',
          submittedAt: new Date().toISOString(),
          trainerFeedback: 'Submission received and placed in mentor review queue.'
        }
      })
    );
  }
};
