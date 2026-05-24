import multer from 'multer';
import { randomBytes } from 'node:crypto';
import { extname } from 'node:path';
import { PRODUCTS_DIR, ensureProductsDir } from '../utils/imageFiles.js';
import { slugify } from '../utils/slugify.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    ensureProductsDir();
    cb(null, PRODUCTS_DIR);
  },
  filename(req, file, cb) {
    // Nombre único y legible: {slug}-{random}.ext — desacoplado del producto,
    // así reemplazar la imagen no choca con la caché del navegador.
    const ext = (extname(file.originalname) || '.jpg').toLowerCase();
    const base = slugify(req.uploadSlug || 'producto');
    cb(null, `${base}-${randomBytes(4).toString('hex')}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME.has(file.mimetype)) {
    return cb(Object.assign(new Error('Tipo de imagen no permitido (usa jpg, png, webp o avif)'), { status: 415 }));
  }
  cb(null, true);
}

export const uploadProductImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single('image');
