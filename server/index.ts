import express from 'express';
import cors from 'cors';
import { createServer } from 'net';
import { writeFileSync } from 'fs';
import { join } from 'path';
import blocksRouter from './routes/blocks';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/blocks', blocksRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Find an available port
function findAvailablePort(startPort: number): Promise<number> {
    return new Promise((resolve) => {
        const server = createServer();
        server.listen(startPort, () => {
            const { port } = server.address() as { port: number };
            server.close(() => resolve(port));
        });
        server.on('error', () => resolve(findAvailablePort(startPort + 1)));
    });
}

// Start server on available port
async function start() {
    const preferredPort = parseInt(process.env.PORT || '3001', 10);
    const port = await findAvailablePort(preferredPort);

    // Write port to file for frontend to read
    const portFile = join(process.cwd(), '.server-port');
    writeFileSync(portFile, String(port));

    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
}

start();
