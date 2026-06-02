/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import apiRouter from './server/routes';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing limit expansion for binary simulation
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logger helper to keep console neat
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString().split('T')[1].substring(0, 8)}] ${req.method} ${req.url}`);
    next();
  });

  // Mount entire organization REST endpoints under namespace /api
  app.use('/api', apiRouter);

  // Vite development or production builds management
  if (process.env.NODE_ENV !== 'production') {
    console.log('Starting server in DEVELOPMENT mode with Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Starting server in PRODUCTION mode with compiled assets...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🚀 GenBI Connect Server is active!`);
    console.log(`🔗 Interface URL: http://localhost:${PORT}`);
    console.log(`====================================================`);
  });
}

startServer().catch((error) => {
  console.error('Fatal failure to launch Express fullstack gateway:', error);
});
