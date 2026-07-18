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
import type { World } from '@real-engine/core';
import { MeshManager } from './MeshManager';
import { createRenderSystem } from './RenderSystem';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  antialias?: boolean;
  adaptToDeviceRatio?: boolean;
}

export class RealEngine {
  private engine: BabylonEngine;
  private scene: BabylonScene;
  private camera: ArcRotateCamera;
  private world: World | null = null;
  private isRunning = false;
  private meshManager: MeshManager;
  private lastTime = 0;
  private fps = 0;
  private frameCount = 0;
  private fpsTimer = 0;
  private onFpsUpdate: ((fps: number) => void) | null = null;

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

    this.engine.runRenderLoop(() => this.tick());
  }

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
    this.meshManager.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}
