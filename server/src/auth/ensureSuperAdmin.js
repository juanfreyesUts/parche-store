import { config } from '../config/env.js';
import { userRepository } from '../repositories/userRepository.js';
import { hashPassword } from '../utils/password.js';

// Asegura que la cuenta de super administrador definida en .env exista y tenga
// el rol correcto al arrancar. Si el usuario ya está registrado (p. ej. como
// comprador), lo promueve a super_admin SIN tocar su contraseña.
export function ensureSuperAdmin() {
  const { email, password } = config.superAdmin;
  if (!email) {
    console.warn('⚠ SUPER_ADMIN_EMAIL no definido: no se aseguró super admin.');
    return;
  }

  const existing = userRepository.findRawByEmail(email);
  if (existing) {
    if (existing.role !== 'super_admin') {
      userRepository.setRole(existing.id, 'super_admin');
      console.log(`✔ ${email} promovido a super_admin`);
    }
    return;
  }

  if (!password) {
    console.warn(`⚠ ${email} aún no existe y no hay SUPER_ADMIN_PASSWORD para crearlo. ` +
      'Regístralo en /registro y reinicia, o define SUPER_ADMIN_PASSWORD.');
    return;
  }

  userRepository.create({
    email,
    name: 'Super Admin',
    passwordHash: hashPassword(password),
    role: 'super_admin',
  });
  console.log(`✔ Super admin creado: ${email}`);
}
