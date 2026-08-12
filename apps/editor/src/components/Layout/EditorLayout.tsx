import { useCallback, useEffect, useRef, type FunctionComponent } from 'react';
import {
  DockviewDefaultTab,
  DockviewReact,
  themeDark,
  type DockviewApi,
  type DockviewReadyEvent,
  type IDockviewPanelHeaderProps,
  type IDockviewPanelProps,
} from 'dockview-react';
import 'dockview-react/dist/styles/dockview.css';
import { GameViewport } from '../Viewport/GameViewport';
import { SceneHierarchy } from '../Sidebar/SceneHierarchy';
import { Inspector } from '../Sidebar/Inspector';
import { ChatPanel } from '../Chat/ChatPanel';

interface EditorLayoutProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
}

interface ChatParams {
  prompt: string;
  onPromptChange: (prompt: string) => void;
}

const components: Record<string, FunctionComponent<IDockviewPanelProps>> = {
  viewport: () => <GameViewport />,
  hierarchy: () => <SceneHierarchy />,
  inspector: () => <Inspector />,
  chat: (props) => {
    const { prompt, onPromptChange } = (props.params ?? {}) as Partial<ChatParams>;
    return (
      <ChatPanel prompt={prompt ?? ''} onPromptChange={onPromptChange ?? (() => {})} />
    );
  },
};

const tabComponents: Record<string, FunctionComponent<IDockviewPanelHeaderProps>> = {
  'no-close': (props) => <DockviewDefaultTab {...props} hideClose />,
};

export function EditorLayout({ prompt, onPromptChange }: EditorLayoutProps) {
  const apiRef = useRef<DockviewApi | null>(null);
  const promptRef = useRef(prompt);
  const onPromptChangeRef = useRef(onPromptChange);
  promptRef.current = prompt;
  onPromptChangeRef.current = onPromptChange;

  const onReady = useCallback((event: DockviewReadyEvent) => {
    const { api } = event;
    apiRef.current = api;
    if (api.getPanel('viewport')) return;

    api.addPanel({
      id: 'viewport',
      component: 'viewport',
      tabComponent: 'no-close',
      renderer: 'always',
    });
    api.addPanel({
      id: 'hierarchy',
      component: 'hierarchy',
      title: 'Scene Hierarchy',
      position: { direction: 'left', referencePanel: 'viewport' },
      initialWidth: 300,
    });
    api.addPanel({
      id: 'inspector',
      component: 'inspector',
      title: 'Inspector',
      position: { direction: 'below', referencePanel: 'hierarchy' },
    });
    api.addPanel({
      id: 'chat',
      component: 'chat',
      title: 'Chat',
      renderer: 'always',
      params: { prompt: promptRef.current, onPromptChange: onPromptChangeRef.current },
      position: { direction: 'right', referencePanel: 'viewport' },
      initialWidth: 350,
    });
  }, []);

  useEffect(() => {
    apiRef.current?.getPanel('chat')?.api.updateParameters({ prompt });
  }, [prompt]);

  return (
    <div className="editor-layout">
      <div className="editor-toolbar">
        <h1>Real Engine</h1>
        <span className="version">v0.1.0 — Phase 1</span>
      </div>
      <div className="editor-main">
        <DockviewReact
          className="editor-dock"
          theme={themeDark}
          components={components}
          tabComponents={tabComponents}
          onReady={onReady}
        />
      </div>
    </div>
  );
}
