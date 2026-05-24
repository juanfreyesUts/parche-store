import { db } from '../db/database.js';

// Versión pública (sin password_hash) — la única que sale hacia el cliente.
function toPublic(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at,
  };
}

export const userRepository = {
  toPublic,

  // Devuelve la fila cruda (incluye password_hash) — solo para login interno.
  findRawByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase());
  },

  findById(id) {
    return toPublic(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
  },

  findAll() {
    return db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(toPublic);
  },

  countByRole(role) {
    return db.prepare('SELECT COUNT(*) AS n FROM users WHERE role = ?').get(role).n;
  },

  create({ email, name, passwordHash, role = 'buyer' }) {
    const info = db.prepare(`
      INSERT INTO users (email, name, password_hash, role)
      VALUES (?, ?, ?, ?)
    `).run(String(email).toLowerCase(), name, passwordHash, role);
    return this.findById(Number(info.lastInsertRowid));
  },

  setRole(id, role) {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    return this.findById(id);
  },
};
