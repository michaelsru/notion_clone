import React, { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Block, BlockType } from '../types';
import { generateId } from '../utils/uid';
import { BlockRenderer } from './BlockRenderer';

const INITIAL_BLOCKS: Block[] = [
  { id: '1', type: 'h1', content: 'Welcome to React Notion', properties: {}, order: 1000, updatedAt: Date.now() },
  { id: '2', type: 'text', content: 'This is a clone built in 60 minutes.', properties: {}, order: 2000, updatedAt: Date.now() },
  { id: '3', type: 'todo', content: 'Implement Drag and Drop', properties: { checked: true }, order: 3000, updatedAt: Date.now() },
  { id: '4', type: 'todo', content: 'Add backend persistence', properties: { checked: false }, order: 4000, updatedAt: Date.now() },
  { id: '5', type: 'text', content: 'Try typing "# " for a big header or "[] " for a todo!', properties: {}, order: 5000, updatedAt: Date.now() },
];

export const Editor: React.FC = () => {
  // Drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // State: Local Draft
  const [blocks, setBlocks] = useState<Block[]>(() => {
    const saved = localStorage.getItem('notion-clone-blocks');
    return saved ? JSON.parse(saved) : INITIAL_BLOCKS;
  });

  const [focusedId, setFocusedId] = useState<string | null>(null);

  // Persistence Strategy: Auto-save on change
  // In a real app, use useDebounce here to avoid slamming API
  useEffect(() => {
    localStorage.setItem('notion-clone-blocks', JSON.stringify(blocks));
    // Here we would call API: await api.saveBlocks(blocks);
  }, [blocks]);

  // Handle drag end - reorder blocks
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setBlocks((prev) => {
        const oldIndex = prev.findIndex((b) => b.id === active.id);
        const newIndex = prev.findIndex((b) => b.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  }, []);

  // --- CRUD Operations ---

  const updateBlock = useCallback((id: string, data: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...data, updatedAt: Date.now() } : b));
  }, []);

  const addBlock = useCallback((afterId: string, type: BlockType = 'text') => {
    const newBlock: Block = {
      id: generateId(),
      type,
      content: '',
      properties: {},
      order: 0, // In real app, calculate mid-point order
      updatedAt: Date.now()
    };

    setBlocks(prev => {
      const index = prev.findIndex(b => b.id === afterId);
      const newBlocks = [...prev];
      newBlocks.splice(index + 1, 0, newBlock);
      return newBlocks;
    });
    setFocusedId(newBlock.id);
  }, []);

  const removeBlock = useCallback((id: string) => {
    setBlocks(prev => {
      const index = prev.findIndex(b => b.id === id);
      if (index <= 0) return prev; // Don't delete first block if it's the only one (optional logic)

      // Focus previous before deleting
      if (index > 0) setFocusedId(prev[index - 1].id);

      return prev.filter(b => b.id !== id);
    });
  }, []);

  const focusPrevious = useCallback((id: string) => {
    const index = blocks.findIndex(b => b.id === id);
    if (index > 0) setFocusedId(blocks[index - 1].id);
  }, [blocks]);

  const focusNext = useCallback((id: string) => {
    const index = blocks.findIndex(b => b.id === id);
    if (index < blocks.length - 1) setFocusedId(blocks[index + 1].id);
  }, [blocks]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col pb-40">
          {blocks.map(block => (
            <BlockRenderer
              key={block.id}
              block={block}
              updateBlock={updateBlock}
              addBlock={addBlock}
              removeBlock={removeBlock}
              focusPrevious={focusPrevious}
              focusNext={focusNext}
              isFocused={focusedId === block.id}
            />
          ))}

          {/* "Click to add" area at bottom */}
          <div
            className="h-32 cursor-text"
            onClick={() => {
              if (blocks.length > 0) {
                const lastId = blocks[blocks.length - 1].id;
                addBlock(lastId);
              } else {
                // If completely empty, recover
                const newId = generateId();
                setBlocks([{ id: newId, type: 'text', content: '', properties: {}, order: 1000, updatedAt: Date.now() }]);
                setFocusedId(newId);
              }
            }}
          ></div>
        </div>
      </SortableContext>
    </DndContext>
  );
};