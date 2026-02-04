import React from 'react';

interface BlockWrapperProps {
  children: React.ReactNode;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}

export const BlockWrapper: React.FC<BlockWrapperProps> = ({ children }) => {
  return (
    <div className="group flex items-start -ml-8 py-[2px]">
      {/* Gutter / Handle */}
      <div className="w-8 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-grab select-none transition-opacity">
        <svg viewBox="0 0 24 24" width="16" height="16" className="text-gray-400 hover:bg-gray-100 rounded">
            <path fill="currentColor" d="M8.5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-2 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0Zm9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-2 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0Z"/>
            <path fill="currentColor" d="M8.5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-2 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0Zm9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-2 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0Z"/>
        </svg>
        <div className="ml-1 text-gray-300 hover:text-gray-500 cursor-pointer">+</div>
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0 relative">
        {children}
      </div>
    </div>
  );
};