import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { adminApi } from '../api/client.js';
import { formatPrice } from '../utils/format.js';
import { ProductForm } from '../components/admin/ProductForm.jsx';

export function Admin() {
  const { token, user, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // producto | 'new' | null

  async function load() {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([adminApi.listProducts(token), adminApi.listCategories(token)]);
      setProducts(p);
      setCategories(c);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  function upsertLocal(saved) {
    setProducts((list) => {
      const exists = list.some((p) => p.id === saved.id);
      return exists ? list.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...list];
    });
  }

  async function toggleActive(product) {
    const updated = await adminApi.updateProduct(token, product.id, { isActive: !product.isActive });
    upsertLocal(updated);
  }

  async function remove(product) {
    if (!window.confirm(`¿Borrar "${product.name}"? Esto elimina también su imagen.`)) return;
    await adminApi.deleteProduct(token, product.id);
    setProducts((list) => list.filter((p) => p.id !== product.id));
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-bone-100/10 sticky top-0 bg-ink-950/90 backdrop-blur z-40">
        <div className="container-luxe flex h-16 items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl text-bone-50">Parche</span>
            <span className="text-gold-500 text-xs tracking-widest2 uppercase">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-bone-100/40">{user?.email}</span>
            <Link to="/" className="text-xs tracking-widest2 uppercase text-bone-100/60 hover:text-gold-500">Ver tienda</Link>
            <button onClick={logout} className="text-xs tracking-widest2 uppercase text-bone-100/60 hover:text-gold-500">Salir</button>
          </div>
        </div>
      </header>

      <main className="container-luxe py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-bone-50">Productos</h1>
            <p className="text-sm text-bone-100/50 mt-1">{products.length} en total</p>
          </div>
          <button onClick={() => setEditing('new')} className="btn-gold">+ Nuevo producto</button>
        </div>

        {loading && <p className="text-bone-100/50">Cargando…</p>}
        {error && <p className="text-red-400">{error}</p>}

        {!loading && !error && (
          <div className="overflow-x-auto border border-bone-100/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] tracking-widest2 uppercase text-bone-100/40 border-b border-bone-100/10">
                  <th className="p-3 font-normal">Imagen</th>
                  <th className="p-3 font-normal">Producto</th>
                  <th className="p-3 font-normal">Categoría</th>
                  <th className="p-3 font-normal">Precio</th>
                  <th className="p-3 font-normal">Stock</th>
                  <th className="p-3 font-normal">Estado</th>
                  <th className="p-3 font-normal text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className={`border-b border-bone-100/5 ${p.isActive ? '' : 'opacity-50'}`}>
                    <td className="p-3">
                      <div className="h-14 w-12 bg-ink-800 overflow-hidden flex items-center justify-center">
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
                          : <span className="text-[9px] text-bone-100/30 text-center px-1">sin foto</span>}
                      </div>
                    </td>
                    <td className="p-3">
                      <p className="text-bone-50">{p.name}</p>
                      <p className="text-xs text-bone-100/40">{p.brand}{p.featured ? ' · ★ destacado' : ''}</p>
                    </td>
                    <td className="p-3 text-bone-100/70">{p.category.name}</td>
                    <td className="p-3 text-bone-100/70 whitespace-nowrap">{formatPrice(p.price, p.currency)}</td>
                    <td className="p-3 text-bone-100/70">{p.stock}</td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleActive(p)}
                        className={`text-[11px] tracking-widest2 uppercase px-2 py-1 border ${
                          p.isActive ? 'border-emerald-500/40 text-emerald-400' : 'border-bone-100/20 text-bone-100/40'
                        }`}
                      >
                        {p.isActive ? 'Visible' : 'Oculto'}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-3 justify-end">
                        <button onClick={() => setEditing(p)} className="text-gold-500 hover:underline">Editar</button>
                        <button onClick={() => remove(p)} className="text-red-400 hover:underline">Borrar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {editing && (
        <ProductForm
          token={token}
          categories={categories}
          product={editing === 'new' ? null : editing}
          onSaved={upsertLocal}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
