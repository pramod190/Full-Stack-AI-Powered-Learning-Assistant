import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../tests/setup';
import { mockFlashcard, mockQuiz } from '../tests/handlers';
import { AuthProvider } from '../contexts/AuthContext';
import { flashcardService, quizService } from '../services';
import FlashcardsPage from '../pages/FlashcardsPage';
import FlashcardViewPage from '../pages/FlashcardViewPage';
import QuizTakePage from '../pages/QuizTakePage';
import QuizResultsPage from '../pages/QuizResultsPage';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to }) => <a href={to}>{children}</a>
  };
});

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { _id: 'user123', name: 'Test', email: 'test@example.com' } }),
  AuthProvider: ({ children }) => children
}));

// Mock the flashcard service
vi.mock('../services', () => ({
  flashcardService: {
    getAll: vi.fn(),
    getById: vi.fn(),
    delete: vi.fn(),
    toggleFavourite: vi.fn()
  },
  quizService: {
    getAll: vi.fn(),
    getById: vi.fn(),
    submit: vi.fn(),
    getResults: vi.fn()
  }
}));

const renderWithRoute = (path = '/') => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  localStorage.setItem('token', 'mock-token-123');
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/flashcards/:id" element={<FlashcardViewPage />} />
            <Route path="/quizzes/:id/take" element={<QuizTakePage />} />
            <Route path="/quizzes/:id/results" element={<QuizResultsPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

describe('FlashcardsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders flashcard sets list', async () => {
    flashcardService.getAll.mockResolvedValue({ data: { flashcards: [mockFlashcard] } });
    renderWithRoute('/flashcards');
    await waitFor(() => {
      expect(screen.getByText('ML Fundamentals')).toBeInTheDocument();
    });
  });

  it('shows card count for each set', async () => {
    flashcardService.getAll.mockResolvedValue({ data: { flashcards: [mockFlashcard] } });
    renderWithRoute('/flashcards');
    await waitFor(() => {
      expect(screen.getByText(/3 cards/i)).toBeInTheDocument();
    });
  });

  it('shows empty state when no flashcards', async () => {
    flashcardService.getAll.mockResolvedValue({ data: { flashcards: [] } });
    renderWithRoute('/flashcards');
    await waitFor(() => {
      expect(screen.getByText(/no flashcard sets yet/i)).toBeInTheDocument();
    });
  });

  it('shows document link to create first flashcard set', async () => {
    flashcardService.getAll.mockResolvedValue({ data: { flashcards: [] } });
    renderWithRoute('/flashcards');
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /go to documents/i })).toBeInTheDocument();
    });
  });
});

describe('FlashcardViewPage', () => {
  beforeEach(() => {
    flashcardService.getById.mockResolvedValue({ data: { flashcard: mockFlashcard } });
  });

  it('renders the flashcard set with first card', async () => {
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => {
      expect(screen.getByText('ML Fundamentals')).toBeInTheDocument();
      // Question appears on both flip card face AND card list row
      expect(screen.getAllByText('What is ML?').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('shows navigation buttons', async () => {
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    });
  });

  it('previous button is disabled on first card', async () => {
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    });
  });

  it('advances to next card on next click', async () => {
    const user = userEvent.setup();
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => { expect(screen.getAllByText(/card 1 of 3/i).length).toBeGreaterThanOrEqual(1); });

    await user.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(screen.getAllByText('What is DL?').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('shows favourite button', async () => {
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /favourite/i })).toBeInTheDocument();
    });
  });

  it('toggles favourite on button click', async () => {
    const user = userEvent.setup();
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => { expect(screen.getByRole('button', { name: /favourite/i })).toBeInTheDocument(); });

    await user.click(screen.getByRole('button', { name: /favourite/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /favourited/i })).toBeInTheDocument();
    });
  });

  it('shows all cards in list below', async () => {
    renderWithRoute('/flashcards/fc123');
    await waitFor(() => {
      // All 3 card questions appear in the list
      const allMLTexts = screen.getAllByText('What is ML?');
      expect(allMLTexts.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('What is DL?')).toBeInTheDocument();
      expect(screen.getByText('What is backprop?')).toBeInTheDocument();
    });
  });
});

describe('QuizTakePage', () => {
  beforeEach(() => {
    quizService.getById.mockResolvedValue({ data: { quiz: mockQuiz } });
  });

  it('renders quiz title and questions', async () => {
    renderWithRoute('/quizzes/quiz123/take');
    await waitFor(() => {
      expect(screen.getByText('ML Quiz')).toBeInTheDocument();
      expect(screen.getByText(/what does ml stand for/i)).toBeInTheDocument();
    });
  });

  it('shows all answer options', async () => {
    renderWithRoute('/quizzes/quiz123/take');
    await waitFor(() => {
      expect(screen.getByText('Machine Learning')).toBeInTheDocument();
      expect(screen.getByText('Manual Loading')).toBeInTheDocument();
    });
  });

  it('shows timer', async () => {
    renderWithRoute('/quizzes/quiz123/take');
    await waitFor(() => {
      expect(screen.getByText(/00:00/)).toBeInTheDocument();
    });
  });

  it('tracks answered count when selecting option', async () => {
    const user = userEvent.setup();
    renderWithRoute('/quizzes/quiz123/take');
    await waitFor(() => { expect(screen.getByText(/machine learning/i)).toBeInTheDocument(); });

    expect(screen.getByText(/0 of 2 answered/i)).toBeInTheDocument();
    await user.click(screen.getAllByText('Machine Learning')[0]);
    expect(screen.getByText(/1 of 2 answered/i)).toBeInTheDocument();
  });

  it('submit button triggers quiz submission', async () => {
    const user = userEvent.setup();
    renderWithRoute('/quizzes/quiz123/take');
    await waitFor(() => { expect(screen.getByText(/machine learning/i)).toBeInTheDocument(); });

    // Answer question 1
    await user.click(screen.getAllByText('Machine Learning')[0]);
    // Navigate to Q2
    await user.click(screen.getByRole('button', { name: /next/i }));
    // Answer question 2
    await user.click(screen.getByText('Gradient Descent'));
    // Submit
    await user.click(screen.getByRole('button', { name: /submit quiz/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/quizzes/quiz123/results');
    });
  });
});

describe('QuizResultsPage', () => {
  beforeEach(() => {
    quizService.getResults.mockResolvedValue({ data: {
      quiz: {
        ...mockQuiz,
        isCompleted: true,
        score: 100,
        grade: 'A',
        correctAnswers: 2,
        completedAt: new Date().toISOString(),
        timeTaken: 120,
        userAnswers: [
          { questionIndex: 0, selectedOption: 0, isCorrect: true },
          { questionIndex: 1, selectedOption: 1, isCorrect: true }
        ]
      }
    } });
  });

  it('renders score and grade', async () => {
    renderWithRoute('/quizzes/quiz123/results');
    await waitFor(() => {
      expect(screen.getByText('100%')).toBeInTheDocument();
      expect(screen.getByText(/grade a/i)).toBeInTheDocument();
    });
  });

  it('shows correct/wrong counts', async () => {
    renderWithRoute('/quizzes/quiz123/results');
    await waitFor(() => {
      expect(screen.getByText('Correct')).toBeInTheDocument();
      expect(screen.getByText('Wrong')).toBeInTheDocument();
    });
  });

  it('renders question review section', async () => {
    renderWithRoute('/quizzes/quiz123/results');
    await waitFor(() => {
      expect(screen.getByText('Question Review')).toBeInTheDocument();
      expect(screen.getByText(/what does ml stand for/i)).toBeInTheDocument();
    });
  });

  it('shows question details when clicking to expand', async () => {
    const user = userEvent.setup();
    renderWithRoute('/quizzes/quiz123/results');
    await waitFor(() => { expect(screen.getByText(/q1: what does ml stand for/i)).toBeInTheDocument(); });

    await user.click(screen.getByText(/q1: what does ml stand for/i));
    await waitFor(() => {
      expect(screen.getByText(/ml stands for machine learning/i)).toBeInTheDocument();
    });
  });
});
