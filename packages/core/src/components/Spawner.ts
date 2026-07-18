export interface Spawner {
  prefabId: string;
  maxCount: number;
  currentCount: number;
  spawnInterval: number;
  spawnTimer: number;
  isActive: boolean;
}

export function createSpawner(prefabId: string, maxCount: number, spawnInterval: number): Spawner {
  return {
    prefabId,
    maxCount,
    currentCount: 0,
    spawnInterval,
    spawnTimer: 0,
    isActive: true,
  };
}
