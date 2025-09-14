import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RoomInfoOverlay } from '../../../../components/room/ui/RoomInfoOverlay';
import React from 'react';

describe('RoomInfoOverlay', () => {
  it('renders room name and description when roomData is provided', () => {
    const roomData = {
      name: 'Test Room',
      description: 'This is a test room.',
    };
    render(<RoomInfoOverlay roomData={roomData} />);
    expect(screen.getByText('Test Room')).toBeInTheDocument();
    expect(screen.getByText('This is a test room.')).toBeInTheDocument();
  });

  it('renders only room name when description is not provided', () => {
    const roomData = {
      name: 'Test Room',
    };
    render(<RoomInfoOverlay roomData={roomData} />);
    expect(screen.getByText('Test Room')).toBeInTheDocument();
    expect(screen.queryByText('This is a test room.')).not.toBeInTheDocument();
  });

  it('renders nothing when roomData is null', () => {
    const { container } = render(<RoomInfoOverlay roomData={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
