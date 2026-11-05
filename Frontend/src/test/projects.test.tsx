import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { LiveProjectSubmission } from '../pages/projects/LiveProjectSubmission';

describe('Live Project Submission & Validation', () => {
  it('renders milestones, expected output and submission form', async () => {
    render(
      <BrowserRouter>
        <LiveProjectSubmission />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Real-time Retail Inventory & Sales Analytics CLI/i)).toBeInTheDocument();
      expect(screen.getByText(/Architectural Milestones Checklist:/i)).toBeInTheDocument();
      expect(screen.getByText(/Expected Software Output:/i)).toBeInTheDocument();
    });
  });

  it('validates invalid GitHub URL formats and prevents submission', async () => {
    const user = userEvent.setup();
    render(
      <BrowserRouter>
        <LiveProjectSubmission />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/GitHub Repository URL/i)).toBeInTheDocument();
    });

    const githubInput = screen.getByLabelText(/GitHub Repository URL/i);
    await user.clear(githubInput);
    await user.type(githubInput, 'invalid-url-not-github');

    const submitBtn = screen.getByRole('button', { name: /Submit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Invalid repository URL\. Must be in format: https:\/\/github\.com\/username\/repository/i)).toBeInTheDocument();
    });
  });
});
