import { useRef } from 'react';
import { useEngine } from '../../hooks/useEngine';

export function GameViewport() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state, spawnDemo, start, stop } = useEngine(canvasRef);

  return (
    <div className="game-viewport">
      <canvas ref={canvasRef} className="viewport-canvas" />

      <div className="viewport-overlay">
        <div className="viewport-stats">
          <span className={state.fps >= 55 ? 'fps-good' : state.fps >= 30 ? 'fps-ok' : 'fps-bad'}>
            {state.fps} FPS
          </span>
          <span>{state.entityCount} entities</span>
          <span className="status-text">{state.status}</span>
        </div>

        <div className="viewport-controls">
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
