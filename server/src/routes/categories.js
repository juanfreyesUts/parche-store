import { Router } from 'express';
import { categoryRepository } from '../repositories/categoryRepository.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json(categoryRepository.findAll());
});

export default router;
