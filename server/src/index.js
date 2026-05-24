import express from 'express';
import cors from 'cors';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config/env.js';
import { initSchema } from './db/database.js';
import { ensureSuperAdmin } from './auth/ensureSuperAdmin.js';
import authRouter from './routes/auth.js';
import productsRouter from './routes/products.js';
import categoriesRouter from './routes/categories.js';
import adminRouter from './routes/admin.js';
import usersRouter from './routes/users.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

initSchema();
ensureSuperAdmin();

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

app.use(
  '/images',
  express.static(join(__dirname, '..', 'public', 'images'), {
    maxAge: '30d',
    fallthrough: false,
  }),
);

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth',       authRouter);
app.use('/api/products',   productsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/admin',      adminRouter);
app.use('/api/users',      usersRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`✔ API lista en http://localhost:${config.port}`);
});
