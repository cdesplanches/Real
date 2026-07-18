import { useEffect, useRef, useState, useCallback } from 'react';
import {
  World,
  spawnCubeDemo,
} from '@real-engine/core';
import { RealEngine } from '@real-engine/renderer';
import {
  PhysicsWorld,
  createPhysicsSystem,
  syncEntitiesToPhysics,
} from '@real-engine/physics';

export interface EngineState {
  fps: number;
  entityCount: number;
  isRunning: boolean;
  isReady: boolean;
  status: string;
}

export function useEngine(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const engineRef = useRef<RealEngine | null>(null);
  const worldRef = useRef<World | null>(null);
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const [state, setState] = useState<EngineState>({
    fps: 0,
    entityCount: 0,
    isRunning: false,
    isReady: false,
    status: 'Initializing...',
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;

    async function init() {
      setState((s) => ({ ...s, status: 'Loading physics...' }));

      const physics = new PhysicsWorld({ gravity: [0, -9.81, 0] });
      await physics.init();
      if (disposed) {
        physics.dispose();
        return;
      }
      physicsRef.current = physics;

      setState((s) => ({ ...s, status: 'Creating engine...' }));

      const engine = new RealEngine({ canvas: canvas!, antialias: true });
      const world = new World();

      engine.setWorld(world);
      world.addSystem(createPhysicsSystem(physics));

      engine.onFps((fps) => {
        setState((s) => ({
          ...s,
          fps,
          entityCount: world.getEntityCount(),
        }));
      });

      engineRef.current = engine;
      worldRef.current = world;

      // Handle resize
      const onResize = () => engine.resize();
      window.addEventListener('resize', onResize);

      // Cleanup registration
      (engine as unknown as { _cleanup: () => void })._cleanup = () => {
        window.removeEventListener('resize', onResize);
      };

      setState((s) => ({
        ...s,
        isReady: true,
        status: 'Ready — click "Spawn Demo" to start',
      }));
    }

    init().catch((err) => {
      console.error(err);
      setState((s) => ({ ...s, status: `Error: ${err.message}` }));
    });

    return () => {
      disposed = true;
      const eng = engineRef.current as unknown as { _cleanup?: () => void } | null;
      eng?._cleanup?.();
      engineRef.current?.dispose();
      physicsRef.current?.dispose();
      worldRef.current?.clear();
      engineRef.current = null;
      worldRef.current = null;
      physicsRef.current = null;
    };
  }, [canvasRef]);

  const spawnDemo = useCallback((count = 1000) => {
    const world = worldRef.current;
    const engine = engineRef.current;
    const physics = physicsRef.current;
    if (!world || !engine || !physics) return;

    // Clear previous entities from physics + meshes
    for (const id of world.getAllEntities()) {
      engine.getMeshManager().removeMesh(id);
      physics.removeBody(id);
    }
    // Clear ECS but keep engine hooks via setWorld
    world.clear();
    world.addSystem(createPhysicsSystem(physics));
    engine.setWorld(world);

    setState((s) => ({ ...s, status: `Spawning ${count} cubes...` }));

    const entityIds = spawnCubeDemo(world, { count });

    // Create Babylon meshes for each entity
    const meshManager = engine.getMeshManager();
    for (const id of entityIds) {
      const meshRef = world.getComponent<{ modelId: string }>(id, 'MeshRef');
      const transform = world.getComponent<{
        position: [number, number, number];
        scale: [number, number, number];
      }>(id, 'Transform');
      if (!meshRef || !transform) continue;

      if (meshRef.modelId === 'ground') {
        meshManager.createMesh(id, {
          primitive: 'ground',
          size: 1,
          color: [0.2, 0.25, 0.3],
        });
      } else {
        const hue = Math.random();
        const color = hslToRgb(hue, 0.7, 0.55);
        // Unit box — scale comes from Transform
        meshManager.createMesh(id, {
          primitive: 'box',
          size: 1,
          color,
        });
      }

      const fullTransform = world.getComponent<{
        position: [number, number, number];
        rotation: [number, number, number, number];
        scale: [number, number, number];
      }>(id, 'Transform')!;

      meshManager.syncTransform(
        id,
        fullTransform.position,
        fullTransform.rotation,
        fullTransform.scale,
      );
    }

    // Sync to physics
    syncEntitiesToPhysics(world, physics);

    // Give cubes a slight random impulse for chaos
    for (const id of entityIds) {
      if (world.hasTag(id, 'dynamic')) {
        physics.setLinearVelocity(id, [
          (Math.random() - 0.5) * 2,
          0,
          (Math.random() - 0.5) * 2,
        ]);
      }
    }

    if (!engine.isStarted()) {
      engine.start();
    }

    setState((s) => ({
      ...s,
      isRunning: true,
      entityCount: world.getEntityCount(),
      status: `Running — ${count} cubes with Rapier physics`,
    }));
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.stop();
    setState((s) => ({ ...s, isRunning: false, status: 'Stopped' }));
  }, []);

  const start = useCallback(() => {
    engineRef.current?.start();
    setState((s) => ({ ...s, isRunning: true, status: 'Running' }));
  }, []);

  return { state, spawnDemo, start, stop };
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return [f(0), f(8), f(4)];
}
