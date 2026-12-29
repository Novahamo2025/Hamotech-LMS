import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import {
  isWithinLogoutWindowIST,
  LOGOUT_WINDOW_DENIED_MESSAGE,
  runSafeLogout,
} from '../utils/logoutWindow';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );
};

describe('Authentication UI & Validation Tests', () => {
  it('renders unified login screen without exposing Admin or Trainer demo selectors', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByText(/Sign In to Your Learning Portal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Sign In$/i })).toBeInTheDocument();

    // Admin, Trainer & Student test/auto-fill selectors must remain absent
    expect(screen.queryByText(/Quick Demo Account Selector/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/LMS Admin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Content Admin/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Trainer/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Test Student Credentials/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Auto-Fill Student Login/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Auto-Fill Faculty Login/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Auto-Fill Admin Login/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Faculty Instructor Login/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Administrator Login/i)).not.toBeInTheDocument();
  });

  it('toggles password visibility with interactive eye button', async () => {
    renderWithProviders(<LoginPage />);
    const passwordInput = screen.getByLabelText(/^Password/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleBtn = screen.getByLabelText(/Show password/i);
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe('text');

    const hideBtn = screen.getByLabelText(/Hide password/i);
    fireEvent.click(hideBtn);
    expect(passwordInput.type).toBe('password');
  });

  it('validates registration form mandatory fields and password mismatch', async () => {
    renderWithProviders(<RegisterPage />);

    const submitBtn = screen.getByRole('button', { name: /Complete Registration/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Full name must be at least 3 characters/i)).toBeInTheDocument();
    });
  });

  it('validates password mismatch on registration', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/Full Legal Name/i), 'Test Student');
    await user.type(screen.getByLabelText(/Email Address/i), 'test.student@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '+91 9988776655');
    await user.type(screen.getByLabelText(/College \/ Institute/i), 'HAMOTECH University');
    await user.type(screen.getByLabelText(/Password \(min\. 8 characters\)/i), 'Password@123');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'DifferentPassword@456');
    await user.click(screen.getByRole('checkbox'));

    const submitBtn = screen.getByRole('button', { name: /Complete Registration/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
    });
  });

  it('renders gender options and education qualification dropdown on registration', () => {
    renderWithProviders(<RegisterPage />);
    expect(screen.getByRole('radio', { name: /^Male$/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^Female$/i })).toBeInTheDocument();
    const eduSelect = screen.getByLabelText(/Education Qualification/i) as HTMLSelectElement;
    expect(eduSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Schooling/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /B\.Tech \/ B\.E\./i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /M\.Tech \/ M\.E\./i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Others/i })).toBeInTheDocument();
  });

  it('enforces 4:00 PM to 10:00 PM IST window for manual logout', async () => {
    expect(isWithinLogoutWindowIST(new Date('2026-12-29T15:59:00+05:30'))).toBe(false);
    expect(isWithinLogoutWindowIST(new Date('2026-12-29T16:00:00+05:30'))).toBe(true);
    expect(isWithinLogoutWindowIST(new Date('2026-12-29T21:45:00+05:30'))).toBe(true);
    expect(isWithinLogoutWindowIST(new Date('2026-12-29T22:00:00+05:30'))).toBe(true);
    expect(isWithinLogoutWindowIST(new Date('2026-12-29T22:01:00+05:30'))).toBe(false);

    const onSuccess = vi.fn();
    const onBlocked = vi.fn();
    await runSafeLogout(
      async () => {
        throw new Error(LOGOUT_WINDOW_DENIED_MESSAGE);
      },
      onSuccess,
      onBlocked
    );
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onBlocked).toHaveBeenCalledWith(LOGOUT_WINDOW_DENIED_MESSAGE);
  });
});
