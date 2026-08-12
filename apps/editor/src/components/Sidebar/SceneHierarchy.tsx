import { useEngineContext } from '../../engine/EngineProvider';
import type { EntityId } from '@real-engine/core';

export function SceneHierarchy() {
  const { world, scene, selectedId, select } = useEngineContext();

  const ids: EntityId[] = world?.getAllEntities() ?? [];

  return (
    <div className="panel scene-hierarchy">
      <h3>Scene Hierarchy</h3>
      {ids.length === 0 ? (
        <p className="empty-state">Spawn a demo to see entities</p>
      ) : (
        <ul className="hierarchy-list">
          {ids.map((id) => (
            <li
              key={id}
              className={`hierarchy-item${selectedId === id ? ' selected' : ''}`}
              onClick={() => select(selectedId === id ? null : id)}
            >
              <span className="hierarchy-name">
                {scene?.getName(id) ?? `entity ${id}`}
                <span className="hierarchy-id">#{id}</span>
              </span>
              <span className="hierarchy-tags">
                {(world?.getTags(id) ?? []).map((tag) => (
                  <span key={tag} className="tag-chip">
                    {tag}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
