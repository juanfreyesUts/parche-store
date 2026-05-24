import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { config } from '../config/env.js';

const dbPath = resolve(config.dbPath);
mkdirSync(dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT NOT NULL UNIQUE,
      name          TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'buyer',
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      slug      TEXT NOT NULL UNIQUE,
      name      TEXT NOT NULL,
      tagline   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      slug         TEXT NOT NULL UNIQUE,
      name         TEXT NOT NULL,
      brand        TEXT NOT NULL,
      description  TEXT NOT NULL,
      price_cents  INTEGER NOT NULL,
      currency     TEXT NOT NULL DEFAULT 'COP',
      image_url    TEXT NOT NULL DEFAULT '',
      featured     INTEGER NOT NULL DEFAULT 0,
      stock        INTEGER NOT NULL DEFAULT 0,
      is_active    INTEGER NOT NULL DEFAULT 1,
      sizes        TEXT NOT NULL DEFAULT '[]',
      category_id  INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
  `);

  // La columna debe existir (en BD viejas) antes de indexarla.
  migrate();
  db.exec('CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active)');
}

// Migraciones idempotentes para bases de datos ya existentes.
function migrate() {
  const columns = db.prepare('PRAGMA table_info(products)').all();
  const has = (name) => columns.some((c) => c.name === name);
  if (!has('is_active')) {
    db.exec('ALTER TABLE products ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1');
  }
  if (!has('sizes')) {
    db.exec("ALTER TABLE products ADD COLUMN sizes TEXT NOT NULL DEFAULT '[]'");
  }
}
