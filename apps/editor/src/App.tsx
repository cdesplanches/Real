import { useState } from 'react';
import { EditorLayout } from './components/Layout/EditorLayout';

export function App() {
  const [prompt, setPrompt] = useState('');

  return (
    <div className="app">
      <EditorLayout prompt={prompt} onPromptChange={setPrompt} />
    </div>
  );
}
