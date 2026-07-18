import type { EntityId, ComponentName } from '@real-engine/types';

export class World {
  private nextEntityId: EntityId = 0;
  private entities = new Map<EntityId, Map<ComponentName, unknown>>();
  private entityTags = new Map<EntityId, Set<string>>();
  private systems: SystemFn[] = [];
  private eventHandlers = new Map<string, Set<(data: unknown) => void>>();

  createEntity(tags: string[] = []): EntityId {
    const id = this.nextEntityId++;
    this.entities.set(id, new Map());
    const tagSet = new Set(tags);
    this.entityTags.set(id, tagSet);
    return id;
  }

  destroyEntity(id: EntityId): void {
    this.entities.delete(id);
    this.entityTags.delete(id);
  }

  entityExists(id: EntityId): boolean {
    return this.entities.has(id);
  }

  addComponent<T>(entityId: EntityId, componentName: ComponentName, data: T): void {
    const entity = this.entities.get(entityId);
    if (!entity) throw new Error(`Entity ${entityId} does not exist`);
    entity.set(componentName, data);
  }

  getComponent<T>(entityId: EntityId, componentName: ComponentName): T | undefined {
    const entity = this.entities.get(entityId);
    return entity?.get(componentName) as T | undefined;
  }

  removeComponent(entityId: EntityId, componentName: ComponentName): void {
    const entity = this.entities.get(entityId);
    entity?.delete(componentName);
  }

  hasComponent(entityId: EntityId, componentName: ComponentName): boolean {
    const entity = this.entities.get(entityId);
    return entity?.has(componentName) ?? false;
  }

  addTag(entityId: EntityId, tag: string): void {
    this.entityTags.get(entityId)?.add(tag);
  }

  removeTag(entityId: EntityId, tag: string): void {
    this.entityTags.get(entityId)?.delete(tag);
  }

  hasTag(entityId: EntityId, tag: string): boolean {
    return this.entityTags.get(entityId)?.has(tag) ?? false;
  }

  query(componentNames: ComponentName[]): EntityId[] {
    const results: EntityId[] = [];
    for (const [entityId, components] of this.entities) {
      if (componentNames.every((name) => components.has(name))) {
        results.push(entityId);
      }
    }
    return results;
  }

  queryByTag(tag: string): EntityId[] {
    const results: EntityId[] = [];
    for (const [entityId, tags] of this.entityTags) {
      if (tags.has(tag)) {
        results.push(entityId);
      }
    }
    return results;
  }

  addSystem(system: SystemFn): void {
    this.systems.push(system);
  }

  update(dt: number): void {
    for (const system of this.systems) {
      system(this, dt);
    }
  }

  on(event: string, handler: (data: unknown) => void): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off(event: string, handler: (data: unknown) => void): void {
    this.eventHandlers.get(event)?.delete(handler);
  }

  emit(event: string, data: unknown): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(data);
      }
    }
  }

  getEntityCount(): number {
    return this.entities.size;
  }

  clear(): void {
    this.entities.clear();
    this.entityTags.clear();
    this.systems = [];
    this.eventHandlers.clear();
  }
}

export type SystemFn = (world: World, dt: number) => void;
