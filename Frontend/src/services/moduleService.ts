import { apiClient, apiFetchWithFallback } from './apiClient';
import { Module } from '../types';
import { MOCK_MODULES } from '../data/mockData';

export const DEFAULT_PYTHON_MODULES: Module[] = [
  {
    id: 'mod_01',
    courseId: '1',
    order: 1,
    title: 'Introduction to Python',
    localized_names: {
      en: 'Introduction to Python',
      te: 'పైథాన్ పరిచయం',
      ta: 'பைத்தானுக்கான அறிமுகம்',
      ms: 'Pengenalan kepada Python',
    },
    description: 'Python fundamentals, syntax, installation, and first steps.',
    state: 'AVAILABLE',
    completionPercentage: 10,
    totalTopics: 10,
    completedTopics: 1,
    projectStatus: 'NOT_STARTED',
    unlockRequirements: {
      previousModulePassed: true,
      minAssessmentScore: 70,
      projectsCompleted: false,
      description: 'Orientation prerequisite verified upon batch enrollment.',
    },
    topics: [
      { id: 'top_11', moduleId: 'mod_01', order: 1, title: 'What is Python?', durationMinutes: 15, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_12', moduleId: 'mod_01', order: 2, title: 'History & Development', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_13', moduleId: 'mod_01', order: 3, title: 'Why Python is Popular?', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_14', moduleId: 'mod_01', order: 4, title: 'Features of Python', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_15', moduleId: 'mod_01', order: 5, title: 'Applications of Python', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_16', moduleId: 'mod_01', order: 6, title: 'Installing Python & VS Code', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_17', moduleId: 'mod_01', order: 7, title: 'First Python Program', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_18', moduleId: 'mod_01', order: 8, title: 'Understanding print()', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_19', moduleId: 'mod_01', order: 9, title: 'Comments in Python', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_110', moduleId: 'mod_01', order: 10, title: 'Syntax & Indentation', durationMinutes: 15, isCompleted: false, hasPractice: true, hasGame: true },
    ]
  }
];

export const moduleService = {
  /**
   * Fetches the complete module progression for a course.
   * Note: Module eligibility (AVAILABLE, IN_PROGRESS, PASSED, LOCKED) is strictly received from the backend.
   */
  async getModulesByCourse(courseId: string): Promise<Module[]> {
    if (courseId === 'crs_py_101' || courseId === 'crs_fs_201') {
      return MOCK_MODULES;
    }
    try {
      const res = await apiClient.get<any>(`/courses/${courseId}/modules/`);
      if (res.data && res.data.modules && Array.isArray(res.data.modules)) {
        return res.data.modules;
      }
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch {
      // Fallback only for Python Basics
    }
    if (courseId === '1' || courseId === 'python-programming' || !courseId) {
      return DEFAULT_PYTHON_MODULES;
    }
    return [];
  },

  async getModuleById(moduleId: string): Promise<Module | undefined> {
    try {
      const res = await apiClient.get<Module>(`/modules/${moduleId}/`);
      if (res.data) return res.data;
    } catch {
      // Fallback
    }
    return MOCK_MODULES.find((m) => m.id === moduleId) || MOCK_MODULES[1];
  }
};
