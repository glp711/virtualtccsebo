import { Router, Request, Response } from 'express';
import multer from 'multer';
import { supabase } from '../lib/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/upload — upload de imagem para Supabase Storage
router.post('/', requireAuth, upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Nenhum arquivo enviado' });
      return;
    }

    const ext = req.file.originalname.split('.').pop();
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const folder = req.body.folder || 'general';
    const path = `${folder}/${filename}`;

    const { error } = await supabase.storage
      .from('ldg-shop')
      .upload(path, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Erro no upload' });
      return;
    }

    const { data } = supabase.storage.from('ldg-shop').getPublicUrl(path);

    res.json({ url: data.publicUrl });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
