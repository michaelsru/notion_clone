import React, { forwardRef } from 'react';
import { DraggableAttributes } from '@dnd-kit/core';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';

interface BlockWrapperProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  attributes?: DraggableAttributes;
  listeners?: SyntheticListenerMap;
  isDragging?: boolean;
}

export const BlockWrapper = forwardRef<HTMLDivElement, BlockWrapperProps>(
  ({ children, style, attributes, listeners, isDragging }, ref) => {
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
          <div className="text-gray-300 hover:text-gray-500 hover:bg-gray-100 rounded cursor-pointer text-lg leading-none px-0.5">
            +
          </div>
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