import { Router, Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

// GET /api/stores/:storeId/reviews
router.get('/stores/:storeId/reviews', async (req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { storeId: String(req.params.storeId) },
      include: { user: { select: { name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : null;

    res.json({ reviews, avgRating, total: reviews.length });
  } catch (error) {
    console.error('List reviews error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/stores/:storeId/reviews
router.post('/stores/:storeId/reviews', requireAuth, async (req: Request, res: Response) => {
  try {
    const data = reviewSchema.parse(req.body);

    // Verificar se loja existe
    const store = await prisma.store.findUnique({ where: { id: String(req.params.storeId) } });
    if (!store) {
      res.status(404).json({ error: 'Loja não encontrada' });
      return;
    }

    // Dono não pode avaliar própria loja
    if (store.ownerId === req.user!.id) {
      res.status(400).json({ error: 'Você não pode avaliar sua própria loja' });
      return;
    }

    const review = await prisma.review.upsert({
      where: {
        userId_storeId: { userId: req.user!.id, storeId: String(req.params.storeId) },
      },
      update: { rating: data.rating, comment: data.comment },
      create: {
        rating: data.rating,
        comment: data.comment,
        userId: req.user!.id,
        storeId: String(req.params.storeId),
      },
    });

    res.status(201).json({ review });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
