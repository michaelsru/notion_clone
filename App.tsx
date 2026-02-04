import React from 'react';
import { Editor } from './components/Editor';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex justify-center bg-white selection:bg-blue-100">
      <div className="w-full max-w-4xl px-12 py-16">
        <header className="mb-12 group relative">
          <div className="h-48 w-full bg-gradient-to-r from-pink-100 to-blue-100 rounded-lg mb-8">
          </div>
          <h1
            className="text-4xl font-bold text-gray-900 outline-none placeholder:text-gray-300"
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Untitled"
          >
            Engineering Onboarding - Michael Ru
          </h1>
        </header>
        <Editor />
      </div>
    </div>
  );
};

export default App;