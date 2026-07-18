export interface RigidBody {
  mass: number;
  isStatic: boolean;
  restitution: number;
  friction: number;
  colliderId: number | null;
}

export function createRigidBody(mass: number, isStatic = false): RigidBody {
  return {
    mass,
    isStatic,
    restitution: 0.5,
    friction: 0.5,
    colliderId: null,
  };
}
