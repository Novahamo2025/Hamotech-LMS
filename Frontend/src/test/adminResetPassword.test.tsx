import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdminStudentsEnrollmentsTab } from '../pages/admin/components/AdminStudentsEnrollmentsTab';
import { adminService } from '../services/adminService';

describe('Admin Student Password Reset Modal', () => {
  it('opens reset password modal, validates inputs, and verifies admin password on submit', async () => {
    const resetSpy = vi.spyOn(adminService, 'resetStudentPassword').mockResolvedValue({
      message: 'Password changed for Varma (varma@gmail.com).',
      student_id: 18,
    });
    const onToast = vi.fn();

    render(
      <AdminStudentsEnrollmentsTab
        mode="students"
        students={[
          {
            id: 18,
            name: 'Varma',
            email: 'varma@gmail.com',
            phone: '9876543210',
            college: 'Hamotech',
            course: 'Python Basics',
            batch: 'Morning',
            status: 'Active',
            is_active: true,
          },
        ]}
        enrollments={[]}
        courses={[{ id: 1, title: 'Python Basics', slug: 'python-basics', fee_amount: '15000' } as any]}
        batches={[]}
        onRefresh={async () => {}}
        onToast={onToast}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));

    expect(screen.getByText(/Reset Student Password/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/min 6 characters/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Re-enter new password/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your Admin password/i), {
      target: { value: 'Hamotech@1234' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Change Password/i }));

    await waitFor(() => {
      expect(resetSpy).toHaveBeenCalledWith(18, {
        new_password: 'StudentNew@2026',
        admin_password: 'Hamotech@1234',
      });
      expect(onToast).toHaveBeenCalledWith('Password changed for Varma (varma@gmail.com).');
    });

    resetSpy.mockRestore();
  });

  it('displays clear error message when reset-password endpoint returns 404 or 403', async () => {
    const resetSpy = vi.spyOn(adminService, 'resetStudentPassword').mockRejectedValueOnce({
      response: { status: 404, data: '<!doctype html><html>Not Found</html>' },
    });

    render(
      <AdminStudentsEnrollmentsTab
        mode="students"
        students={[
          {
            id: 18,
            name: 'Varma',
            email: 'varma@gmail.com',
            phone: '9876543210',
            college: 'Hamotech',
            course: 'Python Basics',
            batch: 'Morning',
            status: 'Active',
            is_active: true,
          },
        ]}
        enrollments={[]}
        courses={[{ id: 1, title: 'Python Basics', slug: 'python-basics', fee_amount: '15000' } as any]}
        batches={[]}
        onRefresh={async () => {}}
        onToast={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));
    fireEvent.change(screen.getByPlaceholderText(/min 6 characters/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Re-enter new password/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your Admin password/i), {
      target: { value: 'Hamotech@1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Change Password/i }));

    await waitFor(() => {
      expect(screen.getByText(/Password reset endpoint not found on the API server \(404\)/i)).toBeInTheDocument();
    });

    resetSpy.mockRestore();
  });

  it('explains non-Admin session when backend returns DRF permission denied (403)', async () => {
    const resetSpy = vi.spyOn(adminService, 'resetStudentPassword').mockRejectedValueOnce({
      response: { status: 403, data: { detail: 'You do not have permission to perform this action.' } },
    });

    render(
      <AdminStudentsEnrollmentsTab
        mode="students"
        students={[
          {
            id: 18,
            name: 'Varma',
            email: 'varma@gmail.com',
            phone: '9876543210',
            college: 'Hamotech',
            course: 'Python Basics',
            batch: 'Morning',
            status: 'Active',
            is_active: true,
          },
        ]}
        enrollments={[]}
        courses={[{ id: 1, title: 'Python Basics', slug: 'python-basics', fee_amount: '15000' } as any]}
        batches={[]}
        onRefresh={async () => {}}
        onToast={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));
    fireEvent.change(screen.getByPlaceholderText(/min 6 characters/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Re-enter new password/i), {
      target: { value: 'StudentNew@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your Admin password/i), {
      target: { value: 'Hamotech@1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Change Password/i }));

    await waitFor(() => {
      expect(screen.getByText(/Admin permission denied: your current session is signed in with a non-Admin account/i)).toBeInTheDocument();
    });

    resetSpy.mockRestore();
  });

  it('resets student password through Edit Student modal with admin password confirmation', async () => {
    const updateSpy = vi.spyOn(adminService, 'updateStudent').mockResolvedValue({
      message: 'Student updated successfully.',
      student: {
        id: 18,
        name: 'Varma',
        email: 'varma@gmail.com',
        phone: '9876543210',
        college: 'Hamotech',
        course: 'Python Basics',
        batch: 'Morning',
        status: 'Active',
        is_active: true,
      },
    });
    const onToast = vi.fn();

    render(
      <AdminStudentsEnrollmentsTab
        mode="students"
        students={[
          {
            id: 18,
            name: 'Varma',
            email: 'varma@gmail.com',
            phone: '9876543210',
            college: 'Hamotech',
            course: 'Python Basics',
            batch: 'Morning',
            status: 'Active',
            is_active: true,
          },
        ]}
        enrollments={[]}
        courses={[{ id: 1, title: 'Python Basics', slug: 'python-basics', fee_amount: '15000' } as any]}
        batches={[]}
        onRefresh={async () => {}}
        onToast={onToast}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Edit$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Leave blank to keep existing/i), {
      target: { value: 'EditedStudent@2026' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Your admin password/i), {
      target: { value: 'Hamotech@1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        18,
        expect.objectContaining({
          password: 'EditedStudent@2026',
          admin_password: 'Hamotech@1234',
        })
      );
      expect(onToast).toHaveBeenCalledWith('Student updated and password changed for Varma.');
    });

    updateSpy.mockRestore();
  });
});
