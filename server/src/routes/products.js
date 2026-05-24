import { Router } from 'express';
import { productRepository } from '../repositories/productRepository.js';

const router = Router();

router.get('/', (req, res) => {
  const { category, featured } = req.query;
  const filters = {};
  if (category) filters.category = String(category);
  if (featured !== undefined) filters.featured = featured === 'true';
  res.json(productRepository.findPublic(filters));
});

router.get('/:slug', (req, res) => {
  const product = productRepository.findPublicBySlug(req.params.slug);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(product);
});

export default router;
