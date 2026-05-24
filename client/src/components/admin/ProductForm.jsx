import { useState } from 'react';
import { adminApi } from '../../api/client.js';
import { ImageManager } from './ImageManager.jsx';

const EMPTY = {
  name: '', brand: '', categorySlug: '', description: '',
  price: '', currency: 'COP', stock: 0, featured: false, isActive: true, sizes: '',
};

export function ProductForm({ token, categories, product, onSaved, onClose }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(
    product
      ? {
          name: product.name, brand: product.brand, categorySlug: product.category.slug,
          description: product.description, price: product.price, currency: product.currency,
          stock: product.stock, featured: product.featured, isActive: product.isActive,
          sizes: (product.sizes ?? []).join(', '),
        }
      : { ...EMPTY, categorySlug: categories[0]?.slug ?? '' },
  );
  const [current, setCurrent] = useState(product); // para el ImageManager tras crear
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const payload = {
      name: form.name,
      brand: form.brand,
      categorySlug: form.categorySlug,
      description: form.description,
      priceCents: Math.round(Number(form.price) * 100),
      currency: form.currency,
      stock: Number(form.stock),
      featured: form.featured,
      isActive: form.isActive,
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      const saved = current
        ? await adminApi.updateProduct(token, current.id, payload)
        : await adminApi.createProduct(token, payload);
      setCurrent(saved);
      onSaved(saved);
    } catch (e2) {
      setError(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full bg-transparent border border-bone-100/20 px-3 py-2 text-bone-50 placeholder:text-bone-100/30 focus:outline-none focus:border-gold-500 transition-colors';
  const label = 'block text-[11px] tracking-widest2 uppercase text-bone-100/50 mb-2';

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink-950/80 backdrop-blur-sm p-4 md:p-10">
      <div className="w-full max-w-4xl bg-ink-900 border border-bone-100/10 my-auto">
        <div className="flex items-center justify-between border-b border-bone-100/10 px-6 py-4">
          <h3 className="font-display text-2xl text-bone-50">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h3>
          <button onClick={onClose} className="text-bone-100/50 hover:text-bone-50 text-2xl leading-none">×</button>
        </div>

        <div className="grid gap-8 p-6 md:grid-cols-[1fr_280px]">
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className={label}>Nombre *</label>
              <input className={field} value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={label}>Marca</label>
                <input className={field} value={form.brand} onChange={(e) => set('brand', e.target.value)} />
              </div>
              <div>
                <label className={label}>Categoría *</label>
                <select className={field} value={form.categorySlug} onChange={(e) => set('categorySlug', e.target.value)} required>
                  {categories.map((c) => <option key={c.slug} value={c.slug} className="bg-ink-900">{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={label}>Precio *</label>
                <input type="number" step="0.01" min="0" className={field} value={form.price} onChange={(e) => set('price', e.target.value)} required />
              </div>
              <div>
                <label className={label}>Moneda</label>
                <input className={field} value={form.currency} onChange={(e) => set('currency', e.target.value)} />
              </div>
              <div>
                <label className={label}>Stock</label>
                <input type="number" min="0" className={field} value={form.stock} onChange={(e) => set('stock', e.target.value)} />
              </div>
            </div>
            <div>
              <label className={label}>Descripción</label>
              <textarea rows={3} className={field} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <div>
              <label className={label}>Tallas (separadas por coma)</label>
              <input className={field} value={form.sizes} onChange={(e) => set('sizes', e.target.value)} placeholder="S, M, L, XL — déjalo vacío si no aplica" />
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-bone-100/70 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="accent-gold-500" />
                Destacado
              </label>
              <label className="flex items-center gap-2 text-sm text-bone-100/70 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-gold-500" />
                Visible en la web
              </label>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={busy} className="btn-gold">{busy ? 'Guardando…' : 'Guardar'}</button>
              <button type="button" onClick={onClose} className="btn-ghost">Cerrar</button>
            </div>
          </form>

          <div>
            <p className={label}>Imagen</p>
            {current ? (
              <ImageManager token={token} product={current} onChange={(p) => { setCurrent(p); onSaved(p); }} />
            ) : (
              <div className="border border-dashed border-bone-100/15 p-6 text-center text-xs text-bone-100/40 aspect-[4/5] flex items-center justify-center">
                Guarda el producto primero para poder subir su imagen.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
