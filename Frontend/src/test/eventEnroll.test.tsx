import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import { EventEnrollModal } from '../components/common/EventEnrollModal';
import { adminService } from '../services/adminService';

describe('EventEnrollModal', () => {
  it('auto-fills student name, contact, email and verifies password on enroll', async () => {
    const testUser = {
      id: '15',
      fullName: 'Ravi Verma',
      email: 'ravi.verma@example.com',
      mobile: '+91 9876500112',
      college: 'JNTU',
      role: 'student' as const,
      profileCompleted: true,
      createdAt: '2026-12-03',
    };
    const enrollSpy = vi.spyOn(adminService, 'enrollStudentEvent').mockResolvedValueOnce({
      message: 'Enrolled',
      enrollment: {
        id: 1,
        event_type: 'webinar',
        event_id: 'web_1',
        event_title: 'System Design Masterclass',
        full_name: 'Ravi Verma',
        email: 'ravi.verma@example.com',
        phone: '+91 9876500112',
        enrolled_at: '2026-12-03 16:00',
        event_key: 'webinar:web_1',
      },
    });
    const onEnrolled = vi.fn();

    render(
      <AuthProvider initialUser={testUser}>
        <EventEnrollModal
          event={{
            type: 'webinar',
            id: 'web_1',
            title: 'System Design Masterclass',
            subtitle: 'Saturday • 06:00 PM IST',
          }}
          onClose={vi.fn()}
          onEnrolled={onEnrolled}
        />
      </AuthProvider>
    );

    expect((screen.getByLabelText(/Full Name/i) as HTMLInputElement).value).toBe('Ravi Verma');
    expect((screen.getByLabelText(/Contact Number/i) as HTMLInputElement).value).toBe('+91 9876500112');
    expect((screen.getByLabelText(/Email Address/i) as HTMLInputElement).value).toBe('ravi.verma@example.com');

    fireEvent.change(screen.getByLabelText(/Account Password/i), {
      target: { value: 'Secret@123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify Password & Enroll/i }));

    await waitFor(() => {
      expect(enrollSpy).toHaveBeenCalledWith({
        event_type: 'webinar',
        event_id: 'web_1',
        event_title: 'System Design Masterclass',
        full_name: 'Ravi Verma',
        phone: '+91 9876500112',
        email: 'ravi.verma@example.com',
        password: 'Secret@123',
      });
      expect(onEnrolled).toHaveBeenCalledWith('webinar:web_1', 'System Design Masterclass');
    });

    localStorage.removeItem('hamotech_auth_user');
  });
});
