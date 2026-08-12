import type { Vec3 } from '@real-engine/types';

export interface ColorComponent {
  value: Vec3;
}

export function createColorComponent(value?: Vec3): ColorComponent {
  return { value: value ?? [0.4, 0.6, 0.9] };
}
