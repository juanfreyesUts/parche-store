import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initSchema } from '../db/database.js';

initSchema();

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMAGES_ROOT = join(__dirname, '..', '..', 'public', 'images');
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

const categories = db.prepare('SELECT slug FROM categories ORDER BY slug').all();
const updateImage = db.prepare('UPDATE products SET image_url = ? WHERE slug = ?');

let updated = 0;
let skipped = 0;
const missing = [];

for (const cat of categories) {
  const dir = join(IMAGES_ROOT, cat.slug);
  if (!existsSync(dir)) continue;

  for (const file of readdirSync(dir)) {
    const { name: slug, ext } = parse(file);
    if (slug.startsWith('.')) continue; // .gitkeep, .DS_Store, etc.
    if (!ALLOWED_EXT.has(ext.toLowerCase())) continue;

    const result = updateImage.run(`/images/${cat.slug}/${file}`, slug);
    if (result.changes > 0) {
      console.log(`✔ ${cat.slug}/${file}  →  ${slug}`);
      updated++;
    } else {
      missing.push(`${cat.slug}/${file}`);
      skipped++;
    }
  }
}

console.log('');
console.log(`✔ ${updated} producto(s) actualizado(s).`);
if (skipped > 0) {
  console.log(`⚠ ${skipped} archivo(s) sin producto con slug coincidente:`);
  for (const m of missing) console.log(`   - ${m}`);
}
