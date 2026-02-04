import React from 'react';
import { Editor } from './components/Editor';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex justify-center bg-white selection:bg-blue-100">
      <div className="w-full max-w-4xl px-12 py-16">
        <header className="mb-12 group relative">
            <div className="h-48 w-full bg-gradient-to-r from-pink-100 to-blue-100 rounded-lg mb-8 opacity-50 group-hover:opacity-100 transition-opacity duration-500 cursor-pointer">
                <div className="w-full h-full flex items-center justify-center text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Change Cover
                </div>
            </div>
            <h1 
                className="text-4xl font-bold text-gray-900 outline-none placeholder:text-gray-300" 
                contentEditable 
                suppressContentEditableWarning
                data-placeholder="Untitled"
            >
                Engineering Onboarding
            </h1>
            <div className="flex gap-4 text-gray-500 mt-4 text-sm border-b border-gray-100 pb-4">
                <span className="flex items-center gap-1">Add icon</span>
                <span className="flex items-center gap-1">Add comment</span>
            </div>
        </header>
        <Editor />
      </div>
    </div>
  );
};

export default App;