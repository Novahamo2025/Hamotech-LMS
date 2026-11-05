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
    return saved ? new Set(JSON.parse(saved)) : new Set(['crs_py_101']);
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

  const [completedTopicIds, setCompletedTopicIds] = useState<Set<string>>(
    new Set(['top_01', 'top_02', 'top_03', 'top_04', 'top_05', 'top_06', 'top_07', 'top_08', 'top_09', 'top_10'])
  );

  const markExerciseCompleted = (exerciseId: string) => {
    setCompletedExerciseIds((prev) => new Set([...prev, exerciseId]));
  };

  const markTopicCompleted = (topicId: string) => {
    setCompletedTopicIds((prev) => new Set([...prev, topicId]));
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
