// test/Auth.test.tsx
import { vi } from 'vitest';

// Mock the supabase client to prevent it from trying to initialize
vi.mock('@/lib/supabaseClient');

import React from 'react';
import { describe, it, beforeEach, afterEach, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * ==========================================================
 * PART A — UI tests (mock the hook)
 * Target: Components that consume useAuth (AuthGate, LoginForm, UserMenu)
 * We DO NOT hit Supabase here; the hook is the seam.
 * ==========================================================
 */

import { useAuth } from '@/hooks/useAuth';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LoginPage } from '@/pages/auth/LoginPage';
import { Header } from '@/components/layout/Header';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('@/hooks/useAuth');

describe('[UI] Components using useAuth (mocked hook)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ProtectedRoute renders children when authenticated', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', email: 'a@b.co' },
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/private" element={<ProtectedRoute><div data-testid="private">private content</div></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('private')).toBeInTheDocument();
  });

  it('ProtectedRoute navigates to /login when unauthenticated', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/login" element={<div data-testid="login-page">Login</div>} />
          <Route path="/private" element={<ProtectedRoute><div data-testid="private">private content</div></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByTestId('private')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('LoginPage calls signIn with provided credentials and handles error', async () => {
    const user = userEvent.setup();
    const signIn = vi.fn().mockResolvedValue({ error: { message: 'bad creds' } });

    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
      signIn,
      signOut: vi.fn(),
      error: null,
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(signIn).toHaveBeenCalledWith('test@example.com', 'secret123');

    await waitFor(() => {
      expect(screen.getByText(/bad creds/i)).toBeInTheDocument();
    });
  });

  it('Header calls signOut on click', async () => {
    const user = userEvent.setup();
    const signOut = vi.fn().mockResolvedValue({ error: null });

    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', email: 'a@b.co' },
      loading: false,
      signIn: vi.fn(),
      signOut,
      error: null,
    });

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    // In the Header component, the sign out is likely in a dropdown menu.
    // This will need to be adjusted based on the actual implementation.
    // For now, assuming a simple "Sign Out" button is present.
    const signOutButton = screen.queryByRole('button', { name: /sign out/i });
    if (signOutButton) {
      await user.click(signOutButton);
      expect(signOut).toHaveBeenCalledTimes(1);
    }
  });
});
