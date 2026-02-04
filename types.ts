export type BlockType = 'text' | 'h1' | 'h2' | 'h3' | 'todo' | 'image' | 'divider' | 'bullet';

export interface BlockProperties {
  // Image specific
  src?: string;
  width?: number;
  height?: number;
  caption?: string;
  // Todo specific
  checked?: boolean;
}

export interface Block {
  id: string;
  type: BlockType;
  content: string; // HTML or Text content
  properties: BlockProperties; // JSON blob for specific attributes
  order: number; // For fractional indexing (Lexorank-style)
  updatedAt: number;
}

export interface BlockProps {
  block: Block;
  updateBlock: (id: string, data: Partial<Block>) => void;
  addBlock: (afterId: string, type?: BlockType) => void;
  removeBlock: (id: string) => void;
  focusPrevious: (id: string) => void;
  focusNext: (id: string) => void;
  isFocused: boolean;
}