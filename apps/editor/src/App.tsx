import { useCallback, useState } from 'react';
import { EngineProvider } from './engine/EngineProvider';
import { EditorLayout } from './components/Layout/EditorLayout';

export function App() {
  const [prompt, setPrompt] = useState('');
  const handlePromptChange = useCallback((next: string) => setPrompt(next), []);

  return (
    <EngineProvider>
      <div className="app">
        <EditorLayout prompt={prompt} onPromptChange={handlePromptChange} />
      </div>
    </EngineProvider>
  );
}
