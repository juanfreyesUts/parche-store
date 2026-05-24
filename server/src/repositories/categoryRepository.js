import { db } from '../db/database.js';

export const categoryRepository = {
  findAll() {
    return db.prepare(`
      SELECT c.slug, c.name, c.tagline,
             COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name
    `).all().map((r) => ({
      slug: r.slug,
      name: r.name,
      tagline: r.tagline,
      productCount: r.product_count,
    }));
  },
};
