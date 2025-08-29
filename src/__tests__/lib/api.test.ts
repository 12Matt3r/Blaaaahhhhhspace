import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../../lib/supabase';
import { socialApi } from '../../lib/api';

vi.mock('../../lib/supabase', () => {
  const single = vi.fn();
  const update = vi.fn().mockReturnThis();

  const from = vi.fn((tableName) => {
    if (tableName === 'profile_themes') {
      return {
        select: vi.fn().mockReturnThis(),
        update,
        eq: vi.fn().mockReturnThis(),
        single,
      };
    }
    return {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn(),
    };
  });

  return {
    supabase: {
      from,
      auth: {
        getUser: vi.fn(),
        onAuthStateChange: vi.fn(() => ({
          data: { subscription: { unsubscribe: vi.fn() } },
        })),
      },
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn(),
          getPublicUrl: vi.fn(),
        })),
      },
    },
  };
});

describe('socialApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const single = (supabase.from('').single as any);
    if (single) single.mockClear();
    const update = (supabase.from('profile_themes').update as any);
    if (update) update.mockClear();
  });

  describe('getThemeByProfileId', () => {
    it('should fetch a theme by profile ID', async () => {
      const mockTheme = { id: 'theme-1', profile_id: 'profile-1', theme_name: 'Neon City' };
      const singleMock = supabase.from('profile_themes').select().eq().single as any;
      singleMock.mockResolvedValue({ data: mockTheme, error: null });

      const theme = await socialApi.getThemeByProfileId('profile-1');

      expect(supabase.from).toHaveBeenCalledWith('profile_themes');
      expect(theme).toEqual(mockTheme);
    });
  });

  describe('updateTheme', () => {
    it('should update a theme', async () => {
      const themeData = { id: 'theme-1', theme_name: 'Zen Garden' };
      const updatedTheme = { ...themeData, updated_at: new Date().toISOString() };
      const singleMock = supabase.from('profile_themes').update({}).eq('', '').select().single as any;
      singleMock.mockResolvedValue({ data: updatedTheme, error: null });

      const theme = await socialApi.updateTheme(themeData);

      expect(supabase.from).toHaveBeenCalledWith('profile_themes');
      const updateMock = supabase.from('profile_themes').update as any;
      expect(updateMock).toHaveBeenCalledWith(expect.objectContaining({ theme_name: 'Zen Garden' }));
      expect(theme).toEqual(updatedTheme);
    });
  });
});
