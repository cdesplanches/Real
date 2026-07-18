export type ColliderShape = 'box' | 'sphere' | 'capsule';

export interface Collider {
  shape: ColliderShape;
  /** Half-extents for box, radius for sphere/capsule */
  size: [number, number, number];
  isSensor: boolean;
  restitution: number;
  friction: number;
}

export function createCollider(
  shape: ColliderShape = 'box',
  size: [number, number, number] = [0.5, 0.5, 0.5],
  options?: Partial<Pick<Collider, 'isSensor' | 'restitution' | 'friction'>>,
): Collider {
  return {
    shape,
    size,
    isSensor: options?.isSensor ?? false,
    restitution: options?.restitution ?? 0.3,
    friction: options?.friction ?? 0.5,
  };
}
