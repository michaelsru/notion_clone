import React, { useRef, useState, useCallback, useEffect } from 'react';
import { BlockProps } from '../../types';

type ResizeHandle = 'e' | 'w' | 's' | 'se' | 'sw' | null;

export const ImageBlock: React.FC<BlockProps> = ({ block, updateBlock, removeBlock, isFocused, focusNext, focusPrevious }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(block.properties.src || '');
  const [isResizing, setIsResizing] = useState<ResizeHandle>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const src = block.properties.src;
  const width = block.properties.width;
  const height = block.properties.height;

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') focusPrevious(block.id);
    if (e.key === 'ArrowDown') focusNext(block.id);
    if (e.key === 'Backspace' && !src) removeBlock(block.id);
    if (e.key === 'Escape') setIsEditing(false);
  };

  // Save URL
  const handleSaveUrl = () => {
    updateBlock(block.id, {
      properties: { ...block.properties, src: urlInput }
    });
    setIsEditing(false);
  };

  // Start resize
  const handleResizeStart = useCallback((e: React.MouseEvent, handle: ResizeHandle) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(handle);
    const rect = containerRef.current?.getBoundingClientRect();
    setStartPos({
      x: e.clientX,
      y: e.clientY,
      width: rect?.width || 400,
      height: rect?.height || 300,
    });
  }, []);

  // Handle resize movement
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startPos.x;
      const dy = e.clientY - startPos.y;

      let newWidth = startPos.width;
      let newHeight = startPos.height;

      if (isResizing.includes('e')) newWidth = startPos.width + dx;
      if (isResizing.includes('w')) newWidth = startPos.width - dx;
      if (isResizing.includes('s')) newHeight = startPos.height + dy;

      // Minimum size
      newWidth = Math.max(100, newWidth);
      newHeight = Math.max(50, newHeight);

      updateBlock(block.id, {
        properties: { ...block.properties, width: newWidth, height: newHeight }
      });
    };

    const handleMouseUp = () => {
      setIsResizing(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, startPos, block.id, block.properties, updateBlock]);

  // URL input mode (no image yet or editing)
  if (!src || isEditing) {
    return (
      <div
        className={`my-2 rounded relative ${isFocused ? 'ring-2 ring-blue-100' : ''}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div className="bg-gray-50 p-4 rounded border border-dashed border-gray-300 flex items-center gap-2">
          <span className="text-gray-400 text-sm">🖼️</span>
          <input
            autoFocus
            type="text"
            placeholder="Paste image URL..."
            className="bg-transparent border-none outline-none text-sm flex-1"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveUrl();
              if (e.key === 'Escape') setIsEditing(false);
            }}
          />
          <button
            onClick={handleSaveUrl}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add
          </button>
          {isEditing && (
            <button
              onClick={() => setIsEditing(false)}
              className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  }

  // Image display mode
  return (
    <div
      ref={containerRef}
      className={`my-2 rounded relative group ${isFocused ? 'ring-2 ring-blue-100' : ''}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{ width: width || 'auto', maxWidth: '100%' }}
    >
      <img
        src={src}
        alt="User content"
        className="rounded shadow-sm border border-gray-100 block"
        style={{
          width: '100%',
          height: height || 'auto',
          objectFit: 'cover'
        }}
        draggable={false}
      />

      {/* Toolbar (top right on hover) */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <button
          onClick={() => { setUrlInput(src); setIsEditing(true); }}
          className="p-1.5 bg-white/90 hover:bg-white rounded shadow text-xs"
          title="Edit URL"
        >
          ✏️
        </button>
        <button
          onClick={() => removeBlock(block.id)}
          className="p-1.5 bg-white/90 hover:bg-red-100 rounded shadow text-xs"
          title="Remove"
        >
          🗑️
        </button>
      </div>

      {/* Resize handles */}
      {/* Right edge */}
      <div
        className="absolute top-0 right-0 w-2 h-full cursor-e-resize opacity-0 group-hover:opacity-100 bg-blue-500/20 hover:bg-blue-500/40"
        onMouseDown={(e) => handleResizeStart(e, 'e')}
      />
      {/* Bottom edge */}
      <div
        className="absolute bottom-0 left-0 w-full h-2 cursor-s-resize opacity-0 group-hover:opacity-100 bg-blue-500/20 hover:bg-blue-500/40"
        onMouseDown={(e) => handleResizeStart(e, 's')}
      />
      {/* Bottom-right corner */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize opacity-0 group-hover:opacity-100 bg-blue-500/30 hover:bg-blue-500/50 rounded-tl"
        onMouseDown={(e) => handleResizeStart(e, 'se')}
      />
      {/* Left edge */}
      <div
        className="absolute top-0 left-0 w-2 h-full cursor-w-resize opacity-0 group-hover:opacity-100 bg-blue-500/20 hover:bg-blue-500/40"
        onMouseDown={(e) => handleResizeStart(e, 'w')}
      />
      {/* Bottom-left corner */}
      <div
        className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize opacity-0 group-hover:opacity-100 bg-blue-500/30 hover:bg-blue-500/50 rounded-tr"
        onMouseDown={(e) => handleResizeStart(e, 'sw')}
      />
    </div>
  );
};