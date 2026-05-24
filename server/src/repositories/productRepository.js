import { db } from '../db/database.js';
import { slugify } from '../utils/slugify.js';

const baseSelect = `
  SELECT
    p.id, p.slug, p.name, p.brand, p.description,
    p.price_cents, p.currency, p.image_url, p.featured, p.stock, p.is_active, p.sizes,
    p.created_at,
    c.id AS category_id, c.slug AS category_slug, c.name AS category_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

function parseSizes(raw) {
  try {
    const arr = JSON.parse(raw || '[]');
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
}

function serializeSizes(value) {
  if (Array.isArray(value)) {
    return JSON.stringify(value.map((s) => String(s).trim()).filter(Boolean));
  }
  if (typeof value === 'string') {
    return JSON.stringify(value.split(',').map((s) => s.trim()).filter(Boolean));
  }
  return '[]';
}

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    description: row.description,
    price: row.price_cents / 100,
    priceCents: row.price_cents,
    currency: row.currency,
    imageUrl: row.image_url,
    featured: !!row.featured,
    stock: row.stock,
    isActive: !!row.is_active,
    sizes: parseSizes(row.sizes),
    createdAt: row.created_at,
    category: { id: row.category_id, slug: row.category_slug, name: row.category_name },
  };
}

function resolveCategoryId(categorySlug) {
  const cat = db.prepare('SELECT id FROM categories WHERE slug = ?').get(categorySlug);
  if (!cat) throw Object.assign(new Error(`Categoría no encontrada: ${categorySlug}`), { status: 400 });
  return cat.id;
}

function uniqueSlug(base) {
  const root = base || 'producto';
  const exists = db.prepare('SELECT 1 FROM products WHERE slug = ?');
  let slug = root;
  let n = 1;
  while (exists.get(slug)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

// Campos editables → columna. El resto (id, slug, image_url, created_at) se gestiona aparte.
const UPDATABLE = {
  name: 'name',
  brand: 'brand',
  description: 'description',
  priceCents: 'price_cents',
  currency: 'currency',
  featured: 'featured',
  stock: 'stock',
  isActive: 'is_active',
};

export const productRepository = {
  // Público: solo productos activos.
  findPublic({ category, featured } = {}) {
    const where = ['p.is_active = 1'];
    const params = [];
    if (category) { where.push('c.slug = ?'); params.push(category); }
    if (featured !== undefined) { where.push('p.featured = ?'); params.push(featured ? 1 : 0); }
    const sql = `${baseSelect} WHERE ${where.join(' AND ')} ORDER BY p.featured DESC, p.created_at DESC`;
    return db.prepare(sql).all(...params).map(mapRow);
  },

  findPublicBySlug(slug) {
    return mapRow(db.prepare(`${baseSelect} WHERE p.slug = ? AND p.is_active = 1`).get(slug));
  },

  // Admin: todos, incluidos los ocultos.
  findAllAdmin() {
    return db.prepare(`${baseSelect} ORDER BY p.is_active DESC, p.created_at DESC`).all().map(mapRow);
  },

  findById(id) {
    return mapRow(db.prepare(`${baseSelect} WHERE p.id = ?`).get(id));
  },

  create(data) {
    const categoryId = resolveCategoryId(data.categorySlug);
    const slug = uniqueSlug(slugify(data.slug || data.name));
    const info = db.prepare(`
      INSERT INTO products (slug, name, brand, description, price_cents, currency, featured, stock, is_active, sizes, category_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      data.name,
      data.brand ?? '',
      data.description ?? '',
      Math.round(Number(data.priceCents) || 0),
      data.currency || 'COP',
      data.featured ? 1 : 0,
      Math.max(0, Math.round(Number(data.stock) || 0)),
      data.isActive === false ? 0 : 1,
      serializeSizes(data.sizes),
      categoryId,
    );
    return this.findById(Number(info.lastInsertRowid));
  },

  update(id, data) {
    const existing = this.findById(id);
    if (!existing) return null;

    const sets = [];
    const params = [];
    for (const [key, column] of Object.entries(UPDATABLE)) {
      if (data[key] === undefined) continue;
      let value = data[key];
      if (key === 'featured' || key === 'isActive') value = value ? 1 : 0;
      if (key === 'priceCents') value = Math.round(Number(value) || 0);
      if (key === 'stock') value = Math.max(0, Math.round(Number(value) || 0));
      sets.push(`${column} = ?`);
      params.push(value);
    }
    if (data.sizes !== undefined) {
      sets.push('sizes = ?');
      params.push(serializeSizes(data.sizes));
    }
    if (data.categorySlug !== undefined) {
      sets.push('category_id = ?');
      params.push(resolveCategoryId(data.categorySlug));
    }
    if (sets.length === 0) return existing;

    params.push(id);
    db.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  },

  remove(id) {
    const existing = this.findById(id);
    if (!existing) return null;
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return existing; // el caller borra el archivo de imagen
  },

  setImageUrl(id, imageUrl) {
    db.prepare('UPDATE products SET image_url = ? WHERE id = ?').run(imageUrl, id);
    return this.findById(id);
  },
};
