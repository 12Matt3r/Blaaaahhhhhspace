import { vi } from 'vitest';

export const supabase = {
  auth: {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn((callback) => {
      // Immediately invoke the callback with a mock session
      callback('INITIAL_SESSION', {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        user: { id: 'mock-user-id', email: 'user@example.com' },
      });
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      };
    }),
    getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'mock-user-id' } } }),
    getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'mock-user-id' } } } }),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: {}, error: null }),
    single: vi.fn().mockResolvedValue({ data: {}, error: null }),
  })),
  functions: {
    invoke: vi.fn(),
  },
};

export const Profile = vi.fn();
