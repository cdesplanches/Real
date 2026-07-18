import { describe, it, expect } from 'vitest';
import { World, spawnCubeDemo } from '@real-engine/core';

describe('CubeDemo', () => {
  it('should spawn ground + N cubes', () => {
    const world = new World();
    const ids = spawnCubeDemo(world, { count: 100 });

    // 1 ground + 100 cubes
    expect(ids).toHaveLength(101);
    expect(world.getEntityCount()).toBe(101);
    expect(world.queryByTag('ground')).toHaveLength(1);
    expect(world.queryByTag('cube')).toHaveLength(100);
  });

  it('should give cubes Transform, RigidBody, Collider, MeshRef', () => {
    const world = new World();
    spawnCubeDemo(world, { count: 10 });

    const cubes = world.queryByTag('cube');
    for (const id of cubes) {
      expect(world.hasComponent(id, 'Transform')).toBe(true);
      expect(world.hasComponent(id, 'RigidBody')).toBe(true);
      expect(world.hasComponent(id, 'Collider')).toBe(true);
      expect(world.hasComponent(id, 'MeshRef')).toBe(true);
      expect(world.hasComponent(id, 'Velocity')).toBe(true);
    }
  });
});
