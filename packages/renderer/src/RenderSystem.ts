import type { SystemFn, Transform } from '@real-engine/core';
import type { MeshManager } from './MeshManager';

/**
 * Syncs ECS Transform components to Babylon.js meshes.
 * Must run after physics/movement systems.
 */
export function createRenderSystem(meshManager: MeshManager): SystemFn {
  return (world) => {
    const entities = world.query(['Transform', 'MeshRef']);

    for (const entityId of entities) {
      const transform = world.getComponent<Transform>(entityId, 'Transform');
      if (!transform) continue;

      if (!meshManager.getMesh(entityId)) continue;

      meshManager.syncTransform(
        entityId,
        transform.position,
        transform.rotation,
        transform.scale,
      );
    }
  };
}
