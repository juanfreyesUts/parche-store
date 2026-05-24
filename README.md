# Parche · Maison

Landing premium para una tienda de perfumes, relojes, bolsos y gorras.
Monorepo con frontend y backend integrados en el mismo proyecto.

## Stack

| Capa     | Tecnología                                   |
|----------|----------------------------------------------|
| Frontend | React 18 · Vite · Tailwind CSS               |
| Backend  | Node.js (≥22.5) · Express · `node:sqlite`    |
| Orquesta | npm workspaces ligero + `concurrently`       |

## Estructura

```
parche.store/
├── package.json          → scripts raíz (dev / build / seed)
├── client/               → React + Vite
│   ├── index.html
│   ├── vite.config.js    → proxy /api y /images → http://localhost:4000
│   └── src/
│       ├── api/          → cliente fetch (público + admin)
│       ├── pages/        → Home (landing) + Admin (panel)
│       ├── components/
│       │   ├── layout/   → Navbar, Footer
│       │   ├── sections/ → Hero, Categories, FeaturedProducts, Story, Newsletter
│       │   ├── admin/    → ProductForm, ImageManager
│       │   └── ui/       → ProductCard
│       ├── hooks/        → useFetch
│       ├── styles/       → Tailwind + capa de componentes
│       └── utils/        → format
└── server/               → Express
    ├── data/             → parche.db (SQLite, generado)
    ├── public/images/    → archivos servidos en /images (products/, hero/, ...)
    └── src/
        ├── config/       → env
        ├── auth/         → ensureSuperAdmin, roles (super_admin/admin/buyer)
        ├── db/           → database.js (schema + migración) + seed.js
        ├── repositories/ → product (CRUD), category, user
        ├── routes/       → auth, products, categories, admin (catálogo), users (roles)
        ├── middleware/   → errorHandler, auth (authenticate + requireRole), productImageUpload
        ├── scripts/      → syncLocalImages.js (npm run images:sync)
        ├── utils/        → slugify, imageFiles, password (scrypt), jwt
        └── index.js      → bootstrap
```

> El backend usa el módulo SQLite **nativo de Node** (`node:sqlite`),
> disponible sin flags desde Node 23 y estable en Node 24+. **Sin
> compilación nativa, sin Python, sin Visual Studio Build Tools.**

## Primer arranque

```powershell
# 1. Instalar dependencias (raíz + client + server)
npm run install:all

# 2. Sembrar la base de datos SQLite con categorías y productos demo
npm run seed

# 3. Levantar frontend y backend en paralelo
npm run dev
```

- Frontend → http://localhost:5173
- API      → http://localhost:4000/api

El cliente usa `/api/*` y Vite hace proxy al backend, así que todo
funciona en un solo origen durante desarrollo.

## Carrito de compras

Carrito del lado del cliente, persistido en `localStorage` (sobrevive recargas),
disponible para invitados y usuarios logueados. Se abre desde el ícono de bolsa
en el navbar.

- **Agregar / eliminar** artículos.
- **Cantidad** por línea con tope **1–12** (o el stock, si es menor).
- **Talla por artículo**: las prendas tienen tallas (`sizes`, ej. S/M/L/XL);
  se elige en la tarjeta al agregar y se puede cambiar dentro del carrito.
  Cambiar a una talla ya presente fusiona las líneas. Productos sin tallas
  (perfumes, relojes, bolsos) no muestran selector.
- **Confirmar compra y pagar** → abre WhatsApp con un mensaje prearmado
  (artículos, tallas, cantidades y total; incluye nombre/email si hay sesión).

> El número de WhatsApp es un **placeholder** en
> [`client/src/config.js`](client/src/config.js) (`WHATSAPP_NUMBER`).
> Cámbialo por el real cuando definas los detalles del checkout.

Las tallas se administran por producto desde el panel `/admin` (campo
"Tallas, separadas por coma") o vía la API admin (`sizes: ["S","M","L"]`).

## Cuentas y roles

La plataforma tiene tres roles, con autenticación por **JWT** y contraseñas
hasheadas con `scrypt` (nativo de Node, sin dependencias que compilen):

| Rol | Productos y tallas | Usuarios y permisos | Comprar |
|-----|:--:|:--:|:--:|
| **super_admin** | ✔ | ✔ | ✔ |
| **admin** | ✔ | — | ✔ |
| **buyer** (comprador) | — | — | ✔ |

- **super_admin** — se crea/asegura al arrancar desde `SUPER_ADMIN_EMAIL` /
  `SUPER_ADMIN_PASSWORD` en `server/.env` (por defecto `juanferneira1@gmail.com`).
  Si ese email ya está registrado, se **promueve** a super_admin sin tocar su
  contraseña. Nadie puede auto-asignarse este rol.
- **admin** — lo asigna un super_admin desde el módulo de usuarios. Gestiona el
  catálogo (productos, tallas, imágenes) pero no ve usuarios.
- **buyer** (comprador) — registro abierto en `/registro`. Todo registro nuevo
  nace como comprador.

### Gestión de productos (misma interfaz)

`super_admin` y `admin` gestionan el catálogo **desde la propia tienda**: al
iniciar sesión ven en cada producto los controles de Editar / Visible-Oculto /
Borrar y un botón "+ Nuevo producto", además de los productos ocultos. Los
compradores ven la tienda sin esos controles. (También existe la vista de tabla
en `/admin`, accesible para ambos roles gestores.)

### Módulo de usuarios (solo super_admin)

En **`/usuarios`** el super administrador ve el listado de cuentas y cambia el
rol de cada una (otorga o quita permisos). Protecciones: no puede cambiar su
propio rol ni dejar el sistema sin ningún super administrador.
Endpoints: `GET /api/users`, `PATCH /api/users/:id` (`{ role }`).

Endpoints de auth: `POST /api/auth/register`, `POST /api/auth/login`,
`GET /api/auth/me`. El login devuelve `{ token, user }`; el cliente guarda el
token y lo envía como `Authorization: Bearer <token>`. Las rutas `/api/admin/*`
exigen un token válido **con rol `super_admin`** (401 sin token, 403 si el rol
no corresponde).

## Panel de administración

Abre **http://localhost:5173/admin**. Si no has iniciado sesión te lleva a
`/login`; entra con la cuenta de super admin. Desde ahí puedes, sin tocar código:

- Crear, editar y borrar productos.
- **Ocultar/mostrar** productos (campo `is_active`) sin perder sus datos.
- Subir, **reemplazar** (borra la imagen anterior sola) o quitar la imagen de
  cada producto, arrastrando y soltando.

Es el método recomendado para operar el catálogo día a día.

## Endpoints

| Método | Ruta                                  | Auth  | Descripción                                  |
|--------|---------------------------------------|-------|----------------------------------------------|
| GET    | `/api/health`                         | —     | Healthcheck                                  |
| POST   | `/api/auth/register`                  | —     | Registro de comprador (rol `buyer`)          |
| POST   | `/api/auth/login`                     | —     | Login → `{ token, user }`                    |
| GET    | `/api/auth/me`                        | jwt   | Usuario de la sesión actual                  |
| GET    | `/api/users`                          | super | Listado de usuarios                          |
| PATCH  | `/api/users/:id`                      | super | Cambiar rol (`{ role }`)                     |
| GET    | `/api/categories`                     | —     | Categorías (cuenta solo productos visibles)  |
| GET    | `/api/products`                       | —     | Productos **visibles** (`?category=&featured=`) |
| GET    | `/api/products/:slug`                 | —     | Detalle de un producto visible               |
| GET    | `/api/admin/products`                 | admin | Todos los productos (incl. ocultos)          |
| POST   | `/api/admin/products`                 | admin | Crear producto                               |
| PATCH  | `/api/admin/products/:id`             | admin | Editar (incl. `isActive`, `featured`, etc.)  |
| DELETE | `/api/admin/products/:id`             | admin | Borrar producto + su imagen                  |
| POST   | `/api/admin/products/:id/image`       | admin | Subir/reemplazar imagen (borra la anterior)  |
| DELETE | `/api/admin/products/:id/image`       | admin | Quitar imagen                                |
| GET    | `/images/...`                         | —     | Sirve los archivos de `server/public/images/`|

Auth: `jwt` = header `Authorization: Bearer <token>`; `admin` = rol `super_admin` o `admin`; `super` = solo `super_admin`.

## Imágenes de productos

Dos métodos, complementarios:

### A. Panel / API (recomendado para el día a día)

Imágenes con **nombre único** en `server/public/images/products/`. El sistema
las renombra, registra la URL en la base de datos y, al reemplazar o borrar,
**elimina el archivo viejo automáticamente** — sin convención de slugs.

Por API (obtén el token con `POST /api/auth/login`):
```bash
curl -X POST http://localhost:4000/api/admin/products/1/image \
  -H "Authorization: Bearer TU_JWT" \
  -F "image=@./camiseta.jpg"
```
Restricciones: `jpeg`/`png`/`webp`/`avif`, máx 5 MB.

### B. Carga masiva por slugs (siembra inicial)

Para cargar muchas imágenes de una vez: copia archivos en
`server/public/images/{categoria}/{slug}.{ext}` y ejecuta:
```powershell
npm run images:sync
```
Detalles y tabla de slugs en [`server/public/images/README.md`](server/public/images/README.md).

## Variables de entorno

Copia `server/.env.example` a `server/.env` y ajústalo si lo necesitas.

```
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DB_PATH=./data/parche.db
JWT_SECRET=cambia-esto-en-produccion              # firma de los JWT (openssl rand -hex 32)
SUPER_ADMIN_EMAIL=admin@parche.store              # cuenta de super admin (se crea al arrancar)
SUPER_ADMIN_PASSWORD=cambia-esta-clave-segura
```

## Build de producción

```powershell
npm run build      # genera client/dist
npm start          # arranca el backend
```

Para una fase siguiente, el backend puede servir `client/dist` como
estático y eliminar el proxy. La arquitectura ya está separada por capas
(routes → repositories → db) para escalar sin refactor.
