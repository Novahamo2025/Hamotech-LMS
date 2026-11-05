import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { LearningProvider } from '../context/LearningContext';
import { AppRoutes } from '../routes/AppRoutes';
import { User } from '../types';

const renderApp = (initialRoute: string, initialUser?: User | null) => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider initialUser={initialUser}>
        <LanguageProvider>
          <LearningProvider>
            <AppRoutes />
          </LearningProvider>
        </LanguageProvider>
      </AuthProvider>
    </MemoryRouter>
  );
};

describe('Navigation, Authorization & Route Guards', () => {
  it('redirects student away from trainer portal to course syllabus', async () => {
    // Force role to student in localStorage
    localStorage.setItem('hamotech_active_role', 'student');

    renderApp('/trainer/dashboard');

    // ProtectedRoute redirects student back to /courses/crs_py_101/syllabus
    await waitFor(() => {
      expect(screen.getByText(/Full Stack Python & Enterprise AI/i)).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated requests to login', async () => {
    renderApp('/profile', null);

    await waitFor(() => {
      expect(screen.getByText(/Sign In to Your Learning Portal/i)).toBeInTheDocument();
    });
  });
});
