import React, { useRef, useEffect, useLayoutEffect, KeyboardEvent, FormEvent } from 'react';
import { BlockProps } from '../../types';

export const BulletBlock: React.FC<BlockProps> = ({ block, updateBlock, addBlock, removeBlock, focusPrevious, focusNext, isFocused }) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const initialContent = useRef(block.content);

    useEffect(() => {
        if (isFocused && contentRef.current) {
            const el = contentRef.current;
            el.focus();
            try {
                const range = document.createRange();
                const sel = window.getSelection();
                range.selectNodeContents(el);
                range.collapse(false);
                sel?.removeAllRanges();
                sel?.addRange(range);
            } catch (e) { }
        }
    }, [isFocused]);

    useLayoutEffect(() => {
        if (contentRef.current && contentRef.current.innerText !== block.content) {
            contentRef.current.innerText = block.content;
        }
    }, [block.content]);

    const handleInput = (e: FormEvent<HTMLDivElement>) => {
        updateBlock(block.id, { content: e.currentTarget.innerText });
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            addBlock(block.id, 'bullet'); // Continue with bullet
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
    };

    return (
        <div className="flex items-start gap-2 my-0.5">
            <span className="text-gray-400 select-none mt-[2px]">•</span>
            <div
                ref={contentRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                className="flex-1 outline-none text-base text-gray-700 leading-relaxed empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300"
                data-placeholder="List item"
            >
                {initialContent.current}
            </div>
        </div>
    );
};
