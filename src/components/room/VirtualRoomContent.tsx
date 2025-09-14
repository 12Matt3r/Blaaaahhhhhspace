import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FirstPersonControls } from '@react-three/drei';
import { useRotateY } from '../../hooks/useRotateY';
import React from 'react';

export function VirtualRoomContent() {
  const ref = useRotateY(0.6);

  return (
    <>
      <group name="RoomRoot">
        <mesh name="CenterCube" ref={ref}>
          <boxGeometry args={[1,1,1]} />
          <meshStandardMaterial />
        </mesh>
      </group>
      <FirstPersonControls />
    </>
  );
}