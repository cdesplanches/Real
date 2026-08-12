import type { EntityId, ComponentName } from '@real-engine/types';

export type SystemFn = (world: World, dt: number) => void;

export class World {
  private nextEntityId: EntityId = 0;
  private entities = new Map<EntityId, Map<ComponentName, unknown>>();
  private entityTags = new Map<EntityId, Set<string>>();
  private systems: SystemFn[] = [];
  private eventHandlers = new Map<string, Set<(data: unknown) => void>>();
  private toDestroy: EntityId[] = [];
  private updating = false;

  createEntity(tags: string[] = []): EntityId {
    const id = this.nextEntityId++;
    this.entities.set(id, new Map());
    this.entityTags.set(id, new Set(tags));
    this.emit('entityCreated', { entityId: id });
    return id;
  }

  destroyEntity(id: EntityId): void {
    if (!this.entities.has(id)) return;
    if (this.updating) {
      this.toDestroy.push(id);
      return;
    }
    this.doDestroy(id);
  }

  private doDestroy(id: EntityId): void {
    this.emit('entityDestroyed', { entityId: id });
    this.entities.delete(id);
    this.entityTags.delete(id);
  }

  private flushDestroy(): void {
    for (const id of this.toDestroy) {
      if (this.entities.has(id)) this.doDestroy(id);
    }
    this.toDestroy.length = 0;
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
    return this.entities.get(entityId)?.get(componentName) as T | undefined;
  }

  getAllComponents(entityId: EntityId): Record<string, unknown> {
    const entity = this.entities.get(entityId);
    if (!entity) return {};
    const result: Record<string, unknown> = {};
    for (const [name, data] of entity) {
      result[name] = data;
    }
    return result;
  }

  removeComponent(entityId: EntityId, componentName: ComponentName): void {
    this.entities.get(entityId)?.delete(componentName);
  }

  hasComponent(entityId: EntityId, componentName: ComponentName): boolean {
    return this.entities.get(entityId)?.has(componentName) ?? false;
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

  getTags(entityId: EntityId): string[] {
    return Array.from(this.entityTags.get(entityId) ?? []);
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
      if (tags.has(tag)) results.push(entityId);
    }
    return results;
  }

  each<T extends Record<string, unknown>>(
    componentNames: ComponentName[],
    fn: (entityId: EntityId, components: T) => void,
  ): void {
    for (const entityId of this.query(componentNames)) {
      const components = {} as T;
      let missing = false;
      for (const name of componentNames) {
        const data = this.getComponent(entityId, name);
        if (data === undefined) {
          missing = true;
          break;
        }
        (components as Record<string, unknown>)[name] = data;
      }
      if (!missing) fn(entityId, components);
    }
  }

  addSystem(system: SystemFn): void {
    this.systems.push(system);
  }

  removeSystem(system: SystemFn): void {
    const idx = this.systems.indexOf(system);
    if (idx !== -1) this.systems.splice(idx, 1);
  }

  update(dt: number): void {
    this.updating = true;
    try {
      for (const system of this.systems) {
        system(this, dt);
      }
    } finally {
      this.updating = false;
      this.flushDestroy();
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
    if (!handlers) return;
    for (const handler of handlers) {
      handler(data);
    }
  }

  getEntityCount(): number {
    return this.entities.size;
  }

  getAllEntities(): EntityId[] {
    return Array.from(this.entities.keys());
  }

  clear(): void {
    this.entities.clear();
    this.entityTags.clear();
    this.systems = [];
    this.eventHandlers.clear();
    this.toDestroy.length = 0;
    this.nextEntityId = 0;
  }
}
