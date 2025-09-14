import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import React from 'react';

vi.mock('@/lib/supabaseClient');

// IMPORTANT: import the hook *after* the mock above
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { useProfileBuilder } from '@/hooks/useProfileBuilder';
import { useVirtualRooms } from '@/hooks/useVirtualRooms';

describe('Custom Hooks', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe('useAuth', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;

    it('initializes and fetches user and profile', async () => {
        const { result } = renderHook(() => useAuth(), { wrapper });

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
            expect(result.current.user).toBeDefined();
            expect(result.current.profile).toBeDefined();
        });
    });
  });

  describe('useProfileBuilder', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;

    it('loads user layouts on mount', async () => {
        const { result } = renderHook(() => useProfileBuilder(), { wrapper });

        await waitFor(() => {
            expect(result.current.layouts).toBeDefined();
            expect(result.current.activeLayout).toBeDefined();
        });
    });
  });

  describe('useVirtualRooms', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;

      it('fetches user rooms', async () => {
        const { result } = renderHook(() => useVirtualRooms(), { wrapper });

        await waitFor(() => {
            expect(result.current.rooms).toBeDefined();
        });
      });
  });
});
