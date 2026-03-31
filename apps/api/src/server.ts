import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import storeRoutes from './routes/stores.js';
import bookRoutes from './routes/books.js';
import searchRoutes from './routes/search.js';
import reviewRoutes from './routes/reviews.js';
import wishlistRoutes from './routes/wishlist.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';

const app = express();
const PORT = process.env.PORT || 3333;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://ldg.shop', 'https://www.ldg.shop']
    : ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api', bookRoutes);          // /api/stores/:id/books & /api/books/:id
app.use('/api/search', searchRoutes);
app.use('/api', reviewRoutes);        // /api/stores/:id/reviews
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Start server locally (Vercel manages port binding automatically)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 LDG.shop API rodando em http://localhost:${PORT}`);
  });
}

export default app;
