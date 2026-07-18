import type { Vec3 } from '@real-engine/types';

export interface Waypoint {
  position: Vec3;
  waitTime: number;
}

export interface Patrol {
  waypoints: Waypoint[];
  currentWaypoint: number;
  isLooping: boolean;
}

export function createPatrol(waypoints: Waypoint[], isLooping = true): Patrol {
  return {
    waypoints,
    currentWaypoint: 0,
    isLooping,
  };
}
