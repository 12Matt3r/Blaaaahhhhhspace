import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import { AuthProvider } from '../../contexts/AuthContext';
import { VirtualRoom } from '../../components/room/VirtualRoom';
import { RoomAssets } from '../../components/room/RoomAssets';
import { Computer3DAsset } from '../../components/room/Computer3DAsset';
import React from 'react';

// Mock dependencies
vi.mock('@react-three/drei', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    useGLTF: vi.fn().mockReturnValue({ scene: { cloneNode: () => ({}) } }),
    useTexture: vi.fn().mockReturnValue(null),
    PointerLockControls: vi.fn(() => null),
    Sky: vi.fn(() => null),
  };
});

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn((callback) => {
        const mockSession = {
          user: { id: '123', email: 'test@example.com' },
          access_token: 'mock-token',
        };
        callback('SIGNED_IN', mockSession);
        return {
          data: {
            subscription: {
              unsubscribe: vi.fn(),
            },
          },
        };
      }),
      getSession: vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: '123', email: 'test@example.com' },
            access_token: 'mock-token',
          },
        },
      }),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: [{}], error: null }),
    })),
    functions: {
        invoke: vi.fn().mockResolvedValue({
            data: {
                data: {
                    profile: { username: 'test', display_name: 'Test User' },
                    content: [],
                    rooms: [],
                    preferences: {},
                }
            },
            error: null
        })
    }
  },
}));

const mockRoom = {
  id: '1',
  name: 'Test Room',
  description: 'A test virtual room',
  user_id: 'user-1',
  theme: 'cyberpunk',
  is_public: true,
  assets: [
    {
      id: 'asset-1',
      asset_id: 'computer-asset',
      position_x: 0,
      position_y: 0,
      position_z: 0,
      rotation_x: 0,
      rotation_y: 0,
      rotation_z: 0,
      scale_x: 1,
      scale_y: 1,
      scale_z: 1,
      is_interactive: true,
      interaction_type: 'computer_interface',
      asset_library: {
        name: 'Computer',
        category: 'computer_workstation',
      },
    },
  ],
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <AuthProvider>
      <Canvas>{component}</Canvas>
    </AuthProvider>
  );
};

describe('Virtual Room Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('VirtualRoom', () => {
    it('renders virtual room with canvas and room information', () => {
      renderWithProviders(<VirtualRoom room={mockRoom} />);
      expect(screen.getByTestId('virtual-room')).toBeInTheDocument();
      expect(screen.getByText('Test Room')).toBeInTheDocument();
      expect(screen.getByText('A test virtual room')).toBeInTheDocument();
    });

    it('shows room controls', () => {
      renderWithProviders(<VirtualRoom room={mockRoom} />);
      expect(screen.getByRole('button', { name: /fullscreen/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();
    });
  });

  describe('RoomAssets', () => {
    it('renders room assets and handles interaction', async () => {
        const onInteraction = vi.fn();
        renderWithProviders(<RoomAssets assets={mockRoom.assets} onInteraction={onInteraction} />);

        // This is tricky to test without a real 3D environment and user input.
        // We'll check that the assets are rendered, and then we can trigger the modal.
        expect(screen.getByTestId('computer-3d-asset')).toBeInTheDocument();

        // Simulate opening the computer interface modal
        fireEvent.click(screen.getByTestId('computer-3d-asset'));

        await waitFor(() => {
            expect(screen.getByText('YourSpace Creative Workstation')).toBeInTheDocument();
        });

        // close the modal
        fireEvent.click(screen.getByTitle('Close Computer Interface'));

        await waitFor(() => {
            expect(screen.queryByText('YourSpace Creative Workstation')).not.toBeInTheDocument();
        });
    });
  });

  describe('Computer3DAsset', () => {
    it('renders computer model and handles click', () => {
      const onClick = vi.fn();
      render(
          <Canvas>
              <Computer3DAsset
                position={[0,0,0]}
                rotation={[0,0,0]}
                scale={[1,1,1]}
                onClick={onClick}
                onHover={()=>{}}
                hovered={false}
                clicked={false}
                creatorName="Test Creator"
              />
          </Canvas>
      );
      
      expect(screen.getByTestId('computer-3d-asset')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('computer-3d-asset'));
      expect(onClick).toHaveBeenCalled();
    });
  });
});
