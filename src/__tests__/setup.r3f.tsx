import { vi } from 'vitest';
import React from 'react';

// Mock ONLY what loads assets or browser-only side effects.
// Leave core fiber hooks intact.
vi.mock('@react-three/drei', async () => {
  const THREE = await import('three');
  return {
    // Return a benign object in the tree for controls
    FirstPersonControls: (props: any) => {
      const obj = new THREE.Object3D();
      obj.name = 'FirstPersonControls';
      return <primitive object={obj} {...props} />;
    },
    // Prevent network/loader hits in tests
    useGLTF: vi.fn(() => ({ scene: new (THREE as any).Group() })),
    // add other mocks as needed (Text, OrbitControls, etc.)
  };
});
