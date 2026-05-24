import { useState } from 'react';
import { formatPrice } from '../../utils/format.js';
import { useCart } from '../../context/CartContext.jsx';

export function ProductCard({ product, admin = null }) {
  const { addItem } = useCart();
  const hasSizes = product.sizes?.length > 0;
  const [size, setSize] = useState(hasSizes ? product.sizes[0] : null);
  const soldOut = product.stock <= 0;
  const hidden = admin && !product.isActive;

  return (
    <article className={`group flex flex-col ${hidden ? 'opacity-60' : ''}`}>
      <div className="relative overflow-hidden bg-ink-800 aspect-[4/5]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-800 to-ink-900 border border-bone-100/5">
            <div className="text-center px-6">
              <span className="block font-display text-5xl text-bone-100/15">Parche</span>
              <span className="mt-3 block text-[10px] tracking-widest2 uppercase text-bone-100/30">
                Imagen próximamente
              </span>
            </div>
          </div>
        )}
        {product.featured && (
          <span className="absolute top-4 left-4 text-[10px] tracking-widest2 uppercase text-gold-500 bg-ink-950/70 px-3 py-1 border border-gold-500/40">
            Selección
          </span>
        )}
        {soldOut && (
          <span className="absolute top-4 right-4 text-[10px] tracking-widest2 uppercase text-bone-100/80 bg-ink-950/80 px-3 py-1 border border-bone-100/20">
            Agotado
          </span>
        )}
        {hidden && (
          <span className="absolute bottom-4 left-4 text-[10px] tracking-widest2 uppercase text-bone-100/80 bg-ink-950/80 px-3 py-1 border border-bone-100/20">
            Oculto
          </span>
        )}
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest2 text-bone-100/40">{product.brand}</p>
          <h3 className="font-display text-xl text-bone-50 mt-1 group-hover:text-gold-500 transition-colors">
            {product.name}
          </h3>
        </div>
        <p className="font-display text-xl text-bone-50 whitespace-nowrap">
          {formatPrice(product.price, product.currency)}
        </p>
      </div>
      <p className="mt-2 text-sm text-bone-100/55 line-clamp-2">{product.description}</p>

      {hasSizes && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`min-w-9 px-2 py-1 text-xs tracking-widest2 uppercase border transition-colors ${
                size === s ? 'border-gold-500 text-gold-500' : 'border-bone-100/15 text-bone-100/60 hover:border-bone-100/40'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={soldOut}
        onClick={() => addItem(product, size, 1)}
        className="btn-gold mt-4 w-full text-[11px] py-3 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {soldOut ? 'Agotado' : 'Añadir a la bolsa'}
      </button>

      {admin && (
        <div className="mt-3 flex items-center gap-2 border-t border-bone-100/10 pt-3">
          <button
            type="button"
            onClick={admin.onEdit}
            className="flex-1 text-[11px] tracking-widest2 uppercase border border-bone-100/20 text-bone-100/70 hover:border-gold-500 hover:text-gold-500 py-2 transition-colors"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={admin.onToggleActive}
            className={`text-[11px] tracking-widest2 uppercase px-3 py-2 border transition-colors ${
              product.isActive
                ? 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10'
                : 'border-bone-100/20 text-bone-100/40 hover:border-bone-100/40'
            }`}
            title={product.isActive ? 'Visible para clientes' : 'Oculto para clientes'}
          >
            {product.isActive ? 'Visible' : 'Oculto'}
          </button>
          <button
            type="button"
            onClick={admin.onDelete}
            className="text-[11px] tracking-widest2 uppercase px-3 py-2 border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors"
          >
            Borrar
          </button>
        </div>
      )}
    </article>
  );
}
