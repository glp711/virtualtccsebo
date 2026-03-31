import { Router, Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const storeSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().length(2),
  zipCode: z.string().min(8),
  phone: z.string().min(10),
  openingHours: z.string().optional(),
  photoUrl: z.string().url().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// GET /api/stores — lista lojas aprovadas
router.get('/', async (_req: Request, res: Response) => {
  try {
    const stores = await prisma.store.findMany({
      where: { approved: true },
      include: {
        _count: { select: { books: true, reviews: true } },
        reviews: { select: { rating: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const result = stores.map((store) => ({
      ...store,
      avgRating:
        store.reviews.length > 0
          ? store.reviews.reduce((sum, r) => sum + r.rating, 0) / store.reviews.length
          : null,
      reviews: undefined,
    }));

    res.json({ stores: result });
  } catch (error) {
    console.error('List stores error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/stores/:slug — dados públicos da loja
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const store = await prisma.store.findUnique({
      where: { slug: String(req.params.slug), approved: true },
      include: {
        owner: { select: { name: true } },
        _count: { select: { books: true, reviews: true } },
      },
    });

    if (!store) {
      res.status(404).json({ error: 'Loja não encontrada' });
      return;
    }

    res.json({ store });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/stores — cria loja (STORE_OWNER)
router.post('/', requireAuth, requireRole('STORE_OWNER'), async (req: Request, res: Response) => {
  try {
    const existing = await prisma.store.findUnique({ where: { ownerId: req.user!.id } });
    if (existing) {
      res.status(400).json({ error: 'Você já possui uma loja cadastrada' });
      return;
    }

    const data = storeSchema.parse(req.body);
    let slug = slugify(data.name);

    // Garantir slug unico
    const slugExists = await prisma.store.findUnique({ where: { slug } });
    if (slugExists) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const store = await prisma.store.create({
      data: { ...data, slug, ownerId: req.user!.id },
    });

    res.status(201).json({ store });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create store error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/stores/:id — edita loja (dono)
router.put('/:id', requireAuth, requireRole('STORE_OWNER'), async (req: Request, res: Response) => {
  try {
    const store = await prisma.store.findUnique({ where: { id: String(req.params.id) } });
    if (!store || store.ownerId !== req.user!.id) {
      res.status(403).json({ error: 'Sem permissão para editar esta loja' });
      return;
    }

    const data = storeSchema.partial().parse(req.body);

    const updated = await prisma.store.update({
      where: { id: String(req.params.id) },
      data,
    });

    res.json({ store: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Update store error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
