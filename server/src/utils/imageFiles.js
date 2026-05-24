import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const PUBLIC_DIR = join(__dirname, '..', '..', 'public');
export const IMAGES_ROOT = join(PUBLIC_DIR, 'images');
export const PRODUCTS_DIR = join(IMAGES_ROOT, 'products');

export function ensureProductsDir() {
  mkdirSync(PRODUCTS_DIR, { recursive: true });
}

// Borra el archivo local que referencia una URL '/images/...'.
// Ignora URLs externas (http...) y rutas fuera de IMAGES_ROOT (anti path-traversal).
export function deleteLocalImage(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/images/')) return;
  const relative = imageUrl.slice('/images/'.length);
  const target = normalize(join(IMAGES_ROOT, relative));
  if (target !== IMAGES_ROOT && !target.startsWith(IMAGES_ROOT + sep)) return;
  if (existsSync(target)) {
    try {
      unlinkSync(target);
    } catch {
      /* archivo en uso o ya borrado: ignorar */
    }
  }
}
