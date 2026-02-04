-- Requirement 1: Polymorphic Data Model
-- We use a single 'blocks' table. 
-- 'content' stores the searchable text/html.
-- 'properties' stores type-specific data (JSON) to avoid sparse columns.

CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  title TEXT,
  created_at INTEGER DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS blocks (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL,
  type TEXT NOT NULL, -- 'text', 'h1', 'image', 'todo', etc.
  content TEXT, -- Primary text content for searchability
  properties TEXT, -- JSON string for { src, checked, width, etc. }
  block_order REAL NOT NULL, -- Floating point for fractional indexing
  updated_at INTEGER DEFAULT (unixepoch()),
  FOREIGN KEY(page_id) REFERENCES pages(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_page_order ON blocks(page_id, block_order);
