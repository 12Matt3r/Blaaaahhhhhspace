import React from 'react';

interface ControlsHintOverlayProps {
  isVisible: boolean;
}

export const ControlsHintOverlay: React.FC<ControlsHintOverlayProps> = ({ isVisible }) => {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 pointer-events-none">
      <p className="text-white text-sm font-medium mb-1">Controls</p>
      <p className="text-gray-300 text-xs">
        WASD: Move • Mouse: Look around • Click: Interact
      </p>
    </div>
  );
};
