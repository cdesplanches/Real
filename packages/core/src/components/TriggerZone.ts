export interface TriggerZone {
  radius: number;
  isActive: boolean;
  entityIdsInside: number[];
}

export function createTriggerZone(radius: number): TriggerZone {
  return {
    radius,
    isActive: true,
    entityIdsInside: [],
  };
}
