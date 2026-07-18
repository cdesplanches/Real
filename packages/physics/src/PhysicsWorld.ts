import type { SystemFn } from '@real-engine/core';

export interface PhysicsConfig {
  gravity: [number, number, number];
  timeStep: number;
}

const defaultConfig: PhysicsConfig = {
  gravity: [0, -9.81, 0],
  timeStep: 1 / 60,
};

export const physicsSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Transform', 'RigidBody', 'Velocity']);

  for (const entityId of entities) {
    const transform = world.getComponent<{ position: [number, number, number]; rotation: [number, number, number, number]; scale: [number, number, number] }>(entityId, 'Transform');
    const rigidBody = world.getComponent<{ mass: number; isStatic: boolean }>(entityId, 'RigidBody');
    const velocity = world.getComponent<{ linear: [number, number, number] }>(entityId, 'Velocity');
    if (!transform || !rigidBody || !velocity || rigidBody.isStatic) continue;

    const newLinear: [number, number, number] = [
      velocity.linear[0],
      velocity.linear[1] + defaultConfig.gravity[1] * dt,
      velocity.linear[2],
    ];

    const newPosition: [number, number, number] = [
      transform.position[0] + newLinear[0] * dt,
      transform.position[1] + newLinear[1] * dt,
      transform.position[2] + newLinear[2] * dt,
    ];

    if (newPosition[1] < 0) {
      newPosition[1] = 0;
      newLinear[1] = 0;
    }

    world.addComponent(entityId, 'Velocity', { linear: newLinear, angular: [0, 0, 0] });
    world.addComponent(entityId, 'Transform', { ...transform, position: newPosition });
  }
};

export function createPhysicsConfig(overrides?: Partial<PhysicsConfig>): PhysicsConfig {
  return { ...defaultConfig, ...overrides };
}
