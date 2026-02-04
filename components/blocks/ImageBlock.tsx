import React, { useRef } from 'react';
import { BlockProps } from '../../types';

export const ImageBlock: React.FC<BlockProps> = ({ block, updateBlock, removeBlock, isFocused, focusNext, focusPrevious }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateBlock(block.id, {
        properties: { ...block.properties, src: e.target.value }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowUp') focusPrevious(block.id);
      if (e.key === 'ArrowDown') focusNext(block.id);
      if (e.key === 'Backspace' && !block.properties.src) removeBlock(block.id);
  }

  const src = block.properties.src;

  return (
    <div 
        className={`my-2 rounded relative group ${isFocused ? 'ring-2 ring-blue-100' : ''}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
    >
      {src ? (
        <>
            <img 
                src={src} 
                alt="User content" 
                className="max-w-full rounded shadow-sm border border-gray-100 block" 
            />
             {/* Caption */}
             <div className="text-xs text-gray-500 mt-1 text-center font-mono">
                {block.content || "Add a caption..."}
             </div>
        </>
      ) : (
        <div className="bg-gray-50 p-4 rounded border border-dashed border-gray-300 flex items-center gap-2">
            <span className="text-gray-400 text-sm">🖼️</span>
            <input 
                ref={inputRef}
                autoFocus={isFocused}
                type="text" 
                placeholder="Paste image URL..." 
                className="bg-transparent border-none outline-none text-sm w-full"
                onChange={handleUrlChange}
            />
        </div>
      )}
    </div>
  );
};