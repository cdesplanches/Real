import {
  World,
  type Transform,
  type MeshRef,
  type RigidBody,
  type Collider,
  type ColliderShape,
  type Vec3,
  type Quat,
  type EntityId,
  createTransform,
  createMeshRef,
  createRigidBody,
  createCollider,
  createVelocity,
  createName,
  createColorComponent,
  type Name,
  type ColorComponent,
} from '@real-engine/core';
import { PhysicsWorld } from '@real-engine/physics';
import {
  MeshManager,
  type MeshPrimitive,
} from '@real-engine/renderer';

export interface PrimitiveDescriptor {
  name?: string;
  modelId: string;
  color?: Vec3;
  position?: Vec3;
  rotation?: Quat;
  scale?: Vec3;
  isStatic?: boolean;
  tags?: string[];
  collider?: {
    shape?: ColliderShape;
    size?: Vec3;
    restitution?: number;
    friction?: number;
  };
}

const MODEL_TO_PRIMITIVE: Record<string, MeshPrimitive> = {
  box: 'box',
  sphere: 'sphere',
  ground: 'ground',
  cylinder: 'cylinder',
  capsule: 'cylinder',
};

const DEFAULT_COLORS: Record<string, Vec3> = {
  ground: [0.2, 0.25, 0.3],
  box: [0.4, 0.6, 0.9],
  sphere: [0.9, 0.4, 0.4],
  cylinder: [0.4, 0.8, 0.4],
};

/**
 * Bridges ECS entities <-> Babylon.js meshes <-> Rapier physics.
 * The single place the editor (or an AI agent) touches to put things in a scene.
 */
export class SceneController {
  constructor(
    private world: World,
    private meshManager: MeshManager,
    private physics: PhysicsWorld,
  ) {}

  addPrimitive(desc: PrimitiveDescriptor): EntityId {
    const id = this.world.createEntity(['editor', ...(desc.tags ?? [])]);
    this.world.addComponent(id, 'Name', createName(desc.name ?? desc.modelId));
    if (desc.color) {
      this.world.addComponent(id, 'Color', createColorComponent(desc.color));
    }
    this.world.addComponent(
      id,
      'Transform',
      createTransform({
        position: desc.position ?? [0, 0, 0],
        rotation: desc.rotation ?? [0, 0, 0, 1],
        scale: desc.scale ?? [1, 1, 1],
      }),
    );
    this.world.addComponent(id, 'MeshRef', createMeshRef(desc.modelId));

    const isStatic = desc.isStatic ?? false;
    this.world.addComponent(id, 'RigidBody', createRigidBody(isStatic ? 0 : 1, isStatic));
    if (desc.collider) {
      this.world.addComponent(
        id,
        'Collider',
        createCollider(
          desc.collider.shape ?? 'box',
          desc.collider.size ?? [0.5, 0.5, 0.5],
          {
            restitution: desc.collider.restitution,
            friction: desc.collider.friction,
          },
        ),
      );
    }
    if (!isStatic) {
      this.world.addComponent(id, 'Velocity', createVelocity());
    }

    this.materializeEntity(id);
    this.syncPhysicsEntity(id);
    return id;
  }

  /** Creates the mesh for an existing entity (from its MeshRef/Color components). */
  materializeEntity(entityId: EntityId): void {
    const meshRef = this.world.getComponent<MeshRef>(entityId, 'MeshRef');
    let color = this.world.getComponent<ColorComponent>(entityId, 'Color');
    const modelId = meshRef?.modelId ?? 'box';

    const effectiveColor = color?.value ?? DEFAULT_COLORS[modelId] ?? randomColor();
    if (!color) {
      color = createColorComponent(effectiveColor);
      this.world.addComponent(entityId, 'Color', color);
    }

    this.meshManager.createMesh(entityId, {
      primitive: MODEL_TO_PRIMITIVE[modelId] ?? 'box',
      size: 1,
      color: effectiveColor,
      name: `${modelId}_${entityId}`,
    });
  }

  removeEntity(entityId: EntityId): void {
    this.meshManager.removeMesh(entityId);
    this.physics.removeBody(entityId);
    this.world.destroyEntity(entityId);
  }

  /** Removes every entity, mesh and physics body. Wipes systems/event handlers. */
  clear(): void {
    for (const id of this.world.getAllEntities()) {
      this.meshManager.removeMesh(id);
      this.physics.removeBody(id);
    }
    this.world.clear();
  }

  setTransform(
    entityId: EntityId,
    update: Partial<Pick<Transform, 'position' | 'rotation' | 'scale'>>,
  ): void {
    const transform = this.world.getComponent<Transform>(entityId, 'Transform');
    if (!transform) return;

    this.world.addComponent(entityId, 'Transform', { ...transform, ...update });
    this.syncPhysicsEntity(entityId);
  }

  setColor(entityId: EntityId, color: Vec3): void {
    this.world.addComponent(entityId, 'Color', createColorComponent(color));
    this.materializeEntity(entityId);
  }

  getName(entityId: EntityId): string {
    const name = this.world.getComponent<Name>(entityId, 'Name');
    if (name) return name.value;
    return this.world.getComponent<MeshRef>(entityId, 'MeshRef')?.modelId ?? `entity ${entityId}`;
  }

  /** Recreates the Rapier body to match the current ECS Transform. */
  private syncPhysicsEntity(entityId: EntityId): void {
    const transform = this.world.getComponent<Transform>(entityId, 'Transform');
    const rigidBody = this.world.getComponent<RigidBody>(entityId, 'RigidBody');
    const collider = this.world.getComponent<Collider>(entityId, 'Collider');
    if (!transform || !rigidBody) return;
    this.physics.createBody(entityId, transform, rigidBody, collider);
  }
}

export function randomColor(): Vec3 {
  return hslToRgb(Math.random(), 0.7, 0.55);
}

export function hslToRgb(h: number, s: number, l: number): Vec3 {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return [f(0), f(8), f(4)];
}

