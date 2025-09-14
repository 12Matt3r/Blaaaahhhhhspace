import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { TextEncoder, TextDecoder } from 'util';

// Mock global objects
Object.assign(global, { TextDecoder, TextEncoder });

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn(() => ({
  disconnect: vi.fn(),
  observe: vi.fn(),
  unobserve: vi.fn(),
})) as any;

// Mock ResizeObserver
global.ResizeObserver = vi.fn(() => ({
  disconnect: vi.fn(),
  observe: vi.fn(),
  unobserve: vi.fn(),
})) as any;

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});


// Mock Web Audio API
const mockAudioContext = {
  createGain: vi.fn(() => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    gain: { value: 1 },
  })),
  createOscillator: vi.fn(() => ({
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    frequency: { value: 440 },
  })),
  destination: {},
};

global.AudioContext = vi.fn(() => mockAudioContext) as any;
global.webkitAudioContext = vi.fn(() => mockAudioContext) as any;

import { createSupabaseMock } from '../tests/mocks/supabaseMock';

// Mock window.alert
window.alert = vi.fn();

// The useAuth hook and AuthProvider should not be mocked for integration tests
// vi.mock('@/hooks/useAuth', () => ({
//   useAuth: vi.fn(() => ({
//     user: null,
//     loading: false,
//     signIn: vi.fn(),
//     signOut: vi.fn(),
//     error: null,
//   })),
//   AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
// }));

vi.mock('@/hooks/useDiscord', () => ({
  useDiscord: vi.fn(() => ({
    // Add mock implementation for useDiscord if needed
  })),
}));

// This mock is being moved to the test file itself to deal with hoisting issues.

vi.mock('@/components/effects/ParticleBackground', () => ({
  ParticleBackground: () => <div data-testid="particle-background" />,
}));

// This mock is being moved to the test file itself to deal with hoisting issues.
