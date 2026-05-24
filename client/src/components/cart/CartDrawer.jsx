import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatPrice } from '../../utils/format.js';
import { WHATSAPP_NUMBER } from '../../config.js';

export function CartDrawer() {
  const { items, count, subtotal, isOpen, closeCart, removeItem, setQuantity, setSize, clear } = useCart();
  const { user } = useAuth();

  function checkout() {
    // Sin valores monetarios: el precio lo confirma el vendedor en el chat,
    // así el cliente no puede alterarlo en el mensaje.
    const lines = items
      .map((i) => `• ${i.quantity}× ${i.name}${i.size ? ` (Talla ${i.size})` : ''}`)
      .join('\n');
    const message =
      `¡Hola Parche! Quiero confirmar mi pedido:\n\n${lines}` +
      (user ? `\n\nCliente: ${user.name} (${user.email})` : '');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[70] bg-ink-950/70 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Panel */}
      <aside
        className={`fixed right-0 top-0 z-[80] h-full w-full max-w-md bg-ink-900 border-l border-bone-100/10 flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-bone-100/10">
          <h2 className="font-display text-2xl text-bone-50">
            Tu bolsa <span className="text-gold-500 text-base">({count})</span>
          </h2>
          <button onClick={closeCart} className="text-bone-100/50 hover:text-bone-50 text-3xl leading-none">×</button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-3">
            <p className="text-bone-100/50">Tu bolsa está vacía.</p>
            <button onClick={closeCart} className="btn-ghost">Seguir comprando</button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {items.map((i) => (
                <div key={i.id} className="flex gap-4">
                  <div className="h-24 w-20 shrink-0 bg-ink-800 overflow-hidden flex items-center justify-center">
                    {i.imageUrl
                      ? <img src={i.imageUrl} alt={i.name} className="h-full w-full object-cover" />
                      : <span className="text-[9px] text-bone-100/30">sin foto</span>}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-widest2 text-bone-100/40">{i.brand}</p>
                        <p className="text-bone-50 truncate">{i.name}</p>
                      </div>
                      <button onClick={() => removeItem(i.id)} className="text-bone-100/40 hover:text-red-400 text-sm shrink-0">Eliminar</button>
                    </div>

                    <div className="mt-2 flex items-center gap-3 flex-wrap">
                      {i.sizes?.length > 0 && (
                        <label className="flex items-center gap-1 text-xs text-bone-100/60">
                          Talla
                          <select
                            value={i.size ?? ''}
                            onChange={(e) => setSize(i.id, e.target.value)}
                            className="bg-transparent border border-bone-100/20 px-2 py-1 text-bone-50 focus:outline-none focus:border-gold-500"
                          >
                            {i.sizes.map((s) => <option key={s} value={s} className="bg-ink-900">{s}</option>)}
                          </select>
                        </label>
                      )}

                      <div className="flex items-center border border-bone-100/20">
                        <button
                          onClick={() => setQuantity(i.id, i.quantity - 1)}
                          disabled={i.quantity <= 1}
                          className="px-3 py-1 text-bone-100/70 hover:text-gold-500 disabled:opacity-30"
                        >−</button>
                        <span className="px-3 text-sm text-bone-50 tabular-nums">{i.quantity}</span>
                        <button
                          onClick={() => setQuantity(i.id, i.quantity + 1)}
                          disabled={i.quantity >= i.maxQty}
                          className="px-3 py-1 text-bone-100/70 hover:text-gold-500 disabled:opacity-30"
                        >+</button>
                      </div>
                    </div>
                    {i.quantity >= i.maxQty && (
                      <p className="mt-1 text-[10px] text-bone-100/40">Máximo {i.maxQty} por artículo.</p>
                    )}

                    <p className="mt-2 font-display text-lg text-bone-50">{formatPrice(i.price * i.quantity, i.currency)}</p>
                  </div>
                </div>
              ))}

              <button onClick={clear} className="text-xs tracking-widest2 uppercase text-bone-100/40 hover:text-red-400">
                Vaciar bolsa
              </button>
            </div>

            <div className="border-t border-bone-100/10 px-6 py-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm tracking-widest2 uppercase text-bone-100/50">Subtotal</span>
                <span className="font-display text-2xl text-bone-50">{formatPrice(subtotal, items[0]?.currency || 'COP')}</span>
              </div>
              <button onClick={checkout} className="btn-gold w-full flex items-center justify-center gap-2">
                Confirmar compra y pagar
              </button>
              <p className="text-center text-[11px] text-bone-100/40">Te llevamos a WhatsApp para coordinar el pago y el envío.</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
