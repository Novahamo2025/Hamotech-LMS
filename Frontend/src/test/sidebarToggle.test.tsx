import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LearningProvider } from '../context/LearningContext';
import { LanguageProvider } from '../context/LanguageContext';
import { StudentDashboard } from '../pages/dashboard/StudentDashboard';
import { UI_I18N } from '../data/multilingualContent';
import { courseService } from '../services/courseService';
import { moduleService, DEFAULT_PYTHON_MODULES } from '../services/moduleService';
import { lessonContentService } from '../services/lessonContentService';
import { adminService } from '../services/adminService';

describe('StudentDashboard collapsible topics sidebar', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(courseService, 'getCourses').mockResolvedValue([]);
    vi.spyOn(courseService, 'getCourseById').mockResolvedValue(undefined);
    vi.spyOn(moduleService, 'getModulesByCourse').mockResolvedValue(DEFAULT_PYTHON_MODULES);
    vi.spyOn(lessonContentService, 'getTopicLesson').mockResolvedValue({
      id: 'top_11',
      topic_id: 'top_11',
      module_id: 1,
      module_number: 1,
      module_name: 'Introduction to Python',
      order_number: 1,
      order_display: '1.1',
      name: 'What is Python?',
      lesson_title: '1.1 What is Python?',
      content_status: 'published',
      content_blocks: [],
    });
    vi.spyOn(adminService, 'getStudentEvents').mockResolvedValue([]);
  });

  it('closes the side content list via the arrow button and re-opens it', async () => {
    render(
      <MemoryRouter initialEntries={['/courses/1/learn']}>
        <AuthProvider>
          <LearningProvider>
            <LanguageProvider>
              <Routes>
                <Route path="/courses/:courseId/learn" element={<StudentDashboard />} />
              </Routes>
            </LanguageProvider>
          </LearningProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    const closeBtn = await screen.findByTestId('close-topics-sidebar-btn');
    const sidebar = closeBtn.closest('aside');
    expect(sidebar).not.toBeNull();
    expect(sidebar).not.toHaveClass('hidden');
    expect(sidebar).toHaveAttribute('aria-hidden', 'false');
    expect(screen.queryByTestId('open-topics-sidebar-btn')).not.toBeInTheDocument();

    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(sidebar).toHaveClass('hidden');
      expect(sidebar).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByTestId('open-topics-sidebar-btn')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('open-topics-sidebar-btn'));

    await waitFor(() => {
      expect(sidebar).not.toHaveClass('hidden');
      expect(sidebar).toHaveAttribute('aria-hidden', 'false');
      expect(screen.queryByTestId('open-topics-sidebar-btn')).not.toBeInTheDocument();
    });
  });

  it('defines localized sidebar toggle labels for all supported languages', () => {
    (['en', 'te', 'ta', 'ms'] as const).forEach((lang) => {
      expect(UI_I18N[lang].hideTopicsSidebar).toBeTruthy();
      expect(UI_I18N[lang].showTopicsSidebar).toBeTruthy();
    });
  });
});
