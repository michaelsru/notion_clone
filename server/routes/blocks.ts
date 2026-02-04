import { Router, Request, Response } from 'express';
import { getBlocks, createBlock, updateBlock, deleteBlock, reorderBlocks } from '../db';

const router = Router();

// GET /api/blocks - Fetch all blocks for default page
router.get('/', (req: Request, res: Response) => {
    try {
        const blocks = getBlocks('default');
        // Parse properties JSON for each block
        const parsed = blocks.map((b: any) => ({
            ...b,
            properties: b.properties ? JSON.parse(b.properties) : {},
        }));
        res.json(parsed);
    } catch (error) {
        console.error('Error fetching blocks:', error);
        res.status(500).json({ error: 'Failed to fetch blocks' });
    }
});

// POST /api/blocks - Create a new block
router.post('/', (req: Request, res: Response) => {
    try {
        const { id, type, content, properties, order } = req.body;
        if (!id || !type) {
            res.status(400).json({ error: 'Missing required fields: id, type' });
            return;
        }
        createBlock({
            id,
            type,
            content: content || '',
            properties: properties || {},
            order: order || Date.now(),
        });
        res.status(201).json({ success: true, id });
    } catch (error) {
        console.error('Error creating block:', error);
        res.status(500).json({ error: 'Failed to create block' });
    }
});

// PATCH /api/blocks/:id - Update a block
router.patch('/:id', (req: Request<{ id: string }>, res: Response) => {
    try {
        const { id } = req.params;
        const { type, content, properties, order } = req.body;
        updateBlock(id, { type, content, properties, order });
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating block:', error);
        res.status(500).json({ error: 'Failed to update block' });
    }
});

// DELETE /api/blocks/:id - Delete a block
router.delete('/:id', (req: Request<{ id: string }>, res: Response) => {
    try {
        const { id } = req.params;
        deleteBlock(id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting block:', error);
        res.status(500).json({ error: 'Failed to delete block' });
    }
});

// POST /api/blocks/reorder - Batch update block orders
router.post('/reorder', (req: Request, res: Response) => {
    try {
        const { orders } = req.body; // Array of { id, order }
        if (!Array.isArray(orders)) {
            res.status(400).json({ error: 'orders must be an array' });
            return;
        }
        reorderBlocks(orders);
        res.json({ success: true });
    } catch (error) {
        console.error('Error reordering blocks:', error);
        res.status(500).json({ error: 'Failed to reorder blocks' });
    }
});

export default router;
