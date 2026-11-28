import React, { createContext, useContext, useState } from 'react';

interface LearningContextType {
  activeCourseId: string;
  activeModuleId: string;
  activeTopicId: string;
  setActiveCourseId: (id: string) => void;
  setActiveModuleId: (id: string) => void;
  setActiveTopicId: (id: string) => void;
  completedExerciseIds: Set<string>;
  markExerciseCompleted: (exerciseId: string) => void;
  completedTopicIds: Set<string>;
  markTopicCompleted: (topicId: string) => void;
  unmarkTopicCompleted: (topicId: string) => void;
  toggleTopicCompleted: (topicId: string) => void;
  isTopicCompleted: (topicId: string) => boolean;
  enrolledCourseIds: Set<string>;
  enrollInCourse: (courseId: string) => void;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCourseId, setActiveCourseId] = useState<string>('crs_py_101');
  const [activeModuleId, setActiveModuleId] = useState<string>('mod_02');
  const [activeTopicId, setActiveTopicId] = useState<string>('top_11');

  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('hamotech_enrolled_courses');
    return saved ? new Set(JSON.parse(saved)) : new Set(['crs_py_101', '1', '2']);
  });

  const enrollInCourse = (courseId: string) => {
    setEnrolledCourseIds((prev) => {
      const next = new Set([...prev, courseId]);
      localStorage.setItem('hamotech_enrolled_courses', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const [completedExerciseIds, setCompletedExerciseIds] = useState<Set<string>>(
    new Set(['ex_1', 'ex_2'])
  );

  const [completedTopicIds, setCompletedTopicIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('hamotech_completed_topics');
    return saved
      ? new Set(JSON.parse(saved))
      : new Set([
          'top_01', 'top_02', 'top_03', 'top_04', 'top_05',
          'top_06', 'top_07', 'top_08', 'top_09', 'top_10',
          'top_11'
        ]);
  });

  const markExerciseCompleted = (exerciseId: string) => {
    setCompletedExerciseIds((prev) => new Set([...prev, exerciseId]));
  };

  const markTopicCompleted = (topicId: string) => {
    setCompletedTopicIds((prev) => {
      const next = new Set([...prev, String(topicId)]);
      localStorage.setItem('hamotech_completed_topics', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const unmarkTopicCompleted = (topicId: string) => {
    setCompletedTopicIds((prev) => {
      const next = new Set(prev);
      next.delete(String(topicId));
      localStorage.setItem('hamotech_completed_topics', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const toggleTopicCompleted = (topicId: string) => {
    setCompletedTopicIds((prev) => {
      const next = new Set(prev);
      const strId = String(topicId);
      if (next.has(strId)) {
        next.delete(strId);
      } else {
        next.add(strId);
      }
      localStorage.setItem('hamotech_completed_topics', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const isTopicCompleted = (topicId: string): boolean => {
    return completedTopicIds.has(String(topicId));
  };

  return (
    <LearningContext.Provider
      value={{
        activeCourseId,
        activeModuleId,
        activeTopicId,
        setActiveCourseId,
        setActiveModuleId,
        setActiveTopicId,
        completedExerciseIds,
        markExerciseCompleted,
        completedTopicIds,
        markTopicCompleted,
        unmarkTopicCompleted,
        toggleTopicCompleted,
        isTopicCompleted,
        enrolledCourseIds,
        enrollInCourse,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
};
