export interface Velocity {
  linear: [number, number, number];
  angular: [number, number, number];
}

export function createVelocity(): Velocity {
  return {
    linear: [0, 0, 0],
    angular: [0, 0, 0],
  };
}
