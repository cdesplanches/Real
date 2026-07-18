import type { SystemFn } from '../ecs/World';
import type { Transform } from '../components/Transform';
import type { Velocity } from '../components/Velocity';

export const movementSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Transform', 'Velocity']);

  for (const entityId of entities) {
    const transform = world.getComponent<Transform>(entityId, 'Transform');
    const velocity = world.getComponent<Velocity>(entityId, 'Velocity');
    if (!transform || !velocity) continue;

    const newPosition: [number, number, number] = [
      transform.position[0] + velocity.linear[0] * dt,
      transform.position[1] + velocity.linear[1] * dt,
      transform.position[2] + velocity.linear[2] * dt,
    ];

    world.addComponent(entityId, 'Transform', {
      ...transform,
      position: newPosition,
    });
  }
};
