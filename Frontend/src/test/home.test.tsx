import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../pages/public/HomePage';
import { CourseFlipCard } from '../components/common/CourseFlipCard';
import { publicService } from '../services/publicService';
import { LanguageProvider } from '../context/LanguageContext';

// Local IntersectionObserver mock simulating elements entering viewport
class MockIntersectionObserver {
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe = (target: Element) => {
    this.callback(
      [
        {
          isIntersecting: true,
          intersectionRatio: 0.5,
          target,
        } as IntersectionObserverEntry,
      ],
      this as unknown as IntersectionObserver
    );
  };
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = '';
  thresholds = [0.12];
}

describe('Homepage & Trending Software Programs Flip Card', () => {
  beforeEach(() => {
    (globalThis as any).IntersectionObserver = MockIntersectionObserver;
  });

  it('renders Trending Software Programs with course flip cards', async () => {
    vi.spyOn(publicService, 'getHomePage').mockResolvedValueOnce({
      brand: 'HAMOTECH IT Solutions',
      tagline: 'Software Training & Coaching Institute',
      hero: { badge: 'Est. 2015', title: 'Learn Tech', subtitle: 'Get Hired' },
      trust_stats_items: [],
      popular_courses: [
        {
          id: 1,
          title: 'Python Programming',
          slug: 'python-programming',
          duration: '4 months',
          icon_letter: 'P',
          badge: 'Bestseller',
          rating: '4.9',
          students_count: '1,450+',
          skills: ['Python 3', 'Django', 'PostgreSQL'],
          level: 'Beginner to Advanced',
          tagline: 'Master Python and Django REST APIs.',
        },
      ],
    });

    render(
      <MemoryRouter>
        <LanguageProvider>
          <HomePage />
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Trending Software Programs')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByText('Python Programming').length).toBeGreaterThan(0);
    });
  });

  it('toggles CourseFlipCard between front and highlights back face', async () => {
    render(
      <MemoryRouter>
        <CourseFlipCard
          index={0}
          fallbackImage="/assets/courses/python.jpg"
          course={{
            id: 1,
            title: 'Full Stack Development',
            slug: 'full-stack-development',
            duration: '6 months',
            icon_letter: 'F',
            badge: 'Highest Placement',
            rating: '4.9',
            students_count: '2,100+',
            skills: ['React 19', 'Node.js', 'MongoDB'],
            level: 'Job Ready Track',
            tagline: 'End-to-end full stack training.',
          }}
        />
      </MemoryRouter>
    );

    const frontSyllabusLink = screen.getByRole('link', { name: /syllabus →/i });
    const backSyllabusLink = screen.getByRole('link', { name: /full syllabus/i });
    const frontContainer = frontSyllabusLink.closest('.backface-hidden') || frontSyllabusLink.parentElement?.parentElement?.parentElement;
    const backContainer = backSyllabusLink.closest('.pointer-events-none, .pointer-events-auto');

    expect(frontContainer?.className).toContain('pointer-events-auto');
    expect(backContainer?.className).toContain('pointer-events-none');

    // Flip to back highlights face
    const highlightsBtn = screen.getByRole('button', { name: /highlights/i });
    fireEvent.click(highlightsBtn);

    await waitFor(() => {
      expect(backContainer?.className).toContain('pointer-events-auto');
      expect(frontContainer?.className).toContain('pointer-events-none');
    });

    // Flip back to front face
    fireEvent.click(screen.getByRole('button', { name: /front/i }));

    await waitFor(() => {
      expect(frontContainer?.className).toContain('pointer-events-auto');
      expect(backContainer?.className).toContain('pointer-events-none');
    });
  });
});
