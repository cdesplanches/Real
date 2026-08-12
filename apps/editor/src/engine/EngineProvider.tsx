import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  World,
  spawnCubeDemo,
  type EntityId,
} from '@real-engine/core';
import { RealEngine, type GizmoMode, type GizmoDragData } from '@real-engine/renderer';
import { PhysicsWorld, createPhysicsSystem, syncEntitiesToPhysics } from '@real-engine/physics';
import { SceneController } from '../scene/SceneController';

export interface EngineState {
  fps: number;
  entityCount: number;
  isRunning: boolean;
  isReady: boolean;
  status: string;
  revision: number;
}

interface EngineContextValue {
  state: EngineState;
  scene: SceneController | null;
  world: World | null;
  engine: RealEngine | null;
  physics: PhysicsWorld | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  registerCanvas: (canvas: HTMLCanvasElement) => void;
  selectedId: EntityId | null;
  select: (id: EntityId | null) => void;
  gizmoMode: GizmoMode;
  setGizmoMode: (mode: GizmoMode) => void;
  spawnDemo: (count?: number) => void;
  clearScene: () => void;
  start: () => void;
  stop: () => void;
  bump: () => void;
}

const EngineContext = createContext<EngineContextValue | null>(null);

export function EngineProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RealEngine | null>(null);
  const worldRef = useRef<World | null>(null);
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const sceneRef = useRef<SceneController | null>(null);

  const [state, setState] = useState<EngineState>({
    fps: 0,
    entityCount: 0,
    isRunning: false,
    isReady: false,
    status: 'Initializing...',
    revision: 0,
  });
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [selectedId, setSelectedId] = useState<EntityId | null>(null);
  const [gizmoMode, setGizmoMode] = useState<GizmoMode>('translate');
  const highlightedRef = useRef<EntityId | null>(null);

  useEffect(() => {
    const meshManager = engineRef.current?.getMeshManager();
    if (!meshManager) return;
    if (highlightedRef.current !== null && highlightedRef.current !== selectedId) {
      meshManager.setHighlight(highlightedRef.current, false);
    }
    if (selectedId !== null) {
      meshManager.setHighlight(selectedId, true);
    }
    highlightedRef.current = selectedId;
  }, [selectedId, state.revision]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setGizmoTarget(selectedId);
    engine.setGizmoMode(gizmoMode);
  }, [selectedId, gizmoMode]);

  const bump = useCallback(() => {
    setState((s) => ({ ...s, revision: s.revision + 1 }));
  }, []);

  const select = useCallback((id: EntityId | null) => {
    setSelectedId(id);
    setState((s) => ({ ...s, revision: s.revision + 1 }));
  }, []);

  const registerCanvas = useCallback((canvas: HTMLCanvasElement) => {
    setCanvasEl(canvas);
  }, []);

  useEffect(() => {
    const canvas = canvasEl;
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

      const engine = new RealEngine({ canvas: canvas as HTMLCanvasElement, antialias: true });
      const world = new World();
      const scene = new SceneController(world, engine.getMeshManager(), physics);

      world.addSystem(createPhysicsSystem(physics));
      engine.setWorld(world);

      engine.onFps((fps) => {
        setState((s) => ({
          ...s,
          fps,
          entityCount: world.getEntityCount(),
        }));
      });

      engine.onPick((entityId) => {
        setSelectedId(entityId);
        setState((s) => ({ ...s, revision: s.revision + 1 }));
      });

      engine.onGizmoDrag((data: GizmoDragData) => {
        const world = worldRef.current;
        const physics = physicsRef.current;
        if (!world) return;
        const transform = world.getComponent<{
          position: [number, number, number];
          rotation: [number, number, number, number];
          scale: [number, number, number];
        }>(data.entityId, 'Transform');
        if (!transform) return;
        world.addComponent(data.entityId, 'Transform', {
          position: data.position,
          rotation: data.rotation,
          scale: data.scale,
        });
        physics?.setBodyTransform(data.entityId, {
          position: data.position,
          rotation: data.rotation,
          scale: data.scale,
        });
      });

      engineRef.current = engine;
      worldRef.current = world;
      sceneRef.current = scene;

      const onResize = () => engine.resize();
      window.addEventListener('resize', onResize);

      setState((s) => ({
        ...s,
        isReady: true,
        status: 'Ready — click "Spawn Demo" to start',
      }));

      return () => window.removeEventListener('resize', onResize);
    }

    let cleanup: (() => void) | undefined;
    init()
      .then((fn) => {
        cleanup = fn;
      })
      .catch((err) => {
        console.error(err);
        setState((s) => ({ ...s, status: `Error: ${err.message}` }));
      });

    return () => {
      disposed = true;
      cleanup?.();
      engineRef.current?.dispose();
      physicsRef.current?.dispose();
      worldRef.current?.clear();
      engineRef.current = null;
      worldRef.current = null;
      physicsRef.current = null;
      sceneRef.current = null;
    };
  }, [canvasEl]);

  const spawnDemo = useCallback((count = 1000) => {
    const world = worldRef.current;
    const engine = engineRef.current;
    const physics = physicsRef.current;
    const scene = sceneRef.current;
    if (!world || !engine || !physics || !scene) return;

    scene.clear();
    world.addSystem(createPhysicsSystem(physics));
    engine.setWorld(world);

    setState((s) => ({ ...s, status: `Spawning ${count} cubes...` }));

    const entityIds = spawnCubeDemo(world, { count });
    for (const id of entityIds) {
      scene.materializeEntity(id);
    }
    syncEntitiesToPhysics(world, physics);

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

    setSelectedId(null);
    setState((s) => ({
      ...s,
      isRunning: true,
      entityCount: world.getEntityCount(),
      revision: s.revision + 1,
      status: `Running — ${count} cubes with Rapier physics`,
    }));
  }, []);

  const clearScene = useCallback(() => {
    const world = worldRef.current;
    const engine = engineRef.current;
    const physics = physicsRef.current;
    const scene = sceneRef.current;
    if (!world || !engine || !physics || !scene) return;

    scene.clear();
    world.addSystem(createPhysicsSystem(physics));
    engine.setWorld(world);

    setSelectedId(null);
    setState((s) => ({
      ...s,
      isRunning: false,
      entityCount: 0,
      revision: s.revision + 1,
      status: 'Scene cleared',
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

  return (
    <EngineContext.Provider
      value={{
        state,
        scene: sceneRef.current,
        world: worldRef.current,
        engine: engineRef.current,
        physics: physicsRef.current,
        canvasRef,
        registerCanvas,
        selectedId,
        select,
        gizmoMode,
        setGizmoMode,
        spawnDemo,
        clearScene,
        start,
        stop,
        bump,
      }}
    >
      {children}
    </EngineContext.Provider>
  );
}

export function useEngineContext(): EngineContextValue {
  const ctx = useContext(EngineContext);
  if (!ctx) throw new Error('useEngineContext must be used within EngineProvider');
  return ctx;
}
