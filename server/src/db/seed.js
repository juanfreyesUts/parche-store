import { db, initSchema } from './database.js';

initSchema();

const categories = [
  { slug: 'deportiva', name: 'Ropa Deportiva', tagline: 'La nueva edición de la tricolor' },
  { slug: 'perfumes',  name: 'Perfumes',       tagline: 'Fragancias que dejan huella' },
  { slug: 'relojes',   name: 'Relojes',        tagline: 'Tiempo en su forma más pura' },
  { slug: 'bolsos',    name: 'Bolsos',         tagline: 'Piezas atemporales de autor' },
  { slug: 'gorras',    name: 'Gorras',         tagline: 'Streetwear de alta gama' },
];

// El campo image_url se llena después subiendo las fotos reales:
//   - masivo:  npm run images:sync   (archivos en public/images/{categoria}/{slug}.ext)
//   - por API: POST /api/uploads/products/:slug/image
const products = [
  // Ropa deportiva — Selección Colombia
  { slug: 'camiseta-colombia-local-2026',     name: 'Camiseta Selección Colombia · Local 2026',     brand: 'Edición Oficial', category: 'deportiva', price_cents: 29990000, stock: 60, featured: 1, sizes: ['S', 'M', 'L', 'XL'],
    description: 'Nueva edición de la camiseta de la tricolor. Tejido transpirable con escudo bordado.' },
  { slug: 'camiseta-colombia-visitante-2026', name: 'Camiseta Selección Colombia · Visitante 2026', brand: 'Edición Oficial', category: 'deportiva', price_cents: 29990000, stock: 45, featured: 1, sizes: ['S', 'M', 'L', 'XL'],
    description: 'Versión visitante de la nueva colección. Corte atlético y detalles tonales.' },
  { slug: 'chaqueta-entrenamiento-colombia',  name: 'Chaqueta de Entrenamiento Colombia',           brand: 'Edición Oficial', category: 'deportiva', price_cents: 24990000, stock: 30, featured: 0, sizes: ['S', 'M', 'L', 'XL'],
    description: 'Chaqueta cortavientos para entreno y calle. Cremallera completa y capucha ajustable.' },

  // Perfumes
  { slug: 'noir-imperial',  name: 'Noir Impérial',  brand: 'Maison Vellaire', category: 'perfumes', price_cents: 45990000, stock: 12, featured: 1,
    description: 'Un acorde oriental con notas de oud, ámbar y vainilla de Madagascar. 100 ml.' },
  { slug: 'oud-royale',     name: 'Oud Royale',     brand: 'Atelier 1820',    category: 'perfumes', price_cents: 52990000, stock: 8,  featured: 0,
    description: 'Oud cambodiano envejecido tres años. Profundo, especiado, inconfundible.' },
  { slug: 'rose-eternelle', name: 'Rose Éternelle', brand: 'Maison Vellaire', category: 'perfumes', price_cents: 39990000, stock: 18, featured: 0,
    description: 'Rosa de Grasse, peonía blanca y un fondo discreto de pachulí.' },

  // Relojes
  { slug: 'chrono-onyx',   name: 'Chrono Onyx',   brand: 'Verdant Horology', category: 'relojes', price_cents: 289000000, stock: 5, featured: 1,
    description: 'Cronógrafo automático en acero PVD negro. Esfera de ónix natural.' },
  { slug: 'heritage-gold', name: 'Heritage Gold', brand: 'Verdant Horology', category: 'relojes', price_cents: 379000000, stock: 3, featured: 0,
    description: 'Oro rosa 18k, movimiento suizo manufactura. Edición limitada.' },

  // Bolsos
  { slug: 'tote-monogram', name: 'Tote Monogram', brand: 'Casa Beaumont', category: 'bolsos', price_cents: 189000000, stock: 9,  featured: 0,
    description: 'Cuero saffiano italiano, herrajes en latón pulido. Hecho a mano.' },
  { slug: 'clutch-velour', name: 'Clutch Velour', brand: 'Casa Beaumont', category: 'bolsos', price_cents: 129000000, stock: 14, featured: 0,
    description: 'Terciopelo italiano con interior en seda. Para noches inolvidables.' },

  // Gorras
  { slug: 'cap-noir-essence', name: 'Cap Noir Essence',   brand: 'Parche Studio', category: 'gorras', price_cents: 14990000, stock: 32, featured: 0,
    description: 'Sarga premium con bordado tonal. Silueta unstructured.' },
  { slug: 'cap-ivoire-edit',  name: 'Cap Ivoire Edition', brand: 'Parche Studio', category: 'gorras', price_cents: 16990000, stock: 21, featured: 0,
    description: 'Algodón orgánico color marfil. Cierre metálico grabado.' },
];

const insertCategory = db.prepare(`
  INSERT INTO categories (slug, name, tagline) VALUES (?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET name = excluded.name, tagline = excluded.tagline
`);

const findCategory = db.prepare('SELECT id FROM categories WHERE slug = ?');

// image_url NO se incluye: queda en '' por defecto en altas nuevas y NO se
// sobreescribe al re-sembrar, para no borrar las fotos ya subidas.
// Precios en pesos colombianos. price_cents guarda centavos (pesos × 100);
// el formateo es-CO muestra el valor sin decimales: $ 299.900.
const insertProduct = db.prepare(`
  INSERT INTO products (slug, name, brand, description, price_cents, currency, featured, stock, sizes, category_id)
  VALUES (?, ?, ?, ?, ?, 'COP', ?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    name        = excluded.name,
    brand       = excluded.brand,
    description = excluded.description,
    price_cents = excluded.price_cents,
    currency    = excluded.currency,
    featured    = excluded.featured,
    stock       = excluded.stock,
    sizes       = excluded.sizes,
    category_id = excluded.category_id
`);

db.exec('BEGIN');
try {
  for (const c of categories) {
    insertCategory.run(c.slug, c.name, c.tagline);
  }
  for (const p of products) {
    const cat = findCategory.get(p.category);
    if (!cat) throw new Error(`Categoría no encontrada: ${p.category}`);
    insertProduct.run(
      p.slug, p.name, p.brand, p.description,
      p.price_cents, p.featured, p.stock, JSON.stringify(p.sizes ?? []), cat.id,
    );
  }
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}

console.log(`✔ Seed completado: ${categories.length} categorías, ${products.length} productos (sin imágenes — súbelas con npm run images:sync).`);
