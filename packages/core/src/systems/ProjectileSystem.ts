import type { SystemFn } from '../ecs/World';
import type { Projectile } from '../components/Projectile';
import type { Transform } from '../components/Transform';

export const projectileSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Projectile', 'Transform']);

  for (const entityId of entities) {
    const projectile = world.getComponent<Projectile>(entityId, 'Projectile');
    const transform = world.getComponent<Transform>(entityId, 'Transform');
    if (!projectile || !transform) continue;

    const newLifetime = projectile.lifetime - dt;
    if (newLifetime <= 0) {
      world.destroyEntity(entityId);
      continue;
    }

    const newPosition: [number, number, number] = [
      transform.position[0] + projectile.direction[0] * projectile.speed * dt,
      transform.position[1] + projectile.direction[1] * projectile.speed * dt,
      transform.position[2] + projectile.direction[2] * projectile.speed * dt,
    ];

    world.addComponent(entityId, 'Transform', { ...transform, position: newPosition });
    world.addComponent(entityId, 'Projectile', { ...projectile, lifetime: newLifetime });
  }
};
