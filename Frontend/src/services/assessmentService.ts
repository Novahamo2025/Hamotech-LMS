import { apiClient, apiFetchWithFallback } from './apiClient';
import { MCQSet, MCQQuestion, MockExam, MockExamResult } from '../types';
import { MOCK_MCQ_SETS, MOCK_MCQ_QUESTIONS } from '../data/mockData';

export const assessmentService = {
  async getMCQSets(moduleId: string): Promise<MCQSet[]> {
    return apiFetchWithFallback(
      () => apiClient.get<MCQSet[]>(`/modules/${moduleId}/mcq-sets`),
      MOCK_MCQ_SETS
    );
  },

  async getMCQQuestions(setId: string): Promise<MCQQuestion[]> {
    return apiFetchWithFallback(
      () => apiClient.get<MCQQuestion[]>(`/mcq-sets/${setId}/questions`),
      MOCK_MCQ_QUESTIONS
    );
  },

  async submitMCQSet(setId: string, answers: Record<string, string>): Promise<{ score: number; percentage: number; isPassed: boolean }> {
    return apiFetchWithFallback(
      () => apiClient.post(`/mcq-sets/${setId}/submit`, { answers }),
      () => {
        let correct = 0;
        MOCK_MCQ_QUESTIONS.forEach((q) => {
          if (answers[q.id] === q.correctOptionId) {
            correct += 1;
          }
        });
        const percentage = Math.round((correct / MOCK_MCQ_QUESTIONS.length) * 100);
        return {
          score: correct * 20,
          percentage,
          isPassed: percentage >= 70
        };
      }
    );
  },

  async getMockExam(moduleId: string): Promise<MockExam> {
    return apiFetchWithFallback(
      () => apiClient.get<MockExam>(`/modules/${moduleId}/mock-exam`),
      {
        id: `mock_exam_${moduleId}`,
        moduleId,
        title: 'Module 2: Official Qualifying Assessment (Loops & Functions)',
        durationMinutes: 45,
        passPercentage: 70,
        totalQuestions: 25,
        instructions: [
          'The qualifying pass threshold is strictly 70/100 as per HAMOTECH academic policy.',
          'The test contains 25 questions: 10 MCQ conceptual, 10 code output prediction, 5 syntax debug.',
          'Timer begins as soon as you proceed. Autosave records your selections continuously.',
          'Do not switch tabs or minimize window; exam proctoring logs focus anomalies.',
          'Remediation study guides will be dynamically generated upon submission.'
        ]
      }
    );
  },

  async submitMockExam(examId: string, answers: Record<string, string>, timeSpentSeconds: number): Promise<MockExamResult> {
    return apiFetchWithFallback(
      () => apiClient.post<MockExamResult>(`/mock-exams/${examId}/submit`, { answers, timeSpentSeconds }),
      {
        examId,
        score: 84,
        passed: true,
        timeSpentSeconds,
        submittedAt: new Date().toISOString(),
        breakdown: {
          correct: 21,
          incorrect: 3,
          unattempted: 1
        },
        remediationSuggestions: [
          'Review Python LEGB scope hierarchy with global and nonlocal keywords.',
          'Practice nested list comprehension syntax to avoid off-by-one errors.',
          'Review generator expressions vs list comprehensions in memory-constrained environments.'
        ]
      }
    );
  }
};
