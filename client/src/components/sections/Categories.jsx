import { api } from '../../api/client.js';
import { useFetch } from '../../hooks/useFetch.js';

export function Categories() {
  const { data: categories, loading, error } = useFetch(() => api.getCategories(), []);

  return (
    <section id="categorias" className="py-28">
      <div className="container-luxe">
        <div className="flex items-end justify-between gap-8 mb-14">
          <div>
            <p className="eyebrow mb-4">Universos</p>
            <h2 className="headline text-4xl md:text-5xl">Cuatro casas, una visión</h2>
          </div>
          <div className="hairline hidden md:block self-end mb-3" />
        </div>

        {loading && <p className="text-bone-100/50">Cargando categorías…</p>}
        {error   && <p className="text-red-400">No pudimos cargar las categorías.</p>}

        {categories && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <a
                key={c.slug}
                href="#coleccion"
                className="group relative overflow-hidden border border-bone-100/10 bg-ink-800/40 p-8 hover:border-gold-500/60 transition-all duration-500"
              >
                <span className="absolute -top-10 -right-10 h-24 w-24 rounded-full bg-gold-500/10 blur-2xl group-hover:bg-gold-500/30 transition-all" />
                <p className="text-xs tracking-widest2 uppercase text-gold-500">{String(c.productCount).padStart(2, '0')} piezas</p>
                <h3 className="font-display text-3xl text-bone-50 mt-3">{c.name}</h3>
                <p className="mt-3 text-sm text-bone-100/60 leading-relaxed">{c.tagline}</p>
                <p className="mt-6 text-xs tracking-widest2 uppercase text-bone-100/40 group-hover:text-gold-500 transition-colors">
                  Descubrir →
                </p>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
