interface ChatPanelProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
}

export function ChatPanel({ prompt, onPromptChange }: ChatPanelProps) {
  return (
    <div className="chat-panel">
      <div className="chat-messages">
        <div className="chat-welcome">
          <h3>Real Engine AI</h3>
          <p>Describe your game in natural language and I will build it.</p>
          <p className="hint-phase">Phase 1: ECS + Babylon.js + Rapier physics</p>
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
          placeholder="Describe your game... (AI agents coming in Phase 5)"
          rows={3}
        />
        <button className="send-button" disabled>
          Generate (Phase 5)
        </button>
      </div>
    </div>
  );
}
