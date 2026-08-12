import { useState } from 'react';
import type { Transform, ColorComponent } from '@real-engine/core';
import { useEngineContext } from '../../engine/EngineProvider';
import { quatToEuler, eulerToQuat } from '../../utils/euler';

interface NumberRowProps {
  label: string;
  value: number;
  step?: number;
  onCommit: (value: number) => void;
}

function NumberRow({ label, value, step = 0.1, onCommit }: NumberRowProps) {
  const [draft, setDraft] = useState(String(value));

  return (
    <label className="num-row">
      <span className="num-label">{label}</span>
      <input
        type="number"
        step={step}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const v = parseFloat(draft);
          if (Number.isNaN(v)) {
            setDraft(String(value));
            return;
          }
          onCommit(v);
          setDraft(String(v));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
    </label>
  );
}

interface Vec3RowsProps {
  label: string;
  value: [number, number, number];
  step?: number;
  onCommit: (next: [number, number, number]) => void;
}

function Vec3Rows({ label, value, step, onCommit }: Vec3RowsProps) {
  const commit = (index: number, v: number) => {
    const next: [number, number, number] = [...value];
    next[index] = v;
    onCommit(next);
  };

  return (
    <div className="vec3-group">
      <span className="vec3-label">{label}</span>
      <NumberRow label="x" value={value[0]} step={step} onCommit={(v) => commit(0, v)} />
      <NumberRow label="y" value={value[1]} step={step} onCommit={(v) => commit(1, v)} />
      <NumberRow label="z" value={value[2]} step={step} onCommit={(v) => commit(2, v)} />
    </div>
  );
}

const EDITABLE: Record<string, { label: string }> = {
  Transform: { label: 'Transform' },
  Color: { label: 'Color' },
  Health: { label: 'Health' },
};

export function Inspector() {
  const { world, scene, selectedId, select, bump } = useEngineContext();

  if (selectedId === null || !world || !world.entityExists(selectedId)) {
    return (
      <div className="panel inspector">
        <h3>Inspector</h3>
        <p className="empty-state">Select an entity</p>
      </div>
    );
  }

  const id = selectedId;
  const components = world.getAllComponents(id);
  const transform = world.getComponent<Transform>(id, 'Transform');
  const color = world.getComponent<ColorComponent>(id, 'Color');
  const tags = world.getTags(id);
  const name = scene?.getName(id) ?? `entity ${id}`;

  const eulerDeg: [number, number, number] = [0, 0, 0];
  if (transform) {
    const e = quatToEuler(transform.rotation);
    eulerDeg[0] = (e[0] * 180) / Math.PI;
    eulerDeg[1] = (e[1] * 180) / Math.PI;
    eulerDeg[2] = (e[2] * 180) / Math.PI;
  }

  const commitTransform = (update: Partial<Transform>) => {
    if (!scene || !transform) return;
    scene.setTransform(id, update);
    bump();
  };

  const commitColor = (value: [number, number, number]) => {
    if (!scene) return;
    scene.setColor(id, value);
    bump();
  };

  const others = Object.entries(components).filter(([key]) => !EDITABLE[key]);

  const deleteEntity = () => {
    if (!scene) return;
    scene.removeEntity(id);
    select(null);
  };

  return (
    <div className="panel inspector">
      <h3>Inspector</h3>

      <div className="inspector-header">
        <span className="inspector-name">{name}</span>
        <span className="hierarchy-id">#{id}</span>
        <button className="delete-btn" onClick={deleteEntity} title="Delete entity">
          Delete
        </button>
      </div>
      {tags.length > 0 && (
        <div className="inspector-tags">
          {tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      {transform && (
        <div className="inspector-section">
          <h4>Transform</h4>
          <Vec3Rows
            key={`${id}:position`}
            label="Position"
            value={transform.position}
            onCommit={(position) => commitTransform({ position })}
          />
          <Vec3Rows
            key={`${id}:rotation`}
            label="Rotation (deg)"
            value={eulerDeg}
            step={1}
            onCommit={(deg) => {
              const rad: [number, number, number] = [
                (deg[0] * Math.PI) / 180,
                (deg[1] * Math.PI) / 180,
                (deg[2] * Math.PI) / 180,
              ];
              commitTransform({ rotation: eulerToQuat(rad) });
            }}
          />
          <Vec3Rows
            key={`${id}:scale`}
            label="Scale"
            value={transform.scale}
            step={0.1}
            onCommit={(scale) => commitTransform({ scale })}
          />
        </div>
      )}

      {color && (
        <div className="inspector-section">
          <h4>Color</h4>
          <Vec3Rows
            key={`${id}:color`}
            label="RGB"
            value={color.value}
            step={0.05}
            onCommit={commitColor}
          />
        </div>
      )}

      {others.length > 0 && (
        <div className="inspector-section">
          <h4>Components</h4>
          {others.map(([key, value]) => (
            <div key={key} className="comp-item">
              <span className="comp-name">{key}</span>
              <pre className="comp-json">{JSON.stringify(value)}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

