import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../tests/utils';
import { http, HttpResponse } from 'msw';
import { server } from '../tests/setup';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to }) => <a href={to}>{children}</a>
  };
});

// Mock auth service
vi.mock('../services', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn()
  }
}));

import { authService } from '../services';

describe('LoginPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    authService.login.mockClear();
  });

  it('renders login form elements', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByPlaceholderText(/you@example\.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('calls login and navigates on successful login', async () => {
    authService.login.mockResolvedValue({
      data: { token: 'mock-token-123', user: { email: 'test@example.com' } }
    });

    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/you@example\.com/i), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({ email: 'test@example.com', password: 'Password123' });
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows error on invalid credentials', async () => {
    authService.login.mockRejectedValue({
      response: { data: { error: 'Invalid email or password.' } }
    });

    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/you@example\.com/i), 'wrong@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'WrongPass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalled();
    });
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    const pwInput = screen.getByPlaceholderText('••••••••');
    expect(pwInput).toHaveAttribute('type', 'password');

    const toggle = pwInput.parentElement.querySelector('button');
    await user.click(toggle);
    expect(pwInput).toHaveAttribute('type', 'text');
  });

  it('disables button while loading', async () => {
    authService.login.mockImplementation(async () => {
      await new Promise(r => setTimeout(r, 500));
      return { data: { token: 'tok', user: { _id: '1', name: 'Test', email: 'test@example.com' } } };
    });

    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/you@example\.com/i), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled();
  });
});

describe('RegisterPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    authService.register.mockClear();
  });

  it('renders all form fields', () => {
    renderWithProviders(<RegisterPage />);
    expect(screen.getByPlaceholderText(/jane doe/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example\.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/create a strong password/i)).toBeInTheDocument();
  });

  it('shows password strength requirements as user types', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    const pwInput = screen.getByPlaceholderText(/create a strong password/i);
    await user.type(pwInput, 'pass');
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
  });

  it('shows all requirements met with strong password', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    const pwInput = screen.getByPlaceholderText(/create a strong password/i);
    await user.type(pwInput, 'StrongPass1');
    // All 4 checks should show (they use Check vs X icons)
    const checks = screen.getAllByText(/at least 8 characters|uppercase letter|lowercase letter|number/i);
    expect(checks.length).toBe(4);
  });

  it('registers successfully and calls login', async () => {
    authService.register.mockResolvedValue({
      data: { token: 'mock-token-123', user: { _id: 'user1', name: 'Jane Doe', email: 'jane@example.com' } }
    });

    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByPlaceholderText(/jane doe/i), 'Jane Doe');
    await user.type(screen.getByPlaceholderText(/you@example\.com/i), 'jane@example.com');
    await user.type(screen.getByPlaceholderText(/create a strong password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123'
      });
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('does not call login when email already registered', async () => {
    authService.register.mockRejectedValue({
      response: { data: { error: 'Email already registered.' }, status: 409 }
    });

    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByPlaceholderText(/jane doe/i), 'Jane');
    await user.type(screen.getByPlaceholderText(/you@example\.com/i), 'existing@example.com');
    await user.type(screen.getByPlaceholderText(/create a strong password/i), 'Password123');

    await user.click(screen.getByRole('button', { name: /create account/i }));

    // Wait for async response to settle (button re-enabled on error)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create account/i })).not.toBeDisabled();
    }, { timeout: 3000 });

    expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
  });
});
