# ECS Guide

## What is ECS?

ECS stands for Entity Component System. It's an architectural pattern that separates:
- **Entities**: Unique IDs
- **Components**: Pure data
- **Systems**: Logic that processes entities with specific components

## Creating an Entity

```typescript
import { World } from '@real-engine/core';

const world = new World();
const player = world.createEntity(['player', 'controllable']);
```

## Adding Components

```typescript
import { createTransform, createHealth, createMeshRef } from '@real-engine/core';

world.addComponent(player, 'Transform', createTransform({ position: [0, 5, 0] }));
world.addComponent(player, 'Health', createHealth(100));
world.addComponent(player, 'MeshRef', createMeshRef('player_model'));
```

## Querying Entities

```typescript
// Get all entities with Transform and Health
const entities = world.query(['Transform', 'Health']);

// Get all entities with a tag
const enemies = world.queryByTag('enemy');
```

## Writing Systems

```typescript
import type { SystemFn } from '@real-engine/core';

const damageSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Health', 'Combat']);
  
  for (const entityId of entities) {
    const health = world.getComponent(entityId, 'Health');
    const combat = world.getComponent(entityId, 'Combat');
    
    // Process combat logic...
  }
};

world.addSystem(damageSystem);
```

## Running the Game Loop

```typescript
// Called every frame (60fps)
world.update(1 / 60);
```

## Built-in Components

| Component | Description |
|-----------|-------------|
| `Transform` | Position, rotation, scale |
| `Health` | Health points with regen |
| `MeshRef` | 3D model reference |
| `Combat` | Damage, range, attack speed |
| `Inventory` | Item storage |
| `PlayerInput` | Input handling |
| `AI_BehaviorTree` | AI behavior reference |
| `Patrol` | Waypoint navigation |
| `Velocity` | Movement velocity |
| `RigidBody` | Physics body |
| `Projectile` | Projectile behavior |
| `Spawner` | Entity spawning |
| `NetworkSync` | Network synchronization |
| `TriggerZone` | Area triggers |
| `CharacterController` | Player movement |

## Built-in Systems

| System | Description |
|--------|-------------|
| `healthRegenSystem` | Regenerates health over time |
| `movementSystem` | Applies velocity to position |
| `patrolSystem` | Moves entities along waypoints |
| `projectileSystem` | Updates projectile positions |
| `spawnerSystem` | Spawns entities at intervals |
