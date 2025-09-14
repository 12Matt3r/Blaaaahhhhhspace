import React from 'react';

interface RoomInfoOverlayProps {
  roomData: {
    name: string;
    description?: string;
  } | null;
}

export const RoomInfoOverlay: React.FC<RoomInfoOverlayProps> = ({ roomData }) => {
  if (!roomData) {
    return null;
  }

  return (
    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 pointer-events-auto">
      <h3 className="text-white font-semibold">{roomData.name}</h3>
      {roomData.description && (
        <p className="text-gray-300 text-sm mt-1">{roomData.description}</p>
      )}
    </div>
  );
};
