import { Router } from 'express';
import { userRepository } from '../repositories/userRepository.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const isEmail = (s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s));

// Registro público → siempre rol "buyer".
router.post('/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email y password son obligatorios' });
  }
  if (!isEmail(email)) return res.status(400).json({ error: 'Email inválido' });
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
  }
  if (userRepository.findRawByEmail(email)) {
    return res.status(409).json({ error: 'Ese email ya está registrado' });
  }

  const user = userRepository.create({
    email,
    name,
    passwordHash: hashPassword(password),
    role: 'buyer',
  });
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son obligatorios' });
  }

  const raw = userRepository.findRawByEmail(email);
  if (!raw || !verifyPassword(password, raw.password_hash)) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  const user = userRepository.toPublic(raw);
  res.json({ token: signToken(user), user });
});

router.get('/me', authenticate, (req, res) => res.json(req.user));

export default router;
