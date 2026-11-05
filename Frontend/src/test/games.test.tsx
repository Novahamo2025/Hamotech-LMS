import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PredictOutputGame } from '../components/games/PredictOutputGame';
import { ArrangeLoopGame } from '../components/games/ArrangeLoopGame';
import { FixSyntaxGame } from '../components/games/FixSyntaxGame';
import { NumberGuessingGame } from '../components/games/NumberGuessingGame';
import { DecisionChallengeGame } from '../components/games/DecisionChallengeGame';

describe('Educational Mini Coding Games Suite', () => {
  it('renders PredictOutputGame and scores correct choice', () => {
    render(<PredictOutputGame />);
    expect(screen.getByText(/What will this program print to the terminal\?/i)).toBeInTheDocument();

    const correctChoice = screen.getByText('6 (2 + 4)');
    fireEvent.click(correctChoice);

    expect(screen.getByText(/Score: 10 pts/i)).toBeInTheDocument();
    expect(screen.getByText(/Explanation:/i)).toBeInTheDocument();
  });

  it('renders ArrangeLoopGame with keyboard accessible Move Up/Down controls', () => {
    render(<ArrangeLoopGame />);
    expect(screen.getByText(/Puzzle: Arrange Python Loop Statements/i)).toBeInTheDocument();

    const upButtons = screen.getAllByLabelText(/Move line \d+ up/i);
    expect(upButtons.length).toBeGreaterThan(0);
    // First line up button should be disabled
    expect(upButtons[0]).toBeDisabled();
  });

  it('renders FixSyntaxGame and allows selecting syntax repairs', () => {
    render(<FixSyntaxGame />);
    expect(screen.getByText(/Debug Challenge:/i)).toBeInTheDocument();
    expect(screen.getByText(/SyntaxError: expected ':'/i)).toBeInTheDocument();

    const fixOption = screen.getByText('for student in students:');
    fireEvent.click(fixOption);

    expect(screen.getByText(/Score: 20 pts/i)).toBeInTheDocument();
  });

  it('renders NumberGuessingGame and accepts guesses', () => {
    render(<NumberGuessingGame />);
    expect(screen.getByText(/Binary Search Simulation: Guess Secret Number/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Enter a number/i);
    fireEvent.change(input, { target: { value: '25' } });

    const submitBtn = screen.getByRole('button', { name: /Submit Guess/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/Guess: 25/i)).toBeInTheDocument();
  });

  it('renders DecisionChallengeGame and evaluates branching', () => {
    render(<DecisionChallengeGame />);
    expect(screen.getByText(/If\/Else Branching Logic Challenge/i)).toBeInTheDocument();

    const choiceBtn = screen.getByText('MODULE_PASSED');
    fireEvent.click(choiceBtn);

    expect(screen.getByText(/Score: 25 pts/i)).toBeInTheDocument();
  });
});
