import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );
};

describe('Authentication UI & Validation Tests', () => {
  it('renders login screen with role demo selector tabs', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByText(/Sign In to Your Learning Portal/i)).toBeInTheDocument();
    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getByText('Trainer')).toBeInTheDocument();
    expect(screen.getByText('Content Admin')).toBeInTheDocument();
    expect(screen.getByText('LMS Admin')).toBeInTheDocument();
  });

  it('switches demo account credentials when clicking role tabs', async () => {
    renderWithProviders(<LoginPage />);
    const trainerTab = screen.getByRole('button', { name: /Trainer/i });
    fireEvent.click(trainerTab);

    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    expect(emailInput.value).toBe('suresh.varma@hamotech.com');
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
});
