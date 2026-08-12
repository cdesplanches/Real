import { useEffect, useRef } from 'react';
import { useEngineContext } from '../../engine/EngineProvider';
import type { GizmoMode } from '@real-engine/renderer';

const GIZMO_MODES: { mode: GizmoMode; label: string }[] = [
  { mode: 'translate', label: 'Move' },
  { mode: 'rotate', label: 'Rotate' },
  { mode: 'scale', label: 'Scale' },
];

export function GameViewport() {
  const {
    state,
    engine,
    canvasRef,
    registerCanvas,
    spawnDemo,
    start,
    stop,
    clearScene,
    gizmoMode,
    setGizmoMode,
  } = useEngineContext();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (canvasRef.current) registerCanvas(canvasRef.current);
  }, [canvasRef, registerCanvas]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => engine?.resize());
    observer.observe(el);
    return () => observer.disconnect();
  }, [engine]);

  return (
    <div ref={containerRef} className="game-viewport">
      <canvas ref={canvasRef} className="viewport-canvas" />

      {!state.isReady && (
        <div className="viewport-loading">
          <div className="spinner" />
          <p>{state.status}</p>
        </div>
      )}

      <div className="viewport-overlay">
        <div className="viewport-stats">
          <span className={state.fps >= 55 ? 'fps-good' : state.fps >= 30 ? 'fps-ok' : 'fps-bad'}>
            {state.fps} FPS
          </span>
          <span>{state.entityCount} entities</span>
          <span className="status-text">{state.status}</span>
        </div>

        <div className="viewport-controls">
          <div className="gizmo-tools">
            {GIZMO_MODES.map(({ mode, label }) => (
              <button
                key={mode}
                onClick={() => setGizmoMode(mode)}
                className={`gizmo-btn${gizmoMode === mode ? ' active' : ''}`}
                title={`${label} gizmo`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => spawnDemo(100)}
            disabled={!state.isReady}
            className="ctrl-btn"
          >
            100 Cubes
          </button>
          <button
            onClick={() => spawnDemo(500)}
            disabled={!state.isReady}
            className="ctrl-btn"
          >
            500 Cubes
          </button>
          <button
            onClick={() => spawnDemo(1000)}
            disabled={!state.isReady}
            className="ctrl-btn ctrl-btn-primary"
          >
            1000 Cubes
          </button>
          <button onClick={clearScene} disabled={!state.isReady} className="ctrl-btn">
            Clear
          </button>
          {state.isRunning ? (
            <button onClick={stop} className="ctrl-btn">
              Pause
            </button>
          ) : (
            <button onClick={start} disabled={!state.isReady} className="ctrl-btn">
              Play
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
