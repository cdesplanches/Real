import type { SystemFn } from '../ecs/World';

export const healthRegenSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Health']);
  for (const entityId of entities) {
    const health = world.getComponent<{ current: number; max: number; regen: number }>(
      entityId,
      'Health',
    );
    if (!health || health.regen <= 0 || health.current >= health.max) continue;

    const newCurrent = Math.min(health.max, health.current + health.regen * dt);
    world.addComponent(entityId, 'Health', { ...health, current: newCurrent });
  }
};
