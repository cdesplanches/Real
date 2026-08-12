// ECS
export { World, type SystemFn } from './ecs/World';

// Components
export {
  createTransform,
  type Transform,
  createName,
  type Name,
  createColorComponent,
  type ColorComponent,
  createHealth,
  takeDamage,
  heal,
  type Health,
  createMeshRef,
  type MeshRef,
  createBehaviorTree,
  type AI_BehaviorTree,
  createCombat,
  type Combat,
  createInventory,
  addItem,
  removeItem,
  type Inventory,
  type InventoryItem,
  createPlayerInput,
  type PlayerInput,
  createTriggerZone,
  type TriggerZone,
  createCharacterController,
  type CharacterController,
  createVelocity,
  type Velocity,
  createRigidBody,
  type RigidBody,
  createProjectile,
  type Projectile,
  createSpawner,
  type Spawner,
  createNetworkSync,
  type NetworkSync,
  createPatrol,
  type Patrol,
  type Waypoint,
  createCollider,
  type Collider,
  type ColliderShape,
} from './components/index';

// Systems
export {
  healthRegenSystem,
  movementSystem,
  patrolSystem,
  projectileSystem,
  spawnerSystem,
  kinematicMovementSystem,
} from './systems/index';

// AI
export {
  BTSequence,
  BTSelector,
  BTAction,
  BTCondition,
  BTInverter,
  type BTNode,
  type BTNodeStatus,
} from './ai/BehaviorTree';
export { StateMachine, type FSMState, type FSMTransition } from './ai/StateMachine';
export { Blackboard, type BlackboardValue } from './ai/Blackboard';

// Math
export {
  vec3Add,
  vec3Sub,
  vec3Scale,
  vec3Length,
  vec3Distance,
  vec3Normalize,
  vec3Dot,
  vec3Cross,
} from './math/index';

// Events
export { EventBus, globalEventBus, type EventHandler } from './events/EventBus';

// Demo
export { spawnCubeDemo, type CubeDemoOptions } from './demo/CubeDemo';

// Types re-export
export type { EntityId, ComponentName, Vec3, Vec2, Quat, Color, GamePlatform, MultiplayerMode, GameGenre } from '@real-engine/types';
