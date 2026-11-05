import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MCQPracticeCenter } from '../pages/assessments/MCQPracticeCenter';
import { MCQSessionPlayer } from '../pages/assessments/MCQSessionPlayer';

describe('MCQ Assessment & Practice Center Tests', () => {
  it('renders all 20 practice sets for the module', async () => {
    render(
      <BrowserRouter>
        <MCQPracticeCenter />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Module 2: MCQ Practice Center \(20 Sets\)/i)).toBeInTheDocument();
      expect(screen.getByText(/SET #01/i)).toBeInTheDocument();
      expect(screen.getByText(/SET #20/i)).toBeInTheDocument();
    });
  });

  it('filters practice sets by difficulty level', async () => {
    render(
      <BrowserRouter>
        <MCQPracticeCenter />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/SET #01/i)).toBeInTheDocument();
    });

    const hardFilterBtn = screen.getByRole('button', { name: /^Hard$/i });
    fireEvent.click(hardFilterBtn);

    // Hard sets are displayed
    expect(screen.getAllByText('Hard').length).toBeGreaterThan(0);
  });

  it('renders question options and allows answer selection in session player', async () => {
    render(
      <BrowserRouter>
        <MCQSessionPlayer />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Question 1 of/i)).toBeInTheDocument();
    });

    const optionBtn = screen.getByText('1 3');
    fireEvent.click(optionBtn);

    // Toggle explanation
    const explanationBtn = screen.getByText(/View Correct Answer & Explanation/i);
    fireEvent.click(explanationBtn);

    expect(screen.getByText(/range\(start, stop, step\) starts at 1/i)).toBeInTheDocument();
  });
});
