import { render } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 0 },
      mutations: { retry: false }
    },
    logger: { log: () => {}, warn: () => {}, error: () => {} }
  });

export const renderWithProviders = (ui, { route = '/', initialEntries, mockAuth = true, ...options } = {}) => {
  const queryClient = createTestQueryClient();

  if (mockAuth) {
    localStorage.setItem('token', 'mock-token-123');
  }

  const Wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {initialEntries ? (
          <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
        ) : (
          <BrowserRouter>{children}</BrowserRouter>
        )}
      </AuthProvider>
    </QueryClientProvider>
  );

  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    queryClient
  };
};

export const renderWithAuth = (ui, { mockUser = null, ...options } = {}) => {
  const queryClient = createTestQueryClient();

  if (mockUser) {
    localStorage.setItem('token', 'mock-token-123');
  }

  const Wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>{children}</AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );

  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    queryClient
  };
};

export { screen, waitFor, fireEvent, act } from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';
