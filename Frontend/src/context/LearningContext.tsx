import React, { createContext, useCallback, useContext, useState } from 'react';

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
  syncCompletedTopics: (topicIds: string[]) => void;
  isTopicCompleted: (topicId: string) => boolean;
  enrolledCourseIds: Set<string>;
  enrollInCourse: (courseId: string) => void;
  syncEnrolledCourses: (courseIds: string[]) => void;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCourseId, setActiveCourseId] = useState<string>('1');
  const [activeModuleId, setActiveModuleId] = useState<string>('1');
  const [activeTopicId, setActiveTopicId] = useState<string>('1.1');

  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(() => new Set());

  const enrollInCourse = useCallback((courseId: string) => {
    setEnrolledCourseIds((prev) => new Set([...prev, String(courseId)]));
  }, []);

  const syncEnrolledCourses = useCallback((courseIds: string[]) => {
    setEnrolledCourseIds(new Set(courseIds.map((id) => String(id))));
  }, []);

  const [completedExerciseIds, setCompletedExerciseIds] = useState<Set<string>>(new Set());

  const [completedTopicIds, setCompletedTopicIds] = useState<Set<string>>(() => new Set());

  const markExerciseCompleted = useCallback((exerciseId: string) => {
    setCompletedExerciseIds((prev) => new Set([...prev, exerciseId]));
  }, []);

  const markTopicCompleted = useCallback((topicId: string) => {
    setCompletedTopicIds((prev) => new Set([...prev, String(topicId)]));
  }, []);

  const unmarkTopicCompleted = useCallback((topicId: string) => {
    setCompletedTopicIds((prev) => {
      const next = new Set(prev);
      next.delete(String(topicId));
      return next;
    });
  }, []);

  const toggleTopicCompleted = useCallback((topicId: string) => {
    setCompletedTopicIds((prev) => {
      const next = new Set(prev);
      const strId = String(topicId);
      if (next.has(strId)) {
        next.delete(strId);
      } else {
        next.add(strId);
      }
      return next;
    });
  }, []);

  const syncCompletedTopics = useCallback((topicIds: string[]) => {
    setCompletedTopicIds(new Set(topicIds.map((id) => String(id))));
  }, []);

  const isTopicCompleted = useCallback(
    (topicId: string): boolean => completedTopicIds.has(String(topicId)),
    [completedTopicIds]
  );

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
        syncCompletedTopics,
        isTopicCompleted,
        enrolledCourseIds,
        enrollInCourse,
        syncEnrolledCourses,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
};
