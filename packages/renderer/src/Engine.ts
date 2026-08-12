import {
  Engine as BabylonEngine,
  Scene as BabylonScene,
  Vector3,
  HemisphericLight,
  ArcRotateCamera,
  Color4,
  DirectionalLight,
  ShadowGenerator,
} from '@babylonjs/core';
import { GizmoManager } from '@babylonjs/core/Gizmos/gizmoManager';
import type { World } from '@real-engine/core';
import { MeshManager } from './MeshManager';
import { createRenderSystem } from './RenderSystem';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  antialias?: boolean;
  adaptToDeviceRatio?: boolean;
}

export type GizmoMode = 'translate' | 'rotate' | 'scale';

export interface GizmoDragData {
  entityId: number;
  position: [number, number, number];
  rotation: [number, number, number, number];
  scale: [number, number, number];
}

export class RealEngine {
  private engine: BabylonEngine;
  private scene: BabylonScene;
  private camera: ArcRotateCamera;
  private canvas: HTMLCanvasElement;
  private world: World | null = null;
  private isRunning = false;
  private meshManager: MeshManager;
  private lastTime = 0;
  private fps = 0;
  private frameCount = 0;
  private fpsTimer = 0;
  private onFpsUpdate: ((fps: number) => void) | null = null;
  private onPickUpdate: ((entityId: number | null) => void) | null = null;
  private onGizmoDragUpdate: ((data: GizmoDragData) => void) | null = null;
  private pointerDown: { x: number; y: number } | null = null;
  private gizmoManager: GizmoManager;
  private gizmoTargetId: number | null = null;
  private dragHooksBound = { translate: false, rotate: false, scale: false };

  constructor(options: EngineOptions) {
    this.engine = new BabylonEngine(options.canvas, options.antialias ?? true, {
      adaptToDeviceRatio: options.adaptToDeviceRatio ?? true,
      preserveDrawingBuffer: true,
      stencil: true,
    });

    this.scene = new BabylonScene(this.engine);
    this.scene.clearColor = new Color4(0.08, 0.08, 0.14, 1);

    this.camera = new ArcRotateCamera(
      'camera',
      -Math.PI / 2,
      Math.PI / 3.5,
      40,
      new Vector3(0, 5, 0),
      this.scene,
    );
    this.camera.attachControl(options.canvas, true);
    this.camera.lowerRadiusLimit = 5;
    this.camera.upperRadiusLimit = 120;
    this.camera.wheelPrecision = 20;

    const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.6;

    const dir = new DirectionalLight('dir', new Vector3(-0.5, -1, -0.3), this.scene);
    dir.position = new Vector3(20, 40, 20);
    dir.intensity = 0.8;

    const shadows = new ShadowGenerator(1024, dir);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 32;

    this.meshManager = new MeshManager(this.scene);

    this.gizmoManager = new GizmoManager(this.scene);
    this.gizmoManager.usePointerToAttachGizmos = false;
    this.gizmoManager.positionGizmoEnabled = true;

    this.canvas = options.canvas;
    options.canvas.addEventListener('pointerdown', this.handlePointerDown);
    options.canvas.addEventListener('pointerup', this.handlePointerUp);

    this.engine.runRenderLoop(() => this.tick());
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDown = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.pointerDown) return;
    const dx = e.clientX - this.pointerDown.x;
    const dy = e.clientY - this.pointerDown.y;
    this.pointerDown = null;
    if (Math.hypot(dx, dy) > 4) return;
    if (this.gizmoManager.isHovered || this.gizmoManager.isDragging) return;

    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pickInfo = this.scene.pick(x, y);
    const pickedMesh = pickInfo?.pickedMesh;
    const entityId =
      pickInfo?.hit && pickedMesh
        ? this.meshManager.getEntityIdByMesh(pickedMesh)
        : undefined;
    this.onPickUpdate?.(entityId ?? null);
  };

  private tick(): void {
    if (!this.isRunning) {
      this.scene.render();
      return;
    }

    const now = performance.now();
    if (this.lastTime === 0) this.lastTime = now;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.frameCount++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
      this.onFpsUpdate?.(this.fps);
    }

    if (this.world) {
      this.world.update(dt);
    }

    this.scene.render();
  }

  private destroyHandler = (data: unknown) => {
    const { entityId } = data as { entityId: number };
    this.meshManager.removeMesh(entityId);
  };

  setWorld(world: World): void {
    if (this.world) {
      this.world.off('entityDestroyed', this.destroyHandler);
    }
    this.world = world;
    world.addSystem(createRenderSystem(this.meshManager));
    world.on('entityDestroyed', this.destroyHandler);
  }

  getMeshManager(): MeshManager {
    return this.meshManager;
  }

  getScene(): BabylonScene {
    return this.scene;
  }

  getEngine(): BabylonEngine {
    return this.engine;
  }

  getCamera(): ArcRotateCamera {
    return this.camera;
  }

  getFps(): number {
    return this.fps;
  }

  onFps(callback: (fps: number) => void): void {
    this.onFpsUpdate = callback;
  }

  onPick(callback: (entityId: number | null) => void): void {
    this.onPickUpdate = callback;
  }

  onGizmoDrag(callback: (data: GizmoDragData) => void): void {
    this.onGizmoDragUpdate = callback;
  }

  setGizmoMode(mode: GizmoMode): void {
    this.gizmoManager.positionGizmoEnabled = mode === 'translate';
    this.gizmoManager.rotationGizmoEnabled = mode === 'rotate';
    this.gizmoManager.scaleGizmoEnabled = mode === 'scale';
    this.bindDragHooks();
    this.attachGizmoToTarget();
  }

  setGizmoTarget(entityId: number | null): void {
    this.gizmoTargetId = entityId;
    this.attachGizmoToTarget();
  }

  private attachGizmoToTarget(): void {
    if (this.gizmoTargetId === null) {
      this.gizmoManager.attachToMesh(null);
      return;
    }
    const mesh = this.meshManager.getMesh(this.gizmoTargetId) ?? null;
    this.gizmoManager.attachToMesh(mesh);
  }

  private bindDragHooks(): void {
    const gizmos = this.gizmoManager.gizmos;
    if (!this.dragHooksBound.translate && gizmos.positionGizmo) {
      gizmos.positionGizmo.onDragObservable.add(() => this.emitGizmoDrag());
      this.dragHooksBound.translate = true;
    }
    if (!this.dragHooksBound.rotate && gizmos.rotationGizmo) {
      gizmos.rotationGizmo.onDragObservable.add(() => this.emitGizmoDrag());
      this.dragHooksBound.rotate = true;
    }
    if (!this.dragHooksBound.scale && gizmos.scaleGizmo) {
      gizmos.scaleGizmo.onDragObservable.add(() => this.emitGizmoDrag());
      this.dragHooksBound.scale = true;
    }
  }

  private emitGizmoDrag(): void {
    if (!this.onGizmoDragUpdate) return;
    const mesh = this.gizmoManager.attachedMesh;
    if (!mesh) return;
    const entityId = this.meshManager.getEntityIdByMesh(mesh);
    if (entityId === undefined) return;

    const rotation: [number, number, number, number] = mesh.rotationQuaternion
      ? [mesh.rotationQuaternion.x, mesh.rotationQuaternion.y, mesh.rotationQuaternion.z, mesh.rotationQuaternion.w]
      : [0, 0, 0, 1];

    this.onGizmoDragUpdate({
      entityId,
      position: [mesh.position.x, mesh.position.y, mesh.position.z],
      rotation,
      scale: [mesh.scaling.x, mesh.scaling.y, mesh.scaling.z],
    });
  }

  start(): void {
    this.isRunning = true;
    this.lastTime = performance.now();
  }

  stop(): void {
    this.isRunning = false;
  }

  isStarted(): boolean {
    return this.isRunning;
  }

  resize(): void {
    this.engine.resize();
  }

  dispose(): void {
    this.isRunning = false;
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.gizmoManager.dispose();
    this.meshManager.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}
