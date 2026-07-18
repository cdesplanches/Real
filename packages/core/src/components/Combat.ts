export interface Combat {
  damage: number;
  range: number;
  attackSpeed: number;
  attackTimer: number;
  targetId: number | null;
}

export function createCombat(damage: number, range: number, attackSpeed: number): Combat {
  return {
    damage,
    range,
    attackSpeed,
    attackTimer: 0,
    targetId: null,
  };
}
