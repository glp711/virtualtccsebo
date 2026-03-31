import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/stats — métricas gerais
router.get('/stats', requireAuth, requireRole('ADMIN'), async (_req: Request, res: Response) => {
  try {
    const [totalUsers, totalStores, pendingStores, totalBooks, totalReviews] = await Promise.all([
      prisma.user.count(),
      prisma.store.count({ where: { approved: true } }),
      prisma.store.count({ where: { approved: false } }),
      prisma.book.count(),
      prisma.review.count(),
    ]);

    res.json({
      stats: { totalUsers, totalStores, pendingStores, totalBooks, totalReviews },
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/admin/stores/pending — lojas pendentes
router.get('/stores/pending', requireAuth, requireRole('ADMIN'), async (_req: Request, res: Response) => {
  try {
    const stores = await prisma.store.findMany({
      where: { approved: false },
      include: { owner: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ stores });
  } catch (error) {
    console.error('Pending stores error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/admin/stores/:id/approve — aprovar loja
router.put('/stores/:id/approve', requireAuth, requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    const storeId = String(String(req.params.id));
    const store = await prisma.store.update({
      where: { id: storeId },
      data: { approved: true },
    });
    res.json({ store, message: 'Loja aprovada com sucesso' });
  } catch (error) {
    console.error('Approve store error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/admin/stores/:id — rejeitar/excluir loja
router.delete('/stores/:id', requireAuth, requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    const storeId = String(String(req.params.id));
    await prisma.store.delete({ where: { id: storeId } });
    res.json({ message: 'Loja removida' });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
