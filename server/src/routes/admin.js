import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadProductImage } from '../middleware/productImageUpload.js';
import { productRepository } from '../repositories/productRepository.js';
import { categoryRepository } from '../repositories/categoryRepository.js';
import { deleteLocalImage } from '../utils/imageFiles.js';

const router = Router();
// Gestión de catálogo: super administradores y administradores.
router.use(authenticate, requireRole('super_admin', 'admin'));

router.get('/categories', (_req, res) => res.json(categoryRepository.findAll()));

router.get('/products', (_req, res) => res.json(productRepository.findAllAdmin()));

router.post('/products', (req, res, next) => {
  try {
    const { name, priceCents, categorySlug } = req.body ?? {};
    if (!name || priceCents == null || !categorySlug) {
      return res.status(400).json({ error: 'name, priceCents y categorySlug son obligatorios' });
    }
    res.status(201).json(productRepository.create(req.body));
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.patch('/products/:id', (req, res, next) => {
  try {
    const product = productRepository.update(Number(req.params.id), req.body ?? {});
    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(product);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.delete('/products/:id', (req, res) => {
  const removed = productRepository.remove(Number(req.params.id));
  if (!removed) return res.status(404).json({ error: 'Producto no encontrado' });
  deleteLocalImage(removed.imageUrl);
  res.json({ ok: true });
});

// Subir / reemplazar imagen: borra la anterior automáticamente.
router.post('/products/:id/image', (req, res, next) => {
  const product = productRepository.findById(Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  req.uploadSlug = product.slug;

  uploadProductImage(req, res, (err) => {
    if (err) {
      const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 400);
      return res.status(status).json({ error: err.message });
    }
    if (!req.file) return res.status(400).json({ error: 'Falta el campo "image"' });

    deleteLocalImage(product.imageUrl); // limpia la imagen vieja
    const updated = productRepository.setImageUrl(product.id, `/images/products/${req.file.filename}`);
    res.json(updated);
  });
});

// Quitar imagen (deja el producto sin foto, sin borrarlo).
router.delete('/products/:id/image', (req, res) => {
  const product = productRepository.findById(Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  deleteLocalImage(product.imageUrl);
  res.json(productRepository.setImageUrl(product.id, ''));
});

export default router;
