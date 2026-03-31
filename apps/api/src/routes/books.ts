import { Router, Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const bookSchema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  author: z.string().min(1, 'Autor obrigatório'),
  isbn: z.string().optional(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']),
  price: z.number().positive('Preço deve ser positivo'),
  quantity: z.number().int().min(0).default(1),
  coverUrl: z.string().url().optional(),
});

// GET /api/stores/:storeId/books — lista livros de uma loja
router.get('/stores/:storeId/books', async (req: Request, res: Response) => {
  try {
    const books = await prisma.book.findMany({
      where: { storeId: String(req.params.storeId) },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ books });
  } catch (error) {
    console.error('List books error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/stores/:storeId/books — cadastra livro
router.post('/stores/:storeId/books', requireAuth, requireRole('STORE_OWNER'), async (req: Request, res: Response) => {
  try {
    const store = await prisma.store.findUnique({ where: { id: String(req.params.storeId) } });
    if (!store || store.ownerId !== req.user!.id) {
      res.status(403).json({ error: 'Sem permissão' });
      return;
    }

    const data = bookSchema.parse(req.body);

    const book = await prisma.book.create({
      data: { ...data, storeId: store.id },
    });

    // Trigger wishlist match check
    await checkWishlistMatches(book.title, book.author, book.id);

    res.status(201).json({ book });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create book error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/books/:id — edita livro
router.put('/books/:id', requireAuth, requireRole('STORE_OWNER'), async (req: Request, res: Response) => {
  try {
    const book = await prisma.book.findUnique({
      where: { id: String(req.params.id) },
      include: { store: { select: { ownerId: true } } },
    });

    if (!book || book.store.ownerId !== req.user!.id) {
      res.status(403).json({ error: 'Sem permissão' });
      return;
    }

    const data = bookSchema.partial().parse(req.body);

    const updated = await prisma.book.update({
      where: { id: String(req.params.id) },
      data,
    });

    res.json({ book: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Update book error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/books/:id — remove livro
router.delete('/books/:id', requireAuth, requireRole('STORE_OWNER'), async (req: Request, res: Response) => {
  try {
    const book = await prisma.book.findUnique({
      where: { id: String(req.params.id) },
      include: { store: { select: { ownerId: true } } },
    });

    if (!book || book.store.ownerId !== req.user!.id) {
      res.status(403).json({ error: 'Sem permissão' });
      return;
    }

    await prisma.book.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Livro removido' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Wishlist match helper
async function checkWishlistMatches(title: string, author: string, bookId: string) {
  try {
    const wishlists = await prisma.wishlist.findMany({
      where: {
        OR: [
          { title: { contains: title, mode: 'insensitive' } },
          { author: { contains: author, mode: 'insensitive' } },
        ],
      },
    });

    for (const wish of wishlists) {
      await prisma.wishlistMatch.upsert({
        where: { wishlistId_bookId: { wishlistId: wish.id, bookId } },
        update: {},
        create: { wishlistId: wish.id, bookId },
      });
    }
  } catch (error) {
    console.error('Wishlist match error:', error);
  }
}

export default router;
