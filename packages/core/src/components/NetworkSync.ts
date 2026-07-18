export interface NetworkSync {
  ownerId: number;
  interpolation: boolean;
  priority: number;
  lastSyncTime: number;
}

export function createNetworkSync(ownerId: number): NetworkSync {
  return {
    ownerId,
    interpolation: true,
    priority: 1,
    lastSyncTime: 0,
  };
}
