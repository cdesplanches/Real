import {
  World,
  createTransform,
  createVelocity,
  createRigidBody,
  createCollider,
  createMeshRef,
} from '../index';

export interface CubeDemoOptions {
  count?: number;
  spawnHeight?: number;
  spread?: number;
}

/**
 * Spawns N dynamic cubes that fall and bounce.
 * Used as Phase 1 validation: 1000 entities at 60fps.
 */
export function spawnCubeDemo(world: World, options: CubeDemoOptions = {}): number[] {
  const count = options.count ?? 1000;
  const spawnHeight = options.spawnHeight ?? 20;
  const spread = options.spread ?? 15;
  const entityIds: number[] = [];

  // Ground plane
  const ground = world.createEntity(['ground', 'static']);
  world.addComponent(ground, 'Transform', createTransform({
    position: [0, -0.5, 0],
    scale: [50, 1, 50],
  }));
  world.addComponent(ground, 'RigidBody', createRigidBody(0, true));
  world.addComponent(ground, 'Collider', createCollider('box', [25, 0.5, 25], {
    restitution: 0.4,
    friction: 0.8,
  }));
  world.addComponent(ground, 'MeshRef', createMeshRef('ground'));
  entityIds.push(ground);

  // Dynamic cubes
  for (let i = 0; i < count; i++) {
    const id = world.createEntity(['cube', 'dynamic']);
    const x = (Math.random() - 0.5) * spread * 2;
    const y = spawnHeight + Math.random() * spawnHeight;
    const z = (Math.random() - 0.5) * spread * 2;
    const size = 0.3 + Math.random() * 0.5;

    // Random normalized quaternion
    const rx = Math.random() - 0.5;
    const ry = Math.random() - 0.5;
    const rz = Math.random() - 0.5;
    const rw = Math.random() - 0.5;
    const rlen = Math.sqrt(rx * rx + ry * ry + rz * rz + rw * rw) || 1;

    world.addComponent(id, 'Transform', createTransform({
      position: [x, y, z],
      scale: [size, size, size],
      rotation: [rx / rlen, ry / rlen, rz / rlen, rw / rlen],
    }));
    world.addComponent(id, 'Velocity', createVelocity());
    world.addComponent(id, 'RigidBody', createRigidBody(1 + Math.random() * 2, false));
    world.addComponent(id, 'Collider', createCollider('box', [size / 2, size / 2, size / 2], {
      restitution: 0.3 + Math.random() * 0.4,
      friction: 0.3 + Math.random() * 0.4,
    }));
    world.addComponent(id, 'MeshRef', createMeshRef('box'));
    entityIds.push(id);
  }

  return entityIds;
}
