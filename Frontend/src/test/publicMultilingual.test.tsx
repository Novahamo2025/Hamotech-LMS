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

describe('Public Website Full Multilingual Coverage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    (globalThis as any).IntersectionObserver = MockIntersectionObserver;
    window.scrollTo = vi.fn();
    vi.spyOn(publicService, 'getHomePage').mockResolvedValue({
      brand: 'HAMOTECH IT Solutions',
      tagline: 'Software Training & Coaching Institute',
      hero: { badge: 'Est. 2015', title: 'Learn Job-Ready Tech.', subtitle: 'Get Hired.' },
      stats: {
        students_trained: '1000+',
        hiring_partners: '50+',
        placement_rate: '90%',
        years_experience: '10+',
      },
      trust_stats_items: [],
      popular_courses: [
        {
          id: 1,
          title: 'Python Programming',
          slug: 'python-programming',
          duration: '16 Weeks',
          icon_letter: 'P',
          badge: 'Bestseller',
          rating: '4.9',
          students_count: '1,450+',
          skills: ['Python 3', 'Django'],
          level: 'Beginner to Advanced',
          tagline: 'Master Python and Django.',
        },
      ],
    });
    vi.spyOn(publicService, 'getPlacements').mockResolvedValue({
      title: 'Placements that change careers',
      stats: {
        placement_rate: '90%',
        highest_package: 'Rs. 12 LPA',
        companies_visited: '50+',
      },
      recently_placed: [],
      hiring_partners: ['TCS'],
    });
    vi.spyOn(publicService, 'getContactInfo').mockResolvedValue({
      title: 'Contact Hamotech',
      address: 'Guduvanchery, Chennai, Tamil Nadu – 603202',
      phone: '+91 9884166198',
      email: 'hamotechitsolution@gmail.com',
      map_location_url: 'https://maps.app.goo.gl/gFyQ6qD1h1Egod1N6',
      courses_options: [],
    });
  });

  it('translates Home, Course Card, Placements, About Us, Contact, and Footer when switching to Tamil', async () => {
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

    // Switch to Tamil using the persistent top-bar language button
    fireEvent.click(screen.getAllByRole('button', { name: 'தமிழ்' })[0]);

    const headerNav = screen.getByRole('navigation');

    // Home sections & Course card & Footer in Tamil
    await waitFor(() => {
      expect(screen.getByText(/Hamotech LMS இல் யார் இணையலாம்\?/i)).toBeInTheDocument();
      expect(screen.getAllByText(/பைதான் நிரலாக்கம் \(Python\)/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/இன்றே ஹமோடெக்குடன் உங்கள் மென்பொருள் வாழ்க்கையைத் தொடங்குங்கள்/i)).toBeInTheDocument();
      expect(screen.getByText(/வேலைவாய்ப்பு சார்ந்த படிப்புகள்/i)).toBeInTheDocument();
    });

    // Placements page in Tamil
    fireEvent.click(within(headerNav).getByRole('link', { name: /^வேலைவாய்ப்புகள்$/i }));
    await waitFor(() => {
      expect(screen.getByText(/வாழ்க்கையை மாற்றும் வேலைவாய்ப்புகள்/i)).toBeInTheDocument();
      expect(screen.getByText(/எங்கள் வேலைவாய்ப்பு கூட்டாளர்கள்/i)).toBeInTheDocument();
    });

    // About Us page in Tamil
    fireEvent.click(within(headerNav).getByRole('link', { name: /^எங்களை பற்றி$/i }));
    await waitFor(() => {
      expect(screen.getByText(/தொழில்நுட்பத் துறையில் வாழ்க்கையை உயர்த்துகிறோம்/i)).toBeInTheDocument();
      expect(screen.getByText(/ஒவ்வொரு தொழில் நிலைக்கும் ஏற்ற பயிற்சி/i)).toBeInTheDocument();
      expect(screen.getByText(/IT வாழ்க்கையை உருவாக்கிய பத்தாண்டு/i)).toBeInTheDocument();
    });

    // Contact page in Tamil
    fireEvent.click(within(headerNav).getByRole('link', { name: /^தொடர்புகொள்ள$/i }));
    await waitFor(() => {
      expect(screen.getByText(/எங்கள் தொழில் ஆலோசகர்களிடம் பேசுங்கள்/i)).toBeInTheDocument();
      expect(screen.getByText(/விசாரணை அனுப்பவும் \/ இலவச டெமோ பதிவு செய்யவும்/i)).toBeInTheDocument();
      expect(screen.getByText(/மைய முகவரி & நேரங்கள்/i)).toBeInTheDocument();
    });

    // Switch to Telugu while on Contact and verify immediate update
    fireEvent.click(screen.getAllByRole('button', { name: 'తెలుగు' })[0]);
    await waitFor(() => {
      expect(screen.getByText(/మా కెరీర్ కౌన్సెలర్లతో మాట్లాడండి/i)).toBeInTheDocument();
      expect(screen.getByText(/విచారణ పంపండి \/ ఉచిత డెమో బుక్ చేయండి/i)).toBeInTheDocument();
    });

    // Switch to Malay while on Contact and verify immediate update
    fireEvent.click(screen.getAllByRole('button', { name: 'Melayu' })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Bercakap Dengan Kaunselor Kerjaya Kami/i)).toBeInTheDocument();
      expect(screen.getByText(/Hantar Pertanyaan \/ Tempah Demo Percuma/i)).toBeInTheDocument();
    });
  });
});
