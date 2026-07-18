export type Vec3 = [number, number, number];
export type Vec2 = [number, number];
export type Quat = [number, number, number, number];
export type Color = [number, number, number, number];

export type EntityId = number;
export type ComponentName = string;
export type SystemName = string;

export interface Component {
  readonly name: ComponentName;
}

export interface Entity {
  readonly id: EntityId;
  readonly tags: Set<string>;
  addTag(tag: string): void;
  removeTag(tag: string): void;
  hasTag(tag: string): boolean;
}

export type GamePlatform = 'pc' | 'web' | 'mobile' | 'console';

export type MultiplayerMode = 'single_player' | 'local_coop' | 'dedicated_server' | 'peer_to_peer';

export type GameGenre =
  | 'extraction_shooter'
  | 'fps'
  | 'third_person_shooter'
  | 'rpg'
  | 'platformer'
  | 'survival'
  | 'racing'
  | 'strategy'
  | 'puzzle'
  | 'simulation'
  | 'custom';
