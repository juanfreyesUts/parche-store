import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 4000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath: process.env.DB_PATH || './data/parche.db',
  jwtSecret: process.env.JWT_SECRET || 'dev-insecure-secret-cambia-esto',
  superAdmin: {
    email: (process.env.SUPER_ADMIN_EMAIL || 'juanferneira1@gmail.com').toLowerCase(),
    password: process.env.SUPER_ADMIN_PASSWORD || '',
  },
};
