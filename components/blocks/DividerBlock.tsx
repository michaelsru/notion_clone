import React from 'react';
import { BlockProps } from '../../types';

export const DividerBlock: React.FC<BlockProps> = ({ block, removeBlock, focusPrevious, focusNext, isFocused }) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            removeBlock(block.id);
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            focusPrevious(block.id);
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusNext(block.id);
        }
    };

    return (
        <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={`my-4 py-2 outline-none cursor-pointer group ${isFocused ? 'bg-blue-50 rounded' : ''}`}
        >
            <hr className="border-gray-200 group-hover:border-gray-400 transition-colors" />
        </div>
    );
};
