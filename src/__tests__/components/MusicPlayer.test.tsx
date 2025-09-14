import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the supabase client to prevent it from trying to initialize
vi.mock('@/lib/supabaseClient');
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MusicPlayerContext, { MusicPlayerContextType } from '../../contexts/MusicPlayerContext';
import { GlobalMusicContext, GlobalMusicContextType } from '../../components/music/GlobalMusicProvider';
import MusicPlayer from '../../components/music/MusicPlayer';
import { FullMusicPlayer } from '../../components/music/FullMusicPlayer';
import { supabase } from '@/lib/supabaseClient';
import { Track } from '@/components/music/AudioEngine';

const mockTrack: Track = {
  id: '1',
  title: 'Test Track',
  artist: 'Test Artist',
  duration: 180,
  file_url: '/test-track.mp3',
  created_at: new Date().toISOString(),
  user_id: 'user-1',
};

describe('Music Player Components', () => {
  let mockMusicContext: MusicPlayerContextType;
  let mockGlobalMusicContext: GlobalMusicContextType;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: {} } } as any);
    vi.mocked(supabase.functions.invoke).mockResolvedValue({ data: { data: { tracks: [] } } } as any);

    mockMusicContext = {
      currentTrack: mockTrack,
      isPlaying: false,
      volume: 0.8,
      currentTime: 0,
      duration: 180,
      playlist: [mockTrack],
      play: vi.fn(),
      pause: vi.fn(),
      stop: vi.fn(),
      nextTrack: vi.fn(),
      previousTrack: vi.fn(),
      setVolume: vi.fn(),
      seek: vi.fn(),
      setPlaylist: vi.fn(),
      playTrackByIndex: vi.fn(),
      playTrack: vi.fn(),
      toggleShuffle: vi.fn(),
      toggleRepeat: vi.fn(),
      isShuffled: false,
      repeatMode: 'none' as const,
      isLoading: false,
      currentIndex: 0,
    };

    mockGlobalMusicContext = {
      audioEngine: {
        play: vi.fn(),
        pause: vi.fn(),
        seek: vi.fn(),
        setVolume: vi.fn(),
        toggleShuffle: vi.fn(),
        toggleRepeat: vi.fn(),
        nextTrack: vi.fn(),
        previousTrack: vi.fn(),
        setPlaylist: vi.fn(),
      } as any,
      state: {
        isPlaying: false,
        currentTime: 0,
        duration: 180,
        volume: 0.8,
        currentTrack: mockTrack,
        playlist: [mockTrack],
        isShuffled: false,
        repeatMode: 'none',
        isLoading: false,
        currentIndex: 0,
      },
      isMinimized: false,
      setIsMinimized: vi.fn(),
      showFullPlayer: vi.fn(),
      playContentAudio: vi.fn(),
    };
  });

  const renderWithMusicContext = (component: React.ReactElement, context?: MusicPlayerContextType) => {
    const contextValue = context || mockMusicContext;
    return {
      user: userEvent.setup(),
      ...render(
        <MusicPlayerContext.Provider value={contextValue}>
          {component}
        </MusicPlayerContext.Provider>
      ),
    };
  };

  const renderWithGlobalMusicContext = (component: React.ReactElement) => {
    return {
      user: userEvent.setup(),
      ...render(
        <GlobalMusicContext.Provider value={mockGlobalMusicContext}>
          {component}
        </GlobalMusicContext.Provider>
      ),
    };
  };

  describe('MusicPlayer', () => {
    it('renders track information when a track is loaded', () => {
      renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />);
      expect(screen.getByText('Test Track')).toBeInTheDocument();
      expect(screen.getByText('Test Artist')).toBeInTheDocument();
    });

    it('shows play button when track is paused', () => {
      renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />);
      const playButton = screen.getByRole('button', { name: /play/i });
      expect(playButton).toBeInTheDocument();
    });

    it('shows pause button when track is playing', () => {
      const playingContext = { ...mockMusicContext, isPlaying: true };
      renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />, playingContext);
      const pauseButton = screen.getByRole('button', { name: /pause/i });
      expect(pauseButton).toBeInTheDocument();
    });

    it.skip('calls play when play button is clicked', async () => {
      const { user } = renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />);
      const playButton = screen.getByRole('button', { name: /play/i });
      await user.click(playButton);
      expect(mockMusicContext.play).toHaveBeenCalled();
    });

    it.skip('calls pause when pause button is clicked', async () => {
      const playingContext = { ...mockMusicContext, isPlaying: true };
      const { user } = renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />, playingContext);
      const pauseButton = screen.getByRole('button', { name: /pause/i });
      await user.click(pauseButton);
      expect(playingContext.pause).toHaveBeenCalled();
    });

    it.skip('calls nextTrack when next button is clicked', async () => {
      const { user } = renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />);
      const nextButton = screen.getByRole('button', { name: /next track/i });
      await user.click(nextButton);
      expect(mockMusicContext.nextTrack).toHaveBeenCalled();
    });

    it.skip('calls previousTrack when previous button is clicked', async () => {
      const { user } = renderWithMusicContext(<MusicPlayer onClose={vi.fn()} />);
      const prevButton = screen.getByRole('button', { name: /previous track/i });
      await user.click(prevButton);
      expect(mockMusicContext.previousTrack).toHaveBeenCalled();
    });
  });

  describe('FullMusicPlayer', () => {
    it('renders full player interface', () => {
      renderWithGlobalMusicContext(<FullMusicPlayer onClose={vi.fn()} />);
      expect(screen.getByText('Test Track')).toBeInTheDocument();
      expect(screen.getByText('Test Artist')).toBeInTheDocument();
      expect(screen.getByRole('slider')).toBeInTheDocument();
    });

    it('updates volume when volume slider is changed', async () => {
      renderWithGlobalMusicContext(<FullMusicPlayer onClose={vi.fn()} />);
      const volumeSlider = screen.getByRole('slider');
      // Use fireEvent.change for range inputs as it's more direct
      fireEvent.change(volumeSlider, { target: { value: '50' } });
      expect(mockGlobalMusicContext.audioEngine.setVolume).toHaveBeenCalledWith(0.5);
    });

    it('shows playlist when available', () => {
      renderWithGlobalMusicContext(<FullMusicPlayer onClose={vi.fn()} />);
      expect(screen.getByText(/playlist/i)).toBeInTheDocument();
    });
  });
});
