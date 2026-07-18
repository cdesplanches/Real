export interface Health {
  current: number;
  max: number;
  regen: number;
  isDead: boolean;
}

export function createHealth(max: number, regen = 0): Health {
  return {
    current: max,
    max,
    regen,
    isDead: false,
  };
}

export function takeDamage(health: Health, amount: number): Health {
  const newHealth = { ...health };
  newHealth.current = Math.max(0, newHealth.current - amount);
  newHealth.isDead = newHealth.current <= 0;
  return newHealth;
}

export function heal(health: Health, amount: number): Health {
  const newHealth = { ...health };
  newHealth.current = Math.min(newHealth.max, newHealth.current + amount);
  return newHealth;
}
