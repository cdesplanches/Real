import { useState } from 'react';
import { EngineProvider } from './engine/EngineProvider';
import { EditorLayout } from './components/Layout/EditorLayout';

export function App() {
  const [prompt, setPrompt] = useState('');

  return (
    <EngineProvider>
      <div className="app">
        <EditorLayout prompt={prompt} onPromptChange={setPrompt} />
      </div>
    </EngineProvider>
  );
}
