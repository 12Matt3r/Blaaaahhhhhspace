import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ControlsHintOverlay } from '../../../../components/room/ui/ControlsHintOverlay';
import React from 'react';

describe('ControlsHintOverlay', () => {
  it('renders controls hint when isVisible is true', () => {
    render(<ControlsHintOverlay isVisible={true} />);
    expect(screen.getByText('Controls')).toBeInTheDocument();
    expect(screen.getByText('WASD: Move • Mouse: Look around • Click: Interact')).toBeInTheDocument();
  });

  it('renders nothing when isVisible is false', () => {
    const { container } = render(<ControlsHintOverlay isVisible={false} />);
    expect(container).toBeEmptyDOMElement();
  });
});
