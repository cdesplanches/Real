import { describe, it, expect, beforeAll } from 'vitest';
import {
  World,
  createTransform,
  createVelocity,
  createRigidBody,
  createCollider,
} from '@real-engine/core';
import {
  PhysicsWorld,
  createPhysicsSystem,
  syncEntitiesToPhysics,
} from '@real-engine/physics';

describe('Physics', () => {
  let physics: PhysicsWorld;

  beforeAll(async () => {
    physics = new PhysicsWorld({ gravity: [0, -9.81, 0] });
    await physics.init();
  });

  it('should initialize Rapier', () => {
    expect(physics.isReady()).toBe(true);
  });

  it('should create bodies from ECS entities', () => {
    const world = new World();
    const id = world.createEntity(['test']);
    world.addComponent(id, 'Transform', createTransform({ position: [0, 10, 0] }));
    world.addComponent(id, 'Velocity', createVelocity());
    world.addComponent(id, 'RigidBody', createRigidBody(1, false));
    world.addComponent(id, 'Collider', createCollider('box', [0.5, 0.5, 0.5]));

    syncEntitiesToPhysics(world, physics);
    expect(physics.getBodyCount()).toBeGreaterThanOrEqual(1);

    physics.removeBody(id);
  });

  it('should simulate gravity over time', () => {
    const world = new World();
    world.addSystem(createPhysicsSystem(physics));

    const id = world.createEntity(['falling']);
    world.addComponent(id, 'Transform', createTransform({ position: [0, 20, 0] }));
    world.addComponent(id, 'Velocity', createVelocity());
    world.addComponent(id, 'RigidBody', createRigidBody(1, false));
    world.addComponent(id, 'Collider', createCollider('box', [0.5, 0.5, 0.5]));

    // Ground
    const ground = world.createEntity(['ground']);
    world.addComponent(ground, 'Transform', createTransform({ position: [0, -1, 0] }));
    world.addComponent(ground, 'RigidBody', createRigidBody(0, true));
    world.addComponent(ground, 'Collider', createCollider('box', [50, 1, 50]));

    syncEntitiesToPhysics(world, physics);

    const startY = world.getComponent<{ position: [number, number, number] }>(id, 'Transform')!.position[1];

    // Simulate ~1 second
    for (let i = 0; i < 60; i++) {
      world.update(1 / 60);
    }

    const endY = world.getComponent<{ position: [number, number, number] }>(id, 'Transform')!.position[1];
    expect(endY).toBeLessThan(startY);

    physics.removeBody(id);
    physics.removeBody(ground);
  });
});
