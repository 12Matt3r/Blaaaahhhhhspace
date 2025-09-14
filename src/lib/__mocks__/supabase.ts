import { vi } from 'vitest';

const mockUser = {
  id: '123',
  email: 'test@example.com',
  user_metadata: {
    display_name: 'Test User',
  },
};

const mockSession = {
  user: mockUser,
  access_token: 'mock-token',
};

const from = vi.fn(() => ({
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  upsert: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  single: vi.fn(),
}));

export const supabase = {
  auth: {
    onAuthStateChange: vi.fn((callback) => {
      callback('SIGNED_IN', mockSession);
      return {
        data: {
          subscription: {
            unsubscribe: vi.fn(),
          },
        },
      };
    }),
    getSession: vi.fn(),
    getUser: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    signUp: vi.fn(),
  },
  from,
  functions: {
    invoke: vi.fn(),
  },
};
