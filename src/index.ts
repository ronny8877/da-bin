import { Hono } from "hono";
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import authRoutes from './routes/auth';
import appsRoutes from './routes/apps';
import dataRoutes from './routes/data';
import { authMiddleware } from './middleware/auth';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Global middleware
app.use('*', logger());
app.use('*', cors());

// Health check
app.get("/", (c) => {
  return c.json({
    message: "da-bin API",
    version: "1.0.0",
    status: "healthy",
  });
});

// Public routes (no auth required)
app.route('/auth', authRoutes);

// Public data creation route (uses API key in header)
// Mount the data routes first without middleware
app.route('/data', dataRoutes);

// Protected routes (auth required)
app.use('/apps/*', authMiddleware);
app.route('/apps', appsRoutes);

// Apply auth middleware to GET routes in /data/*
// The POST route in dataRoutes already has its own API key middleware
app.use('/data/app/*', authMiddleware);
app.use('/data/search/*', authMiddleware);
app.use('/data/:id', authMiddleware);

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not founds' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error(`Error: ${err.message}`);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
