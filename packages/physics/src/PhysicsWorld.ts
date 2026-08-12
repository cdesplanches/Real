import RAPIER from '@dimforge/rapier3d-compat';
import type { World, SystemFn, Transform, Velocity, RigidBody, Collider } from '@real-engine/core';

export interface PhysicsConfig {
  gravity: [number, number, number];
}

const DEFAULT_CONFIG: PhysicsConfig = {
  gravity: [0, -9.81, 0],
};

export class PhysicsWorld {
  private rapierWorld: RAPIER.World | null = null;
  private bodies = new Map<number, RAPIER.RigidBody>();
  private colliders = new Map<number, RAPIER.Collider>();
  private config: PhysicsConfig;
  private initialized = false;

  constructor(config: Partial<PhysicsConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    await RAPIER.init();
    this.rapierWorld = new RAPIER.World({
      x: this.config.gravity[0],
      y: this.config.gravity[1],
      z: this.config.gravity[2],
    });
    this.initialized = true;
  }

  isReady(): boolean {
    return this.initialized && this.rapierWorld !== null;
  }

  createBody(
    entityId: number,
    transform: Transform,
    rigidBody: RigidBody,
    collider?: Collider,
  ): void {
    if (!this.rapierWorld) return;
    this.removeBody(entityId);

    const desc = rigidBody.isStatic
      ? RAPIER.RigidBodyDesc.fixed()
      : RAPIER.RigidBodyDesc.dynamic().setAdditionalMass(rigidBody.mass);

    desc.setTranslation(transform.position[0], transform.position[1], transform.position[2]);
    desc.setRotation({
      x: transform.rotation[0],
      y: transform.rotation[1],
      z: transform.rotation[2],
      w: transform.rotation[3],
    });

    const body = this.rapierWorld.createRigidBody(desc);
    this.bodies.set(entityId, body);

    if (collider) {
      const colliderDesc = this.createColliderDesc(collider, rigidBody);
      const col = this.rapierWorld.createCollider(colliderDesc, body);
      this.colliders.set(entityId, col);
    }
  }

  private createColliderDesc(collider: Collider, rigidBody: RigidBody): RAPIER.ColliderDesc {
    let desc: RAPIER.ColliderDesc;

    switch (collider.shape) {
      case 'sphere':
        desc = RAPIER.ColliderDesc.ball(collider.size[0]);
        break;
      case 'capsule':
        desc = RAPIER.ColliderDesc.capsule(collider.size[1] / 2, collider.size[0]);
        break;
      case 'box':
      default:
        desc = RAPIER.ColliderDesc.cuboid(
          collider.size[0],
          collider.size[1],
          collider.size[2],
        );
        break;
    }

    desc.setRestitution(collider.restitution);
    desc.setFriction(collider.friction);
    if (collider.isSensor) desc.setSensor(true);
    if (!rigidBody.isStatic) desc.setDensity(rigidBody.mass);

    return desc;
  }

  removeBody(entityId: number): void {
    if (!this.rapierWorld) return;

    const collider = this.colliders.get(entityId);
    if (collider) {
      this.rapierWorld.removeCollider(collider, true);
      this.colliders.delete(entityId);
    }

    const body = this.bodies.get(entityId);
    if (body) {
      this.rapierWorld.removeRigidBody(body);
      this.bodies.delete(entityId);
    }
  }

  setLinearVelocity(entityId: number, velocity: [number, number, number]): void {
    const body = this.bodies.get(entityId);
    if (!body || body.isFixed()) return;
    body.setLinvel({ x: velocity[0], y: velocity[1], z: velocity[2] }, true);
  }

  /** Live-updates a body's transform during editor gizmo drags. Skips fixed/static bodies. */
  setBodyTransform(entityId: number, transform: Transform): void {
    const body = this.bodies.get(entityId);
    if (!body || body.isFixed()) return;
    body.setTranslation(
      { x: transform.position[0], y: transform.position[1], z: transform.position[2] },
      true,
    );
    body.setRotation(
      {
        x: transform.rotation[0],
        y: transform.rotation[1],
        z: transform.rotation[2],
        w: transform.rotation[3],
      },
      true,
    );
  }

  applyImpulse(entityId: number, impulse: [number, number, number]): void {
    const body = this.bodies.get(entityId);
    if (!body || body.isFixed()) return;
    body.applyImpulse({ x: impulse[0], y: impulse[1], z: impulse[2] }, true);
  }

  step(): void {
    this.rapierWorld?.step();
  }

  syncToEcs(world: World): void {
    for (const [entityId, body] of this.bodies) {
      if (body.isFixed()) continue;

      const t = body.translation();
      const r = body.rotation();
      const v = body.linvel();
      const av = body.angvel();

      const transform = world.getComponent<Transform>(entityId, 'Transform');
      if (transform) {
        world.addComponent(entityId, 'Transform', {
          ...transform,
          position: [t.x, t.y, t.z],
          rotation: [r.x, r.y, r.z, r.w],
        });
      }

      const velocity = world.getComponent<Velocity>(entityId, 'Velocity');
      if (velocity) {
        world.addComponent(entityId, 'Velocity', {
          linear: [v.x, v.y, v.z],
          angular: [av.x, av.y, av.z],
        });
      }
    }
  }

  getBodyCount(): number {
    return this.bodies.size;
  }

  dispose(): void {
    this.bodies.clear();
    this.colliders.clear();
    this.rapierWorld?.free();
    this.rapierWorld = null;
    this.initialized = false;
  }
}

export function createPhysicsSystem(physics: PhysicsWorld): SystemFn {
  return (world, _dt) => {
    if (!physics.isReady()) return;
    physics.step();
    physics.syncToEcs(world);
  };
}

export function createPhysicsConfig(overrides?: Partial<PhysicsConfig>): PhysicsConfig {
  return { ...DEFAULT_CONFIG, ...overrides };
}

/** Sync newly created ECS entities with RigidBody into the physics world. */
export function syncEntitiesToPhysics(world: World, physics: PhysicsWorld): void {
  if (!physics.isReady()) return;

  const entities = world.query(['Transform', 'RigidBody']);
  for (const entityId of entities) {
    const transform = world.getComponent<Transform>(entityId, 'Transform');
    const rigidBody = world.getComponent<RigidBody>(entityId, 'RigidBody');
    const collider = world.getComponent<Collider>(entityId, 'Collider');
    if (!transform || !rigidBody) continue;

    physics.createBody(entityId, transform, rigidBody, collider);
  }
}
