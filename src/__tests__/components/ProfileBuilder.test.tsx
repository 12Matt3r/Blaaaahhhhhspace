import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/lib/supabaseClient');
vi.mock('@/hooks/useProfileBuilder', () => ({
  useProfileBuilder: vi.fn(() => ({
    layouts: {
      desktop: { widgets: [
        { id: 'widget-1', type: 'about-section', position: { x: 0, y: 0 }, size: { width: 12, height: 4 }, data: { content: 'Test about content' }, isVisible: true, zIndex: 1 },
        { id: 'widget-2', type: 'audio-player', position: { x: 0, y: 4 }, size: { width: 6, height: 8 }, data: { tracks: [{ id: '1', title: 'Test Song', artist: 'Test Artist', plays: 100, likes: 10 }] }, isVisible: true, zIndex: 2 },
      ] },
      mobile: { widgets: [] },
    },
    activeLayout: { widgets: [
      { id: 'widget-1', type: 'about-section', position: { x: 0, y: 0 }, size: { width: 12, height: 4 }, data: { content: 'Test about content' }, isVisible: true, zIndex: 1 },
      { id: 'widget-2', type: 'audio-player', position: { x: 0, y: 4 }, size: { width: 6, height: 8 }, data: { tracks: [{ id: '1', title: 'Test Song', artist: 'Test Artist', plays: 100, likes: 10 }] }, isVisible: true, zIndex: 2 },
    ] },
    widgets: [
      { id: 'widget-1', type: 'about-section', position: { x: 0, y: 0 }, size: { width: 12, height: 4 }, data: { content: 'Test about content' }, isVisible: true, zIndex: 1 },
      { id: 'widget-2', type: 'audio-player', position: { x: 0, y: 4 }, size: { width: 6, height: 8 }, data: { tracks: [{ id: '1', title: 'Test Song', artist: 'Test Artist', plays: 100, likes: 10 }] }, isVisible: true, zIndex: 2 },
    ],
    setWidgets: vi.fn(),
    saveLayout: vi.fn(),
    loading: false,
    error: null,
  })),
}));

import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ProfileBuilder } from '../../components/profile/ProfileBuilder';
import { WidgetLibrary } from '../../components/profile/WidgetLibrary';
import { WidgetRenderer } from '../../components/profile/WidgetRenderer';

vi.mock('@/components/profile/widgets/PortfolioGalleryWidget', () => ({ PortfolioGalleryWidget: () => <div data-testid="portfolio-gallery-widget" /> }));
vi.mock('@/components/profile/widgets/AboutSectionWidget', () => ({ AboutSectionWidget: ({widget}: any) => <div data-testid="about-section-widget">{widget.data.content}</div> }));
vi.mock('@/components/profile/widgets/SocialLinksWidget', () => ({ SocialLinksWidget: () => <div data-testid="social-links-widget" /> }));
vi.mock('@/components/profile/widgets/ShopWidget', () => ({ ShopWidget: () => <div data-testid="shop-widget" /> }));
vi.mock('@/components/profile/widgets/CollaborationBoardWidget', () => ({ CollaborationBoardWidget: () => <div data-testid="collaboration-board-widget" /> }));
vi.mock('@/components/profile/widgets/LearningProgressWidget', () => ({ LearningProgressWidget: () => <div data-testid="learning-progress-widget" /> }));
vi.mock('@/components/profile/widgets/AudioPlayerWidget', () => ({ AudioPlayerWidget: ({widget}: any) => <div data-testid="audio-player-widget">{widget.data.tracks[0].title} {widget.data.tracks[0].artist}</div> }));
vi.mock('@/components/profile/widgets/VideoShowcaseWidget', () => ({ VideoShowcaseWidget: () => <div data-testid="video-showcase-widget" /> }));
vi.mock('@/components/profile/widgets/BlogUpdatesWidget', () => ({ BlogUpdatesWidget: () => <div data-testid="blog-updates-widget" /> }));
vi.mock('@/components/profile/widgets/ContactWidget', () => ({ ContactWidget: () => <div data-testid="contact-widget" /> }));
vi.mock('@/components/profile/widgets/StatisticsWidget', () => ({ StatisticsWidget: () => <div data-testid="statistics-widget" /> }));
vi.mock('@/components/profile/widgets/FeaturedContentWidget', () => ({ FeaturedContentWidget: () => <div data-testid="featured-content-widget" /> }));

const mockProfile = {
  id: '1',
  user_id: 'user-1',
  layout_id: 'modern',
  widgets: [
    {
      id: 'widget-1',
      type: 'about',
      position: { x: 0, y: 0, width: 12, height: 4 },
      data: { content: 'Test about content' },
      visible: true,
    },
    {
      id: 'widget-2',
      type: 'music',
      position: { x: 0, y: 4, width: 6, height: 8 },
      data: { tracks: [] },
      visible: true,
    },
  ],
  theme: 'dark',
  background: '/test-bg.jpg',
};

import { MemoryRouter } from 'react-router-dom';

const renderWithDnd = (component: React.ReactElement) => {
  return render(
    <DndProvider backend={HTML5Backend}>
      <MemoryRouter>
        {component}
      </MemoryRouter>
    </DndProvider>
  );
};

describe('Profile Builder Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ProfileBuilder', () => {
    it('renders profile builder interface', () => {
      renderWithDnd(<ProfileBuilder />);
      
      expect(screen.getByText(/profile builder/i)).toBeInTheDocument();
      expect(screen.getByText(/widget library/i)).toBeInTheDocument();
      expect(screen.getByText(/canvas/i)).toBeInTheDocument();
    });

    it('allows adding widgets from library', async () => {
      renderWithDnd(<ProfileBuilder />);
      
      // Find and click on a widget in the library
      const aboutWidget = screen.getByText(/about me/i);
      fireEvent.click(aboutWidget);
      
      // Verify widget was added to canvas
      await waitFor(() => {
        expect(screen.getByTestId('about-section-widget')).toBeInTheDocument();
      });
    });

    it('shows widget settings panel when widget is selected', async () => {
      renderWithDnd(<ProfileBuilder />);
      
      // Add a widget first
      const aboutWidget = screen.getByText(/about me/i);
      fireEvent.click(aboutWidget);
      
      // Click on the added widget
      await waitFor(() => {
        const addedWidget = screen.getByTestId('about-section-widget');
        fireEvent.click(addedWidget);
      });
      
      // Verify settings panel appears
      await waitFor(() => {
        expect(screen.getByText(/widget settings/i)).toBeInTheDocument();
      });
    });

    it('allows previewing the profile', async () => {
      renderWithDnd(<ProfileBuilder />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      fireEvent.click(previewButton);
      
      await waitFor(() => {
        expect(screen.getAllByText(/profile preview/i)[0]).toBeInTheDocument();
      });
    });

    it('saves profile changes', async () => {
      const mockSave = vi.fn();
      const { useProfileBuilder } = await import('@/hooks/useProfileBuilder');
      (useProfileBuilder as vi.Mock).mockReturnValue({
        layouts: {
          desktop: { widgets: [] },
          mobile: { widgets: [] },
        },
        activeLayout: { widgets: [] },
        widgets: [],
        setWidgets: vi.fn(),
        saveLayout: mockSave,
        loading: false,
        error: null,
      });

      renderWithDnd(<ProfileBuilder />);
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(saveButton);
      
      await waitFor(() => {
        expect(mockSave).toHaveBeenCalled();
      });
    });
  });

  describe('WidgetLibrary', () => {
    it('renders available widget types', () => {
      renderWithDnd(<WidgetLibrary />);
      
      expect(screen.getByText(/about me/i)).toBeInTheDocument();
      expect(screen.getByText(/audio player/i)).toBeInTheDocument();
      expect(screen.getByText(/social links/i)).toBeInTheDocument();
      expect(screen.getByText(/portfolio gallery/i)).toBeInTheDocument();
    });

    it('shows widget descriptions on hover', async () => {
      renderWithDnd(<WidgetLibrary />);
      
      const aboutWidget = screen.getByText(/about me/i);
      fireEvent.mouseEnter(aboutWidget);
      
      await waitFor(() => {
        expect(screen.getByText(/tell your story with a personal introduction/i)).toBeInTheDocument();
      });
    });

    it('filters widgets by category', async () => {
      const user = userEvent.setup();
      renderWithDnd(<WidgetLibrary />);
      
      // The select element does not have an accessible label, so we find it by its role
      // and assume it's the first one for category filtering.
      const categorySelect = screen.getAllByRole('combobox')[0];

      // Select the 'media' category
      await user.selectOptions(categorySelect, 'media');
      
      await waitFor(() => {
        expect(screen.getByText(/audio player/i)).toBeInTheDocument();
        expect(screen.getByText(/video showcase/i)).toBeInTheDocument();
        expect(screen.queryByText(/about me/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('WidgetRenderer', () => {
    it('renders about widget correctly', () => {
      const aboutWidget = {
        id: 'test-about',
        type: 'about-section',
        data: { content: 'Test about content' },
      isVisible: true,
      };
      
      render(<WidgetRenderer widget={aboutWidget} />);
      
      expect(screen.getByText('Test about content')).toBeInTheDocument();
    });

    it('renders music widget correctly', () => {
      const musicWidget = {
        id: 'test-music',
        type: 'audio-player',
        data: { 
          tracks: [
            { id: '1', title: 'Neon Nights', artist: 'Alex Chen', plays: 100, likes: 10, genre: 'Synthwave', duration: '3:42' }
          ] 
        },
      isVisible: true,
      };
      
      render(<WidgetRenderer widget={musicWidget} />);
      
      const widgetElement = screen.getByTestId('audio-player-widget');
      expect(widgetElement).toBeInTheDocument();
      expect(widgetElement).toHaveTextContent('Neon Nights');
      expect(widgetElement).toHaveTextContent('Alex Chen');
    });

    it('does not render invisible widgets', () => {
      const hiddenWidget = {
        id: 'test-hidden',
        type: 'about-section',
        data: { content: 'Hidden content' },
        isVisible: false,
      };
      
      render(<WidgetRenderer widget={hiddenWidget} />);
      
      expect(screen.queryByText('Hidden content')).not.toBeInTheDocument();
    });

    it('handles unknown widget types gracefully', () => {
      const unknownWidget = {
        id: 'test-unknown',
        type: 'unknown-type',
        data: {},
        isVisible: true,
      };
      
      render(<WidgetRenderer widget={unknownWidget} />);
      
      expect(screen.getByText(/Unknown Widget/i)).toBeInTheDocument();
    });
  });
});
