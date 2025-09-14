import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { VirtualRoomContent } from './VirtualRoomContent';
import React from 'react';

export default function VirtualRoom() {
  return (
    <Canvas frameloop="demand">
      <Suspense fallback={null}>
        <VirtualRoomContent />
      </Suspense>
    </Canvas>
  );
}