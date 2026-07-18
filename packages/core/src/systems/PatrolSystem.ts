import type { SystemFn } from '../ecs/World';
import type { Patrol } from '../components/Patrol';
import type { Transform } from '../components/Transform';

export const patrolSystem: SystemFn = (world, dt) => {
  const entities = world.query(['Patrol', 'Transform', 'AI_BehaviorTree']);

  for (const entityId of entities) {
    const patrol = world.getComponent<Patrol>(entityId, 'Patrol');
    const transform = world.getComponent<Transform>(entityId, 'Transform');
    if (!patrol || !transform || patrol.waypoints.length === 0) continue;

    const waypoint = patrol.waypoints[patrol.currentWaypoint];
    const dx = waypoint.position[0] - transform.position[0];
    const dy = waypoint.position[1] - transform.position[1];
    const dz = waypoint.position[2] - transform.position[2];
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance < 0.5) {
      const nextWaypoint = patrol.isLooping
        ? (patrol.currentWaypoint + 1) % patrol.waypoints.length
        : Math.min(patrol.currentWaypoint + 1, patrol.waypoints.length - 1);

      world.addComponent(entityId, 'Patrol', {
        ...patrol,
        currentWaypoint: nextWaypoint,
      });
    } else {
      const speed = 5;
      const nx = dx / distance;
      const ny = dy / distance;
      const nz = dz / distance;

      world.addComponent(entityId, 'Transform', {
        ...transform,
        position: [
          transform.position[0] + nx * speed * dt,
          transform.position[1] + ny * speed * dt,
          transform.position[2] + nz * speed * dt,
        ],
      });
    }
  }
};
