import { describe, it, expect } from 'vitest';
import { World } from '@real-engine/core';

describe('World', () => {
  it('should create an entity', () => {
    const world = new World();
    const id = world.createEntity();
    expect(world.entityExists(id)).toBe(true);
    expect(world.getEntityCount()).toBe(1);
  });

  it('should destroy an entity', () => {
    const world = new World();
    const id = world.createEntity();
    world.destroyEntity(id);
    expect(world.entityExists(id)).toBe(false);
    expect(world.getEntityCount()).toBe(0);
  });

  it('should add and get components', () => {
    const world = new World();
    const id = world.createEntity();
    world.addComponent(id, 'Health', { current: 100, max: 100 });

    const health = world.getComponent<{ current: number; max: number }>(id, 'Health');
    expect(health).toEqual({ current: 100, max: 100 });
  });

  it('should query entities by components', () => {
    const world = new World();
    const id1 = world.createEntity();
    const id2 = world.createEntity();
    world.addComponent(id1, 'Health', { current: 100 });
    world.addComponent(id1, 'Transform', { position: [0, 0, 0] });
    world.addComponent(id2, 'Health', { current: 50 });

    const results = world.query(['Health', 'Transform']);
    expect(results).toEqual([id1]);
  });

  it('should manage tags', () => {
    const world = new World();
    const id = world.createEntity(['enemy', 'damageable']);

    expect(world.hasTag(id, 'enemy')).toBe(true);
    expect(world.hasTag(id, 'damageable')).toBe(true);
    expect(world.hasTag(id, 'player')).toBe(false);

    world.removeTag(id, 'enemy');
    expect(world.hasTag(id, 'enemy')).toBe(false);
  });

  it('should query by tag', () => {
    const world = new World();
    const id1 = world.createEntity(['enemy']);
    const id2 = world.createEntity(['player']);
    const id3 = world.createEntity(['enemy']);

    const enemies = world.queryByTag('enemy');
    expect(enemies).toContain(id1);
    expect(enemies).toContain(id3);
    expect(enemies).not.toContain(id2);
  });

  it('should emit and handle events', () => {
    const world = new World();
    let received: unknown = null;

    world.on('test', (data) => {
      received = data;
    });

    world.emit('test', { value: 42 });
    expect(received).toEqual({ value: 42 });
  });

  it('should run systems on update', () => {
    const world = new World();
    let systemRan = false;

    world.addSystem(() => {
      systemRan = true;
    });

    world.update(1 / 60);
    expect(systemRan).toBe(true);
  });
});
