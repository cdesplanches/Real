interface EditorLayoutProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
}

export function EditorLayout({ prompt, onPromptChange }: EditorLayoutProps) {
  return (
    <div className="editor-layout">
      <div className="editor-toolbar">
        <h1>Real Engine</h1>
        <span className="version">v0.1.0</span>
      </div>
      <div className="editor-main">
        <div className="editor-sidebar">
          <div className="panel scene-hierarchy">
            <h3>Scene Hierarchy</h3>
            <p className="empty-state">No scene loaded</p>
          </div>
          <div className="panel inspector">
            <h3>Inspector</h3>
            <p className="empty-state">Select an entity</p>
          </div>
        </div>
        <div className="editor-viewport">
          <div className="viewport-placeholder">
            <p>3D Viewport</p>
            <p className="hint">Babylon.js will render here</p>
          </div>
        </div>
        <div className="editor-chat">
          <div className="chat-messages">
            <div className="chat-welcome">
              <h3>Real Engine AI</h3>
              <p>Describe your game in natural language and I will build it.</p>
              <div className="example-prompts">
                <button onClick={() => onPromptChange('Create a 3D platformer with 10 levels')}>
                  3D Platformer
                </button>
                <button onClick={() => onPromptChange('Build an extraction game, 8 players, wave-based enemies')}>
                  Extraction Game
                </button>
                <button onClick={() => onPromptChange('Make a survival game with crafting and building')}>
                  Survival Game
                </button>
              </div>
            </div>
          </div>
          <div className="chat-input">
            <textarea
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="Describe your game..."
              rows={3}
            />
            <button className="send-button" disabled={!prompt.trim()}>
              Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
