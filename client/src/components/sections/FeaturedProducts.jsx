import { useEffect, useMemo, useState } from 'react';
import { api, adminApi } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { isManager } from '../../utils/roles.js';
import { ProductCard } from '../ui/ProductCard.jsx';
import { ProductForm } from '../admin/ProductForm.jsx';

const FILTERS = [
  { key: 'all',       label: 'Todo' },
  { key: 'deportiva', label: 'Deportiva' },
  { key: 'perfumes',  label: 'Perfumes' },
  { key: 'relojes',   label: 'Relojes' },
  { key: 'bolsos',    label: 'Bolsos' },
  { key: 'gorras',    label: 'Gorras' },
];

export function FeaturedProducts() {
  const { user, token } = useAuth();
  const isAdmin = isManager(user);

  const [filter, setFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // producto | 'new' | null

  // El admin ve todos (incl. ocultos); el público solo los activos.
  async function load() {
    setLoading(true);
    try {
      const list = isAdmin ? await adminApi.listProducts(token) : await api.getProducts();
      setProducts(list);
      setError(null);
    } catch {
      setError('No pudimos cargar los productos. Verifica que el servidor esté corriendo.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [isAdmin, token]);
  useEffect(() => { if (isAdmin) api.getCategories().then(setCategories).catch(() => {}); }, [isAdmin]);

  const visible = useMemo(() => {
    if (filter === 'all') return products;
    return products.filter((p) => p.category.slug === filter);
  }, [products, filter]);

  function upsert(saved) {
    setProducts((list) => {
      const exists = list.some((p) => p.id === saved.id);
      return exists ? list.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...list];
    });
  }

  async function toggleActive(product) {
    const updated = await adminApi.updateProduct(token, product.id, { isActive: !product.isActive });
    upsert(updated);
  }

  async function remove(product) {
    if (!window.confirm(`¿Eliminar "${product.name}"? También se borra su imagen.`)) return;
    await adminApi.deleteProduct(token, product.id);
    setProducts((list) => list.filter((p) => p.id !== product.id));
  }

  return (
    <section id="coleccion" className="py-28 border-t border-bone-100/5">
      <div className="container-luxe">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14">
          <div>
            <p className="eyebrow mb-4">Colección</p>
            <h2 className="headline text-4xl md:text-5xl">Las piezas de esta temporada</h2>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 text-[11px] tracking-widest2 uppercase border transition-colors ${
                  filter === f.key
                    ? 'border-gold-500 text-gold-500'
                    : 'border-bone-100/15 text-bone-100/60 hover:border-bone-100/40'
                }`}
              >
                {f.label}
              </button>
            ))}
            {isAdmin && (
              <button onClick={() => setEditing('new')} className="btn-gold py-2 px-4 text-[11px] ml-2">
                + Nuevo producto
              </button>
            )}
          </div>
        </div>

        {loading && <p className="text-bone-100/50">Cargando colección…</p>}
        {error   && <p className="text-red-400">{error}</p>}

        {!loading && !error && (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                admin={isAdmin ? {
                  onEdit: () => setEditing(p),
                  onDelete: () => remove(p),
                  onToggleActive: () => toggleActive(p),
                } : null}
              />
            ))}
          </div>
        )}
      </div>

      {editing && (
        <ProductForm
          token={token}
          categories={categories}
          product={editing === 'new' ? null : editing}
          onSaved={upsert}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
