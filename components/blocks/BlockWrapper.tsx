import React, { forwardRef, useState } from 'react';
import { DraggableAttributes } from '@dnd-kit/core';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { BlockType } from '../../types';

interface BlockWrapperProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  attributes?: DraggableAttributes;
  listeners?: SyntheticListenerMap;
  isDragging?: boolean;
  onAddBlock?: (type: BlockType) => void;
}

const BLOCK_OPTIONS: { type: BlockType; label: string; icon: string }[] = [
  { type: 'text', label: 'Text', icon: '📝' },
  { type: 'h1', label: 'Heading 1', icon: '𝗛₁' },
  { type: 'h2', label: 'Heading 2', icon: '𝗛₂' },
  { type: 'h3', label: 'Heading 3', icon: '𝗛₃' },
  { type: 'bullet', label: 'Bulleted List', icon: '•' },
  { type: 'todo', label: 'To-do', icon: '☑️' },
  { type: 'image', label: 'Image', icon: '🖼️' },
  { type: 'divider', label: 'Divider', icon: '—' },
];

export const BlockWrapper = forwardRef<HTMLDivElement, BlockWrapperProps>(
  ({ children, style, attributes, listeners, isDragging, onAddBlock }, ref) => {
    const [showMenu, setShowMenu] = useState(false);

    const handleAddBlock = (type: BlockType) => {
      onAddBlock?.(type);
      setShowMenu(false);
    };

    return (
      <div
        ref={ref}
        style={style}
        className={`group flex items-center -ml-12 py-[2px] ${isDragging ? 'cursor-grabbing' : ''}`}
        {...attributes}
      >
        {/* Gutter / Handle */}
        <div
          className="w-12 flex items-center justify-end gap-0.5 pr-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {/* Add block button */}
          <div className="relative">
            <div
              className="text-gray-300 hover:text-gray-500 hover:bg-gray-100 rounded cursor-pointer text-lg leading-none px-0.5"
              onClick={() => setShowMenu(!showMenu)}
            >
              +
            </div>
            {/* Dropdown menu */}
            {showMenu && (
              <div
                className="absolute left-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 w-40"
                onMouseLeave={() => setShowMenu(false)}
              >
                {BLOCK_OPTIONS.map((opt) => (
                  <div
                    key={opt.type}
                    className="px-3 py-1.5 hover:bg-gray-100 cursor-pointer flex items-center gap-2 text-sm text-gray-700"
                    onClick={() => handleAddBlock(opt.type)}
                  >
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Drag handle */}
          <div
            className="cursor-grab select-none touch-none p-0.5 hover:bg-gray-100 rounded"
            {...listeners}
          >
            <svg viewBox="0 0 10 16" width="14" height="14" className="text-gray-400">
              <circle fill="currentColor" cx="3" cy="3" r="1.5" />
              <circle fill="currentColor" cx="7" cy="3" r="1.5" />
              <circle fill="currentColor" cx="3" cy="8" r="1.5" />
              <circle fill="currentColor" cx="7" cy="8" r="1.5" />
              <circle fill="currentColor" cx="3" cy="13" r="1.5" />
              <circle fill="currentColor" cx="7" cy="13" r="1.5" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 relative">
          {children}
        </div>
      </div>
    );
  }
);

BlockWrapper.displayName = 'BlockWrapper';