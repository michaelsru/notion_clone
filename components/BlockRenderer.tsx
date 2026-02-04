import React from 'react';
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
  const Component = BlockComponents[props.block.type] || BlockComponents['text'];
  
  return (
    <BlockWrapper>
      <Component {...props} />
    </BlockWrapper>
  );
};