import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { BrowserRouter as Router } from 'react-router-dom';
import UserProfilePage from '../../pages/profile/UserProfilePage';
import { useAuth } from '../../contexts/AuthContext';
import { socialApi } from '../../lib/api';

// Mock the dependencies
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ username: 'testuser' }),
  };
});

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../../lib/api');

const mockProfile = {
  id: '1',
  user_id: 'user-1',
  username: 'testuser',
  display_name: 'Test User',
  bio: 'This is a test bio.',
  avatar_url: 'https://example.com/avatar.png',
};

describe('UserProfilePage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    (socialApi.getProfileByUsername as jest.Mock).mockResolvedValue(mockProfile);
  });

  it('renders the profile page with user information', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('@testuser')).toBeInTheDocument();
      expect(screen.getByText('This is a test bio.')).toBeInTheDocument();
      expect(screen.getByAltText('Test User')).toHaveAttribute('src', 'https://example.com/avatar.png');
    });
  });

  it('shows the "Edit Profile" button for the profile owner', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      expect(screen.getByText('Edit Profile')).toBeInTheDocument();
    });
  });

  it('does not show the "Edit Profile" button for other users', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'otheruser', id: '2' } });
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      expect(screen.queryByText('Edit Profile')).not.toBeInTheDocument();
    });
  });

  it('shows a link to the virtual room if it exists', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    (socialApi.getVirtualRoomByUserId as jest.Mock).mockResolvedValue({ id: 'room-123' });
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      const roomLink = screen.getByText('Enter Virtual Room');
      expect(roomLink).toBeInTheDocument();
      expect(roomLink.closest('a')).toHaveAttribute('href', '/rooms/room-123');
    });
  });

  it('does not show a link to the virtual room if it does not exist', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    (socialApi.getVirtualRoomByUserId as jest.Mock).mockResolvedValue(null);
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      expect(screen.queryByText('Enter Virtual Room')).not.toBeInTheDocument();
    });
  });

  it('opens the edit profile modal when the "Edit Profile" button is clicked', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /edit profile/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /edit profile/i })).toBeInTheDocument();
    });
  });

  it('updates the profile information when the edit form is submitted', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { username: 'testuser', id: '1' } });
    (socialApi.updateProfile as jest.Mock).mockResolvedValue({
      ...mockProfile,
      display_name: 'Updated User',
      bio: 'This is an updated bio.',
    });

    render(
      <Router>
        <UserProfilePage />
      </Router>
    );

    // Open the modal
    await waitFor(() => {
      fireEvent.click(screen.getByText('Edit Profile'));
    });

    // Edit the form
    await waitFor(() => {
      fireEvent.change(screen.getByLabelText('Display Name'), { target: { value: 'Updated User' } });
      fireEvent.change(screen.getByLabelText('Bio'), { target: { value: 'This is an updated bio.' } });
    });

    // Submit the form
    await waitFor(() => {
      fireEvent.click(screen.getByText('Save'));
    });

    // Check that the profile is updated
    await waitFor(() => {
      expect(screen.getByText('Updated User')).toBeInTheDocument();
      expect(screen.getByText('This is an updated bio.')).toBeInTheDocument();
    });
  });
});
