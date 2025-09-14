import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { GlobalMusicContext, GlobalMusicContextType } from '@/components/music/GlobalMusicProvider';
import { supabase } from '@/lib/supabaseClient';
import App from '@/App';
import { HomePage } from '@/pages/HomePage';
import { createSupabaseMock } from '../../tests/mocks/supabaseMock';

// Mock supabase at the top level of the test file to ensure it's hoisted.
vi.mock('@/lib/supabaseClient', () => ({
  supabase: createSupabaseMock(),
}));
vi.mock('@/components/music/AudioEngine');

const mockAudioEngine = {
  play: vi.fn(),
  pause: vi.fn(),
  seek: vi.fn(),
  setVolume: vi.fn(),
  addToPlaylist: vi.fn(),
  removeFromPlaylist: vi.fn(),
  clearPlaylist: vi.fn(),
  shuffle: vi.fn(),
  setRepeat: vi.fn(),
  playTrackByIndex: vi.fn(),
  nextTrack: vi.fn(),
  previousTrack: vi.fn(),
  toggleShuffle: vi.fn(),
  toggleRepeat: vi.fn(),
  loadTrack: vi.fn(),
};

const mockGlobalMusicContext: GlobalMusicContextType = {
  audioEngine: mockAudioEngine as any,
  state: {
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    currentTrack: null,
    playlist: [],
    isShuffled: false,
    repeatMode: 'none',
    isLoading: false,
    currentIndex: -1,
  },
  isMinimized: true,
  setIsMinimized: vi.fn(),
  showFullPlayer: vi.fn(),
  playContentAudio: vi.fn(),
};

// Helper to render components with necessary providers
const renderWithProviders = (ui: React.ReactElement, { route = '/' } = {}) => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <ThemeProvider>
          <GlobalMusicContext.Provider value={mockGlobalMusicContext}>
            {ui}
          </GlobalMusicContext.Provider>
        </ThemeProvider>
      </AuthProvider>
    </MemoryRouter>
  );
};

// Mock session data for authenticated tests
const mockUser = { id: 'test-user-id', email: 'test@test.com', app_metadata: {} };
const mockSession = { access_token: 'test-token', refresh_token: 'test-refresh', user: mockUser };

describe.skip('Integration Tests', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('App Navigation and Layout', () => {
    it('renders unauthenticated layout with sign-in links', async () => {
      vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null });
      renderWithProviders(<App />);
      await waitFor(() => {
        expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /profile/i })).not.toBeInTheDocument();
      });
    });

    it('renders authenticated layout and fetches profile', async () => {
      vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: mockSession }, error: null });
      const fromMock = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { username: 'testuser' }, error: null }),
      });
      vi.mocked(supabase.from).mockImplementation(fromMock);

      renderWithProviders(<App />);
      
      await waitFor(() => {
        expect(screen.getByRole('link', { name: /profile/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
        expect(supabase.from).toHaveBeenCalledWith('profiles');
        expect(screen.getByText('testuser')).toBeInTheDocument();
      });
    });

    it('navigates between pages when authenticated', async () => {
      vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: mockSession }, error: null });
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { username: 'testuser' }, error: null }),
      } as any);

      renderWithProviders(<App />, { route: '/' });
      const profileLink = await screen.findByRole('link', { name: /profile/i });

      fireEvent.click(profileLink);
      
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /profile builder/i })).toBeInTheDocument();
      });
    });
  });

  describe('Authentication Flow', () => {
    it('logs out the user and redirects to home', async () => {
      vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: mockSession }, error: null });
       vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { username: 'testuser' }, error: null }),
      } as any);
      
      const onAuthStateChangeCallback = vi.fn();
      vi.mocked(supabase.auth.onAuthStateChange).mockImplementation(onAuthStateChangeCallback);

      renderWithProviders(<App />);
      const logoutButton = await screen.findByRole('button', { name: /logout/i });

      vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null });
      
      fireEvent.click(logoutButton);
      
      await waitFor(() => {
        expect(supabase.auth.signOut).toHaveBeenCalled();
        const callback = onAuthStateChangeCallback.mock.calls[0][0];
        callback('SIGNED_OUT', null);
      });

      await waitFor(() => {
         expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
      });
    });
  });

  describe('HomePage Rendering', () => {
    it('displays featured content sections', async () => {
      renderWithProviders(<HomePage />);
      
      await waitFor(() => {
        expect(screen.getByText(/trending now/i)).toBeInTheDocument();
        expect(screen.getByText(/ready to create/i)).toBeInTheDocument();
      });
    });
  });
});
