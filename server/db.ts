import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data.db');
const SCHEMA_PATH = path.join(process.cwd(), 'schema.sql');

// Initialize database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Run schema if tables don't exist
const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
db.exec(schema);

// Create a default page if none exists
const defaultPage = db.prepare('SELECT id FROM pages LIMIT 1').get();
if (!defaultPage) {
    db.prepare('INSERT INTO pages (id, title) VALUES (?, ?)').run('default', 'Untitled');
}

export { db };

// Helper: Get all blocks for a page
export function getBlocks(pageId: string = 'default') {
    return db.prepare(`
    SELECT id, page_id, type, content, properties, block_order as "order", updated_at as "updatedAt"
    FROM blocks
    WHERE page_id = ?
    ORDER BY block_order
  `).all(pageId);
}

// Helper: Create a block
export function createBlock(block: {
    id: string;
    pageId?: string;
    type: string;
    content: string;
    properties: object;
    order: number;
}) {
    const stmt = db.prepare(`
    INSERT INTO blocks (id, page_id, type, content, properties, block_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    stmt.run(
        block.id,
        block.pageId || 'default',
        block.type,
        block.content,
        JSON.stringify(block.properties),
        block.order
    );
    return block;
}

// Helper: Update a block
export function updateBlock(id: string, data: {
    type?: string;
    content?: string;
    properties?: object;
    order?: number;
}) {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.type !== undefined) {
        fields.push('type = ?');
        values.push(data.type);
    }
    if (data.content !== undefined) {
        fields.push('content = ?');
        values.push(data.content);
    }
    if (data.properties !== undefined) {
        fields.push('properties = ?');
        values.push(JSON.stringify(data.properties));
    }
    if (data.order !== undefined) {
        fields.push('block_order = ?');
        values.push(data.order);
    }

    if (fields.length === 0) return null;

    fields.push('updated_at = unixepoch()');
    values.push(id);

    const stmt = db.prepare(`UPDATE blocks SET ${fields.join(', ')} WHERE id = ?`);
    return stmt.run(...values);
}

// Helper: Delete a block
export function deleteBlock(id: string) {
    return db.prepare('DELETE FROM blocks WHERE id = ?').run(id);
}

// Helper: Batch update orders
export function reorderBlocks(orders: { id: string; order: number }[]) {
    const stmt = db.prepare('UPDATE blocks SET block_order = ? WHERE id = ?');
    const transaction = db.transaction((items: { id: string; order: number }[]) => {
        for (const item of items) {
            stmt.run(item.order, item.id);
        }
    });
    transaction(orders);
}
