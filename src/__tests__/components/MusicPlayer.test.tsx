import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MusicPlayer from '../../components/music/MusicPlayer';
import { FullMusicPlayer } from '../../components/music/FullMusicPlayer';

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(() => Promise.resolve({ data: { session: { access_token: 'token' } } })),
    },
    functions: {
      invoke: vi.fn(() => Promise.resolve({ data: { data: { tracks: [] } } })),
    },
  },
}));

// Mock hooks
const mockUseMusicPlayer = {
  play: vi.fn(),
  pause: vi.fn(),
  nextTrack: vi.fn(),
  previousTrack: vi.fn(),
  setVolume: vi.fn(),
  seek: vi.fn(),
  setPlaylist: vi.fn(),
  playTrackByIndex: vi.fn(),
  toggleShuffle: vi.fn(),
  toggleRepeat: vi.fn(),
  isPlaying: false,
  isLoading: false,
  currentTrack: { title: 'Test Track', artist: 'Test Artist' },
  duration: 180,
  currentTime: 30,
  volume: 0.8,
  isShuffle: false,
  repeatMode: 'none',
  currentIndex: 0,
};

const mockUseGlobalMusic = {
  audioEngine: {
    setPlaylist: vi.fn(),
    playTrackByIndex: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleShuffle: vi.fn(),
    toggleRepeat: vi.fn(),
    previousTrack: vi.fn(),
    nextTrack: vi.fn(),
  },
  state: {
    currentTrack: { title: 'Test Track', artist: 'Test Artist' },
    isPlaying: false,
    volume: 0.8,
    currentTime: 30,
    duration: 180,
    isShuffle: false,
    repeatMode: 'none',
    isLoading: false,
    currentIndex: 0,
  },
  setIsMinimized: vi.fn(),
};

vi.mock('../../contexts/MusicPlayerContext', () => ({
  useMusicPlayer: () => mockUseMusicPlayer,
}));

vi.mock('../../components/music/GlobalMusicProvider', () => ({
  useGlobalMusic: () => mockUseGlobalMusic,
}));


describe('Music Player Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('MusicPlayer', () => {
    it('renders track information when a track is loaded', () => {
      render(<MusicPlayer onClose={() => {}} />);
      expect(screen.getByText('Test Track')).toBeInTheDocument();
      expect(screen.getByText('Test Artist')).toBeInTheDocument();
    });

    it('shows play button when track is paused', () => {
      mockUseMusicPlayer.isPlaying = false;
      render(<MusicPlayer onClose={() => {}} />);
      const playButton = screen.getByRole('button', { name: /play/i });
      expect(playButton).toBeInTheDocument();
    });

    it('shows pause button when track is playing', () => {
      mockUseMusicPlayer.isPlaying = true;
      render(<MusicPlayer onClose={() => {}} />);
      const pauseButton = screen.getByRole('button', { name: /pause/i });
      expect(pauseButton).toBeInTheDocument();
    });

    it('calls play when play button is clicked', () => {
      mockUseMusicPlayer.isPlaying = false;
      render(<MusicPlayer onClose={() => {}} />);
      const playButton = screen.getByRole('button', { name: /play/i });
      fireEvent.click(playButton);
      expect(mockUseMusicPlayer.play).toHaveBeenCalled();
    });

    it('calls pause when pause button is clicked', () => {
      mockUseMusicPlayer.isPlaying = true;
      render(<MusicPlayer onClose={() => {}} />);
      const pauseButton = screen.getByRole('button', { name: /pause/i });
      fireEvent.click(pauseButton);
      expect(mockUseMusicPlayer.pause).toHaveBeenCalled();
    });
  });

  describe('FullMusicPlayer', () => {
    it('renders full player interface', () => {
      render(<FullMusicPlayer onClose={() => {}} />);
      expect(screen.getByText('Music Player')).toBeInTheDocument();
      expect(screen.getByText('Test Track')).toBeInTheDocument();
    });

    it('updates volume when volume slider is changed', () => {
      render(<FullMusicPlayer onClose={() => {}} />);
      const volumeSlider = screen.getByRole('slider');
      fireEvent.change(volumeSlider, { target: { value: '50' } });
      expect(mockUseGlobalMusic.audioEngine.setVolume).toHaveBeenCalledWith(0.5);
    });

    it('shows playlist when available', () => {
      render(<FullMusicPlayer onClose={() => {}} />);
      expect(screen.getByText(/playlist/i)).toBeInTheDocument();
    });
  });
});
