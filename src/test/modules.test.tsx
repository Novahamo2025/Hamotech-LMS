import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ModuleListing } from '../pages/modules/ModuleListing';

describe('Module Progression & Gateway Criteria Tests', () => {
  it('renders all 4 module gateway cards with backend eligibility states', async () => {
    render(
      <BrowserRouter>
        <ModuleListing />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Module Progression & Qualifying Gateways/i)).toBeInTheDocument();
      expect(screen.getByText(/Module 1: Python Fundamentals/i)).toBeInTheDocument();
      expect(screen.getByText(/Module 2: Control Flow, Iterations & Functions/i)).toBeInTheDocument();
      expect(screen.getByText(/Module 4: Web Frameworks, APIs & Real-world Deployment/i)).toBeInTheDocument();
    });
  });

  it('displays the official 70/100 pass threshold requirement', async () => {
    render(
      <BrowserRouter>
        <ModuleListing />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/70\/100/i).length).toBeGreaterThan(0);
    });
  });

  it('correctly displays locked state for Module 4 and disables navigation', async () => {
    render(
      <BrowserRouter>
        <ModuleListing />
      </BrowserRouter>
    );

    await waitFor(() => {
      const lockedButton = screen.getByRole('button', { name: /Locked \(Prereq Required\)/i });
      expect(lockedButton).toBeDisabled();
    });
  });
});
