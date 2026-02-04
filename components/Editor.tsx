import React, { useState, useEffect, useCallback, useRef } from 'react';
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

const API_BASE = '/api';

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

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Track pending updates for debouncing
  const pendingUpdates = useRef<Map<string, Partial<Block>>>(new Map());
  const updateTimeout = useRef<number | null>(null);

  // Load blocks from API on mount
  useEffect(() => {
    const loadBlocks = async () => {
      try {
        const res = await fetch(`${API_BASE}/blocks`);
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) {
            setBlocks(data);
          } else {
            // Seed with initial blocks if empty
            for (const block of INITIAL_BLOCKS) {
              await fetch(`${API_BASE}/blocks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(block),
              });
            }
            setBlocks(INITIAL_BLOCKS);
          }
        }
      } catch (error) {
        console.error('Failed to load blocks:', error);
        setBlocks(INITIAL_BLOCKS);
      } finally {
        setIsLoading(false);
      }
    };
    loadBlocks();
  }, []);

  // Flush pending updates to API (debounced)
  const flushUpdates = useCallback(async () => {
    const updates = new Map(pendingUpdates.current);
    pendingUpdates.current.clear();

    for (const [id, data] of updates.entries()) {
      try {
        await fetch(`${API_BASE}/blocks/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } catch (error) {
        console.error('Failed to update block:', error);
      }
    }
  }, []);

  // Handle drag end - reorder blocks
  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setBlocks((prev) => {
        const oldIndex = prev.findIndex((b) => b.id === active.id);
        const newIndex = prev.findIndex((b) => b.id === over.id);
        const newBlocks = arrayMove(prev, oldIndex, newIndex);

        // Update orders and sync to API
        const orders = newBlocks.map((b, i) => ({ id: b.id, order: (i + 1) * 1000 }));
        fetch(`${API_BASE}/blocks/reorder`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders }),
        }).catch(console.error);

        return newBlocks.map((b, i) => ({ ...b, order: (i + 1) * 1000 }));
      });
    }
  }, []);

  // --- CRUD Operations ---

  const updateBlock = useCallback((id: string, data: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...data, updatedAt: Date.now() } : b));

    // Queue update for debounced sync
    const existing = pendingUpdates.current.get(id) || {};
    pendingUpdates.current.set(id, { ...existing, ...data });

    if (updateTimeout.current) clearTimeout(updateTimeout.current);
    updateTimeout.current = window.setTimeout(flushUpdates, 500);
  }, [flushUpdates]);

  const addBlock = useCallback(async (afterId: string, type: BlockType = 'text') => {
    const newBlock: Block = {
      id: generateId(),
      type,
      content: '',
      properties: {},
      order: Date.now(),
      updatedAt: Date.now()
    };

    setBlocks(prev => {
      const index = prev.findIndex(b => b.id === afterId);
      const newBlocks = [...prev];
      newBlocks.splice(index + 1, 0, newBlock);
      return newBlocks;
    });
    setFocusedId(newBlock.id);

    // Sync to API
    try {
      await fetch(`${API_BASE}/blocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBlock),
      });
    } catch (error) {
      console.error('Failed to create block:', error);
    }
  }, []);

  const removeBlock = useCallback(async (id: string) => {
    setBlocks(prev => {
      const index = prev.findIndex(b => b.id === id);
      if (index <= 0) return prev;
      if (index > 0) setFocusedId(prev[index - 1].id);
      return prev.filter(b => b.id !== id);
    });

    // Sync to API
    try {
      await fetch(`${API_BASE}/blocks/${id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to delete block:', error);
    }
  }, []);

  const focusPrevious = useCallback((id: string) => {
    const index = blocks.findIndex(b => b.id === id);
    if (index > 0) setFocusedId(blocks[index - 1].id);
  }, [blocks]);

  const focusNext = useCallback((id: string) => {
    const index = blocks.findIndex(b => b.id === id);
    if (index < blocks.length - 1) setFocusedId(blocks[index + 1].id);
  }, [blocks]);

  if (isLoading) {
    return <div className="text-gray-400 py-8">Loading...</div>;
  }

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
                const newId = generateId();
                const newBlock: Block = { id: newId, type: 'text', content: '', properties: {}, order: 1000, updatedAt: Date.now() };
                setBlocks([newBlock]);
                setFocusedId(newId);
                fetch(`${API_BASE}/blocks`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(newBlock),
                }).catch(console.error);
              }
            }}
          ></div>
        </div>
      </SortableContext>
    </DndContext>
  );
};