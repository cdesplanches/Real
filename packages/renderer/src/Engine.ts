import { Engine as BabylonEngine, Scene as BabylonScene, Vector3, HemisphericLight, ArcRotateCamera } from '@babylonjs/core';
import type { World, SystemFn } from '@real-engine/core';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  antialias?: boolean;
  width?: number;
  height?: number;
}

export class RealEngine {
  private engine: BabylonEngine;
  private scene: BabylonScene;
  private camera: ArcRotateCamera;
  private world: World | null = null;
  private isRunning = false;
  private updateSystem: SystemFn | null = null;

  constructor(options: EngineOptions) {
    this.engine = new BabylonEngine(options.canvas, options.antialias ?? true);
    this.scene = new BabylonScene(this.engine);

    this.camera = new ArcRotateCamera('camera', -Math.PI / 2, Math.PI / 3, 15, Vector3.Zero(), this.scene);
    this.camera.attachControl(options.canvas, true);

    const light = new HemisphericLight('light', new Vector3(0, 1, 0), this.scene);
    light.intensity = 0.7;

    let lastTime = performance.now();

    this.engine.runRenderLoop(() => {
      if (!this.isRunning) return;

      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (this.world && this.updateSystem) {
        this.updateSystem(this.world, dt);
      }

      this.scene.render();
    });
  }

  setWorld(world: World): void {
    this.world = world;
  }

  setUpdateSystem(system: SystemFn): void {
    this.updateSystem = system;
  }

  getScene(): BabylonScene {
    return this.scene;
  }

  getEngine(): BabylonEngine {
    return this.engine;
  }

  start(): void {
    this.isRunning = true;
  }

  stop(): void {
    this.isRunning = false;
  }

  resize(): void {
    this.engine.resize();
  }

  dispose(): void {
    this.isRunning = false;
    this.scene.dispose();
    this.engine.dispose();
  }
}
