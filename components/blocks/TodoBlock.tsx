import React from 'react';
import { BlockProps } from '../../types';
import { ContentBlock } from './ContentBlock';

export const TodoBlock: React.FC<BlockProps> = (props) => {
  const { block, updateBlock } = props;

  const toggleChecked = () => {
    updateBlock(block.id, {
      properties: { ...block.properties, checked: !block.properties.checked }
    });
  };

  return (
    <div className="flex items-start my-1 group">
      <div className="mr-2 pt-1.5 select-none" contentEditable={false}>
        <input 
            type="checkbox" 
            checked={block.properties.checked || false} 
            onChange={toggleChecked}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
        />
      </div>
      <div className={`flex-1 ${block.properties.checked ? 'line-through text-gray-400' : ''}`}>
        <ContentBlock {...props} />
      </div>
    </div>
  );
};