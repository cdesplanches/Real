import type { SystemFn } from '../ecs/World';
import type { Spawner } from '../components/Spawner';
import type { Transform } from '../components/Transform';

export const spawnerSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Spawner', 'Transform']);

  for (const entityId of entities) {
    const spawner = world.getComponent<Spawner>(entityId, 'Spawner');
    const transform = world.getComponent<Transform>(entityId, 'Transform');
    if (!spawner || !transform || !spawner.isActive) continue;
    if (spawner.currentCount >= spawner.maxCount) continue;

    const newTimer = spawner.spawnTimer - dt;
    if (newTimer <= 0) {
      const childId = world.createEntity(['spawned', spawner.prefabId]);
      world.addComponent(childId, 'Transform', {
        position: [...transform.position] as [number, number, number],
        rotation: [0, 0, 0, 1],
        scale: [1, 1, 1],
      });
      world.emit('entitySpawned', { entityId: childId, prefabId: spawner.prefabId });

      world.addComponent(entityId, 'Spawner', {
        ...spawner,
        currentCount: spawner.currentCount + 1,
        spawnTimer: spawner.spawnInterval,
      });
    } else {
      world.addComponent(entityId, 'Spawner', { ...spawner, spawnTimer: newTimer });
    }
  }
};
