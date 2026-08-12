import {
  MeshBuilder,
  StandardMaterial,
  Color3,
  Mesh,
  type Scene,
  type AbstractMesh,
} from '@babylonjs/core';
import type { EntityId } from '@real-engine/core';

export type MeshPrimitive = 'box' | 'sphere' | 'ground' | 'cylinder';

export interface MeshDescriptor {
  primitive: MeshPrimitive;
  size?: number | [number, number, number];
  color?: [number, number, number];
  name?: string;
}

export class MeshManager {
  private scene: Scene;
  private meshes = new Map<EntityId, AbstractMesh>();
  private materials = new Map<string, StandardMaterial>();

  constructor(scene: Scene) {
    this.scene = scene;
  }

  createMesh(entityId: EntityId, descriptor: MeshDescriptor): AbstractMesh {
    this.removeMesh(entityId);

    const name = descriptor.name ?? `entity_${entityId}`;
    let mesh: Mesh;

    switch (descriptor.primitive) {
      case 'sphere': {
        const diameter = typeof descriptor.size === 'number' ? descriptor.size : 1;
        mesh = MeshBuilder.CreateSphere(name, { diameter, segments: 16 }, this.scene);
        break;
      }
      case 'ground': {
        const size = typeof descriptor.size === 'number' ? descriptor.size : 50;
        mesh = MeshBuilder.CreateGround(name, { width: size, height: size }, this.scene);
        break;
      }
      case 'cylinder': {
        const height = Array.isArray(descriptor.size) ? descriptor.size[1] : 1;
        const diameter = Array.isArray(descriptor.size) ? descriptor.size[0] : 1;
        mesh = MeshBuilder.CreateCylinder(name, { height, diameter }, this.scene);
        break;
      }
      case 'box':
      default: {
        if (Array.isArray(descriptor.size)) {
          mesh = MeshBuilder.CreateBox(name, {
            width: descriptor.size[0],
            height: descriptor.size[1],
            depth: descriptor.size[2],
          }, this.scene);
        } else {
          mesh = MeshBuilder.CreateBox(name, { size: descriptor.size ?? 1 }, this.scene);
        }
        break;
      }
    }

    const color = descriptor.color ?? [0.4, 0.6, 0.9];
    const matKey = color.join(',');
    let material = this.materials.get(matKey);
    if (!material) {
      material = new StandardMaterial(`mat_${matKey}`, this.scene);
      material.diffuseColor = new Color3(color[0], color[1], color[2]);
      material.specularColor = new Color3(0.2, 0.2, 0.2);
      this.materials.set(matKey, material);
    }
    mesh.material = material;
    mesh.metadata = { entityId };
    mesh.isPickable = true;

    this.meshes.set(entityId, mesh);
    return mesh;
  }

  getMesh(entityId: EntityId): AbstractMesh | undefined {
    return this.meshes.get(entityId);
  }

  getEntityIdByMesh(mesh: AbstractMesh): EntityId | undefined {
    return (mesh.metadata as { entityId?: EntityId } | undefined)?.entityId;
  }

  setHighlight(entityId: EntityId, enabled: boolean): void {
    const mesh = this.meshes.get(entityId);
    if (!mesh) return;
    mesh.renderOutline = enabled;
    if (enabled) {
      mesh.outlineColor = new Color3(0.91, 0.27, 0.38);
      mesh.outlineWidth = 0.05;
    }
  }

  removeMesh(entityId: EntityId): void {
    const mesh = this.meshes.get(entityId);
    if (mesh) {
      mesh.dispose();
      this.meshes.delete(entityId);
    }
  }

  syncTransform(
    entityId: EntityId,
    position: [number, number, number],
    rotation: [number, number, number, number],
    scale: [number, number, number],
  ): void {
    const mesh = this.meshes.get(entityId);
    if (!mesh) return;

    mesh.position.set(position[0], position[1], position[2]);
    mesh.rotationQuaternion = mesh.rotationQuaternion ?? mesh.rotation.toQuaternion();
    mesh.rotationQuaternion.set(rotation[0], rotation[1], rotation[2], rotation[3]);
    mesh.scaling.set(scale[0], scale[1], scale[2]);
  }

  dispose(): void {
    for (const mesh of this.meshes.values()) {
      mesh.dispose();
    }
    this.meshes.clear();
    for (const mat of this.materials.values()) {
      mat.dispose();
    }
    this.materials.clear();
  }
}
