# Imágenes de productos

Organiza las imágenes por categoría usando el `slug` del producto como nombre de archivo:

```
public/images/
├── hero/hero.jpg                          ← imagen del encabezado (opcional)
├── deportiva/{slug}.{jpg|webp|png|avif}
├── perfumes/{slug}.{jpg|webp|png|avif}
├── relojes/{slug}.{jpg|webp|png|avif}
├── bolsos/{slug}.{jpg|webp|png|avif}
└── gorras/{slug}.{jpg|webp|png|avif}
```

## Slugs disponibles (nombra los archivos exactamente así)

| Categoría | Archivo esperado                                  |
|-----------|---------------------------------------------------|
| deportiva | `camiseta-colombia-local-2026.{ext}`              |
| deportiva | `camiseta-colombia-visitante-2026.{ext}`          |
| deportiva | `chaqueta-entrenamiento-colombia.{ext}`           |
| perfumes  | `noir-imperial.{ext}` · `oud-royale.{ext}` · `rose-eternelle.{ext}` |
| relojes   | `chrono-onyx.{ext}` · `heritage-gold.{ext}`       |
| bolsos    | `tote-monogram.{ext}` · `clutch-velour.{ext}`     |
| gorras    | `cap-noir-essence.{ext}` · `cap-ivoire-edit.{ext}`|

## Imagen del hero (encabezado)

Coloca tu foto en `hero/hero.jpg`. El frontend la usa automáticamente; si
no existe, muestra un fondo premium con el acento tricolor (sin imagen rota).
El hero **no** se gestiona con `images:sync` (no es un producto) — basta con
dejar el archivo ahí. Recomendado: 2400 px de ancho, < 400 KB.

## Cargar imágenes

**Opción A — masivo (recomendado para el catálogo inicial):**

1. Copia los archivos en las carpetas siguiendo la convención de arriba.
2. Ejecuta `npm run images:sync` desde la raíz.

El script recorre las carpetas, hace match con `slug` y actualiza la columna `image_url` de cada producto.

**Opción B — por producto vía API:**

```bash
# Obtén el token con POST /api/auth/login (cuenta super_admin) y usa el id del producto:
curl -X POST http://localhost:4000/api/admin/products/1/image \
  -H "Authorization: Bearer TU_JWT" \
  -F "image=@./noir.jpg"
```

## Recomendaciones de optimización

- **Formato:** WebP (mejor compresión que JPEG sin pérdida visible).
- **Tamaño:** máx 1600 px en el lado largo. Para hero, 2400 px.
- **Peso:** < 200 KB por imagen.
- **Tool rápida:** [squoosh.app](https://squoosh.app/) (online, sin upload a terceros).
