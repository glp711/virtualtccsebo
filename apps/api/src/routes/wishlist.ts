import { Router, Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const wishlistSchema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  author: z.string().optional(),
});

// GET /api/wishlist — lista desejos do user logado
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const wishlist = await prisma.wishlist.findMany({
      where: { userId: req.user!.id },
      include: {
        matches: {
          include: {
            book: {
              include: {
                store: { select: { id: true, name: true, slug: true, city: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ wishlist });
  } catch (error) {
    console.error('List wishlist error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/wishlist — adiciona item
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const data = wishlistSchema.parse(req.body);

    const item = await prisma.wishlist.create({
      data: { ...data, userId: req.user!.id },
    });

    // Verificar matches imediatos
    const matchingBooks = await prisma.book.findMany({
      where: {
        store: { approved: true },
        OR: [
          { title: { contains: data.title, mode: 'insensitive' } },
          ...(data.author ? [{ author: { contains: data.author, mode: 'insensitive' as const } }] : []),
        ],
      },
    });

    if (matchingBooks.length > 0) {
      await prisma.wishlistMatch.createMany({
        data: matchingBooks.map((book) => ({
          wishlistId: item.id,
          bookId: book.id,
        })),
        skipDuplicates: true,
      });
    }

    res.status(201).json({ item, matchesFound: matchingBooks.length });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create wishlist error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/wishlist/:id — remove item
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const item = await prisma.wishlist.findUnique({ where: { id: String(req.params.id) } });
    if (!item || item.userId !== req.user!.id) {
      res.status(403).json({ error: 'Sem permissão' });
      return;
    }

    await prisma.wishlist.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Item removido da lista de desejos' });
  } catch (error) {
    console.error('Delete wishlist error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
