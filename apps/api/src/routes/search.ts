import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// GET /api/search?q=&city=&condition=&minPrice=&maxPrice=
router.get('/', async (req: Request, res: Response) => {
  try {
    const { q, city, condition, minPrice, maxPrice } = req.query;

    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      res.status(400).json({ error: 'A busca deve ter pelo menos 2 caracteres' });
      return;
    }

    const searchTerm = q.trim();

    const where: any = {
      store: { approved: true },
      AND: [
        {
          OR: [
            { title: { contains: searchTerm, mode: 'insensitive' } },
            { author: { contains: searchTerm, mode: 'insensitive' } },
            { isbn: { contains: searchTerm, mode: 'insensitive' } },
          ],
        },
      ],
    };

    if (city && typeof city === 'string') {
      where.store.city = { contains: city, mode: 'insensitive' };
    }

    if (condition && typeof condition === 'string') {
      where.condition = condition;
    }

    if (minPrice && !isNaN(Number(minPrice))) {
      where.price = { ...where.price, gte: Number(minPrice) };
    }

    if (maxPrice && !isNaN(Number(maxPrice))) {
      where.price = { ...where.price, lte: Number(maxPrice) };
    }

    const books = await prisma.book.findMany({
      where,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
            city: true,
            state: true,
            photoUrl: true,
          },
        },
      },
      orderBy: { title: 'asc' },
      take: 100,
    });

    // Agrupar resultados por loja
    const groupedByStore = books.reduce((acc, book) => {
      const storeId = book.store.id;
      if (!acc[storeId]) {
        acc[storeId] = {
          store: book.store,
          books: [],
        };
      }
      acc[storeId].books.push({
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        condition: book.condition,
        price: book.price,
        quantity: book.quantity,
        coverUrl: book.coverUrl,
      });
      return acc;
    }, {} as Record<string, { store: any; books: any[] }>);

    res.json({
      total: books.length,
      stores: Object.values(groupedByStore),
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
