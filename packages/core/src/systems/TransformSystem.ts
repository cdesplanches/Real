import type { SystemFn } from '../ecs/World';
import type { Transform } from '../components/Transform';
import type { Velocity } from '../components/Velocity';

/** Applies velocity to transform (simple kinematic movement, no physics). */
export const kinematicMovementSystem: SystemFn = (world, dt) => {
  world.each<{ Transform: Transform; Velocity: Velocity }>(
    ['Transform', 'Velocity'],
    (entityId, { Transform: transform, Velocity: velocity }) => {
      if (world.hasComponent(entityId, 'RigidBody')) return;

      world.addComponent(entityId, 'Transform', {
        ...transform,
        position: [
          transform.position[0] + velocity.linear[0] * dt,
          transform.position[1] + velocity.linear[1] * dt,
          transform.position[2] + velocity.linear[2] * dt,
        ],
      });
    },
  );
};
