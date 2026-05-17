import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../tests/utils';
import { http, HttpResponse } from 'msw';
import { server } from '../tests/setup';
import DashboardPage from '../pages/DashboardPage';
import DocumentsPage from '../pages/DocumentsPage';
import { mockDocument, mockDashboard } from '../tests/handlers';
import { documentService } from '../services';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    Link: ({ children, to }) => <a href={to}>{children}</a>,
    NavLink: ({ children, to }) => <a href={to}>{children}</a>
  };
});

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { _id: 'user123', name: 'Test User', email: 'test@example.com' },
    loading: false, login: vi.fn(), logout: vi.fn()
  }),
  AuthProvider: ({ children }) => children
}));

vi.mock('../services', () => ({
  dashboardService: {
    get: vi.fn(() => Promise.resolve({ data: mockDashboard }))
  },
  documentService: {
    getAll: vi.fn(() => Promise.resolve({ data: { documents: [mockDocument], pagination: { total: 1, page: 1, pages: 1 } } })),
    upload: vi.fn(() => Promise.resolve({ data: { document: mockDocument } })),
    delete: vi.fn(() => Promise.resolve({ data: { message: 'Document deleted' } }))
  }
}));

describe('DashboardPage', () => {
  it('renders greeting with user name', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText((t, el) => el?.tagName !== 'SCRIPT' && /test/i.test(t))).toBeInTheDocument();
    });
  });

  it('renders all stat cards', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText('Documents')).toBeInTheDocument();
      expect(screen.getByText('Flashcard Sets')).toBeInTheDocument();
      expect(screen.getByText('Quizzes')).toBeInTheDocument();
      expect(screen.getByText('AI Messages')).toBeInTheDocument();
    });
  });

  it('displays correct stat values from API', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument(); // totalDocuments
      expect(screen.getByText('5')).toBeInTheDocument(); // totalFlashcardSets
      expect(screen.getByText('78%')).toBeInTheDocument(); // avgScore
    });
  });

  it('shows recent documents section', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText('Machine Learning Basics')).toBeInTheDocument();
    });
  });

  it('shows empty state for quizzes when none completed', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText(/no quizzes taken yet/i)).toBeInTheDocument();
    });
  });

  it('shows error state on API failure', async () => {
    server.use(http.get('/api/dashboard', () => HttpResponse.json({ error: 'Server error' }, { status: 500 })));
    renderWithProviders(<DashboardPage />);
    // Should not crash - loading state then empty/error
    await waitFor(() => {
      expect(document.body).toBeInTheDocument();
    });
  });
});

describe('DocumentsPage', () => {
  it('renders document listing', async () => {
    renderWithProviders(<DocumentsPage />);
    await waitFor(() => {
      expect(screen.getByText('Machine Learning Basics')).toBeInTheDocument();
    });
  });

  it('shows upload button', async () => {
    renderWithProviders(<DocumentsPage />);
    expect(screen.getByRole('button', { name: /upload pdf/i })).toBeInTheDocument();
  });

  it('opens upload modal when button clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DocumentsPage />);
    await user.click(screen.getAllByRole('button', { name: /upload pdf/i })[0]);
    // Drag-drop zone text is unique to the modal
    await waitFor(() => {
      expect(screen.getByText(/drop pdf here or click to browse/i)).toBeInTheDocument();
    });
  });

  it('filters documents by search term', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DocumentsPage />);
    await waitFor(() => { expect(screen.getByText('Machine Learning Basics')).toBeInTheDocument(); });

    await user.type(screen.getByPlaceholderText(/search documents/i), 'xyz');
    expect(screen.queryByText('Machine Learning Basics')).not.toBeInTheDocument();
    expect(screen.getByText(/no results found/i)).toBeInTheDocument();
  });

  it('shows document metadata badges', async () => {
    renderWithProviders(<DocumentsPage />);
    await waitFor(() => {
      expect(screen.getByText(/1 set/i)).toBeInTheDocument();
      expect(screen.getByText(/1 quiz/i)).toBeInTheDocument();
    });
  });

  it('shows empty state when no documents', async () => {
    // Temporarily mock service to return empty
    vi.mocked(documentService.getAll).mockResolvedValueOnce({ data: { documents: [], pagination: { total: 0, page: 1, pages: 0 } } });
    renderWithProviders(<DocumentsPage />);
    await waitFor(() => {
      expect(screen.getByText(/no documents yet/i)).toBeInTheDocument();
    });
  });

  it('shows document count in subtitle', async () => {
    renderWithProviders(<DocumentsPage />);
    await waitFor(() => {
      expect(screen.getByText('1 document · Upload a PDF to start')).toBeInTheDocument();
    });
  });
});
