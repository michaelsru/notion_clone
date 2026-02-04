import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Block, BlockProps, BlockType } from '../types';
import { ContentBlock } from './blocks/ContentBlock';
import { TodoBlock } from './blocks/TodoBlock';
import { ImageBlock } from './blocks/ImageBlock';
import { BlockWrapper } from './blocks/BlockWrapper';

// Registry Pattern: easy to extend
const BlockComponents: Record<BlockType, React.FC<BlockProps>> = {
  text: ContentBlock,
  h1: ContentBlock,
  h2: ContentBlock,
  h3: ContentBlock,
  todo: TodoBlock,
  image: ImageBlock,
  divider: () => <hr className="my-4 border-gray-200" />
};

export const BlockRenderer: React.FC<BlockProps> = (props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.block.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 'auto',
  };

  const Component = BlockComponents[props.block.type] || BlockComponents['text'];

  return (
    <BlockWrapper
      ref={setNodeRef}
      style={style}
      attributes={attributes}
      listeners={listeners}
      isDragging={isDragging}
    >
      <Component {...props} />
    </BlockWrapper>
  );
};