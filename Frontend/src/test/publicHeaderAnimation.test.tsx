import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { LearningProvider } from '../context/LearningContext';
import { AppRoutes } from '../routes/AppRoutes';
import { publicService } from '../services/publicService';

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

describe('Public Header Unified Transition Flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    (globalThis as any).IntersectionObserver = MockIntersectionObserver;
    window.scrollTo = vi.fn();
    vi.spyOn(publicService, 'getHomePage').mockResolvedValue({
      brand: 'HAMOTECH IT Solutions',
      tagline: 'Software Training & Coaching Institute',
      hero: { badge: 'Est. 2015', title: 'Learn Tech', subtitle: 'Get Hired' },
      stats: {
        students_trained: '1000+',
        hiring_partners: '120+',
        placement_rate: '90%',
        years_experience: '10+',
      },
      trust_stats_items: [],
      popular_courses: [],
    });
    vi.spyOn(publicService, 'getPlacements').mockResolvedValue({
      title: 'Placements that change careers',
      stats: {
        placement_rate: '90%',
        highest_package: '12 LPA',
        companies_visited: '120+',
      },
      recently_placed: [],
      hiring_partners: [],
    });
    vi.spyOn(publicService, 'getContactInfo').mockResolvedValue({
      title: 'Contact Hamotech',
      address: 'Guduvanchery, Chennai',
      phone: '+91 9884166198',
      email: 'hamotechitsolution@gmail.com',
      map_location_url: 'https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6',
      courses_options: [{ id: 1, title: 'Python Programming', slug: 'python-programming' }],
    });
  });

  it('cycles Home -> Courses -> Placements -> About Us -> Contact in a single unified transition wrapper', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider initialUser={null}>
          <LanguageProvider>
            <LearningProvider>
              <AppRoutes />
            </LearningProvider>
          </LanguageProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    const headerNav = screen.getByRole('navigation');
    expect(screen.getByTestId('public-page-transition')).toBeInTheDocument();

    // 1. Click Courses
    fireEvent.click(within(headerNav).getByRole('link', { name: /^Courses$/i }));
    await waitFor(() => {
      expect(document.getElementById('courses')).toBeInTheDocument();
      expect(within(headerNav).getByRole('link', { name: /^Courses$/i })).toHaveClass('text-[#E52320]');
    });

    // 2. Click Placements
    fireEvent.click(within(headerNav).getByRole('link', { name: /^Placements$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Placements that change careers/i)).toBeInTheDocument();
      expect(within(headerNav).getByRole('link', { name: /^Placements$/i })).toHaveClass('text-[#E52320]');
    });

    // 3. Click About Us
    fireEvent.click(within(headerNav).getByRole('link', { name: /^About Us$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Empowering Careers in Tech/i)).toBeInTheDocument();
      expect(screen.getByText(/Tailored Training for Every Career Stage/i)).toBeInTheDocument();
      expect(screen.getByText(/Our Journey/i)).toBeInTheDocument();
      expect(within(headerNav).getByRole('link', { name: /^About Us$/i })).toHaveClass('text-[#E52320]');
    });

    // 4. Click Contact
    fireEvent.click(within(headerNav).getByRole('link', { name: /^Contact$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Talk to Our Career Counselors/i)).toBeInTheDocument();
      expect(screen.getByText(/Send an Enquiry \/ Book Free Demo/i)).toBeInTheDocument();
      expect(screen.getByText(/Google Map Location/i)).toBeInTheDocument();
      expect(within(headerNav).getByRole('link', { name: /^Contact$/i })).toHaveClass('text-[#E52320]');
    });

    // 5. Click Book Free Demo directly targets #book-demo form
    const bookDemoBtn = screen
      .getAllByRole('link', { name: /Book Free Demo/i })
      .find((el) => el.getAttribute('href') === '/contact#book-demo');
    expect(bookDemoBtn).toBeDefined();
    fireEvent.click(bookDemoBtn!);
    await waitFor(() => {
      const formCard = document.getElementById('book-demo');
      expect(formCard).toBeInTheDocument();
      expect(formCard).toHaveClass('ring-2');
      expect(within(headerNav).getByRole('link', { name: /^Contact$/i })).not.toHaveClass('text-[#E52320]');
    });

    // 6. Click Home
    fireEvent.click(within(headerNav).getByRole('link', { name: /^Home$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Learn Tech/i)).toBeInTheDocument();
      expect(within(headerNav).getByRole('link', { name: /^Home$/i })).toHaveClass('text-[#E52320]');
    });
  });
});
