import type { Vec3, Quat } from '@real-engine/types';

export interface Transform {
  position: Vec3;
  rotation: Quat;
  scale: Vec3;
}

export function createTransform(overrides?: Partial<Transform>): Transform {
  return {
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    ...overrides,
  };
}
