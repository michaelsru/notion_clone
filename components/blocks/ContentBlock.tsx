import React, { useRef, useEffect, KeyboardEvent, FormEvent } from 'react';
import { BlockProps } from '../../types';

// Simple content editable component
// We use a ref to sync content changes to avoid cursor jumping issues in React with ContentEditable
export const ContentBlock: React.FC<BlockProps> = ({ block, updateBlock, addBlock, removeBlock, focusPrevious, focusNext, isFocused }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  // Sync focus
  useEffect(() => {
    if (isFocused && contentRef.current) {
      contentRef.current.focus();
      // Move cursor to end if needed, or simple focus
      // Basic focus implementation
    }
  }, [isFocused]);

  const handleInput = (e: FormEvent<HTMLDivElement>) => {
    const text = e.currentTarget.innerText;
    
    // Markdown Shortcuts (Surprise Feature)
    if (block.type === 'text') {
        if (text === '# ' || text === '#\u00A0') { // \u00A0 is nbsp
            updateBlock(block.id, { type: 'h1', content: '' });
            if (contentRef.current) contentRef.current.innerText = '';
            return;
        }
        if (text === '## ' || text === '##\u00A0') {
            updateBlock(block.id, { type: 'h2', content: '' });
            if (contentRef.current) contentRef.current.innerText = '';
            return;
        }
        if (text === '[] ' || text === '[]\u00A0') {
            updateBlock(block.id, { type: 'todo', content: '' });
            if (contentRef.current) contentRef.current.innerText = '';
            return;
        }
    }

    updateBlock(block.id, { content: text });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addBlock(block.id);
    }
    if (e.key === 'Backspace' && block.content === '') {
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
    // Slash command could go here
    if (e.key === '/') {
       // Logic to open menu
    }
  };

  // Styling based on type
  const getStyles = () => {
    switch (block.type) {
      case 'h1': return 'text-3xl font-bold mt-6 mb-2 text-gray-900';
      case 'h2': return 'text-2xl font-semibold mt-5 mb-2 text-gray-800';
      case 'h3': return 'text-xl font-medium mt-3 mb-1 text-gray-800';
      default: return 'text-base min-h-[1.5em] my-1 text-gray-700 leading-relaxed';
    }
  };

  const getPlaceholder = () => {
    if (block.type === 'h1') return 'Heading 1';
    if (block.type === 'h2') return 'Heading 2';
    if (block.type === 'text') return "Type '/' for commands";
    return '';
  };

  return (
    <div
      ref={contentRef}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      className={`outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300 cursor-text ${getStyles()}`}
      data-placeholder={getPlaceholder()}
    >
      {block.content}
    </div>
  );
};