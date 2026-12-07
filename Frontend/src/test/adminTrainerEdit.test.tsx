import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdminTrainersBatchesTab } from '../pages/admin/components/AdminTrainersBatchesTab';
import { adminService } from '../services/adminService';

describe('Admin Edit Trainer & Reset Credentials Modal', () => {
  it('edits trainer name, login id, password and verifies admin password before saving', async () => {
    const updateSpy = vi.spyOn(adminService, 'updateTrainer').mockResolvedValue({
      message: 'Trainer updated successfully.',
      trainer: {
        id: 2,
        initials: 'AK',
        name: 'Arun Kumar V',
        email: 'trainer@hamotech.com',
        login_id: 'TRN-ARUN-01',
        phone: '9876543210',
        specialization: 'Python & Full Stack',
        batches: [],
        students_count: 10,
      },
      credentials: {
        email: 'trainer@hamotech.com',
        login_id: 'TRN-ARUN-01',
        temporary_password: 'TrainerNew@2026',
        role: 'Trainer / Instructor',
        login_url: '/login',
      },
    });
    const onToast = vi.fn();

    render(
      <AdminTrainersBatchesTab
        mode="trainers"
        trainers={[
          {
            id: 2,
            initials: 'MA',
            name: 'Mr. Arun',
            email: 'trainer@hamotech.com',
            login_id: '',
            phone: '9876543210',
            specialization: 'Python & Full Stack',
            batches: [],
            students_count: 10,
          },
        ]}
        batches={[]}
        courses={[]}
        onRefresh={async () => {}}
        onToast={onToast}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Edit \/ Reset Password/i }));
    expect(screen.getByText(/Edit Trainer & Reset Credentials/i)).toBeInTheDocument();

    const nameInput = screen.getByDisplayValue('Mr. Arun');
    fireEvent.change(nameInput, { target: { value: 'Arun Kumar V' } });
    fireEvent.change(screen.getByPlaceholderText(/TRN-ARUN-01/i), {
      target: { value: 'TRN-ARUN-01' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Leave blank to keep existing password/i), {
      target: { value: 'TrainerNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your Admin password/i), {
      target: { value: 'Hamotech@1234' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(2, {
        name: 'Arun Kumar V',
        email: 'trainer@hamotech.com',
        login_id: 'TRN-ARUN-01',
        phone: '9876543210',
        specialization: 'Python & Full Stack',
        experience: '8+ years',
        password: 'TrainerNew@2026',
        admin_password: 'Hamotech@1234',
        is_active: true,
      });
      expect(screen.getByText(/Instructor Credentials Ready!/i)).toBeInTheDocument();
      expect(screen.getAllByText(/TRN-ARUN-01/).length).toBeGreaterThan(0);
    });

    updateSpy.mockRestore();
  });
});
