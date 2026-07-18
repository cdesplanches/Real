import type { Vec3 } from '@real-engine/types';

export interface Projectile {
  ownerEntityId: number;
  speed: number;
  damage: number;
  lifetime: number;
  direction: Vec3;
}

export function createProjectile(ownerEntityId: number, damage: number, speed = 50): Projectile {
  return {
    ownerEntityId,
    speed,
    damage,
    lifetime: 3,
    direction: [0, 0, 0],
  };
}
