import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { userRepository } from '../repositories/userRepository.js';
import { ROLES, isValidRole } from '../auth/roles.js';

const router = Router();
// Gestión de usuarios: exclusiva de super administradores.
router.use(authenticate, requireRole('super_admin'));

router.get('/', (_req, res) => res.json(userRepository.findAll()));

router.get('/roles', (_req, res) => res.json(ROLES));

// Cambiar el rol de un usuario (otorgar/quitar permisos).
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { role } = req.body ?? {};

  if (!isValidRole(role)) {
    return res.status(400).json({ error: 'Rol inválido' });
  }
  if (id === req.user.id) {
    return res.status(400).json({ error: 'No puedes cambiar tu propio rol' });
  }

  const target = userRepository.findById(id);
  if (!target) return res.status(404).json({ error: 'Usuario no encontrado' });

  // Evita quedarse sin ningún super administrador.
  if (target.role === 'super_admin' && role !== 'super_admin' && userRepository.countByRole('super_admin') <= 1) {
    return res.status(400).json({ error: 'Debe existir al menos un super administrador' });
  }

  res.json(userRepository.setRole(id, role));
});

export default router;
