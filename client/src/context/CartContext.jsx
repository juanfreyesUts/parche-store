import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MAX_QTY, MIN_QTY } from '../config.js';

const STORAGE_KEY = 'parche_cart';
const CartContext = createContext(null);

const clamp = (n, max) => Math.max(MIN_QTY, Math.min(max, n));
const lineId = (productId, size) => `${productId}::${size ?? ''}`;
// Tope por línea: 12, o el stock si es menor.
const maxFor = (product) => Math.min(MAX_QTY, Number(product.stock) > 0 ? product.stock : MAX_QTY);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product, size = null, quantity = 1) {
    const id = lineId(product.id, size);
    const max = maxFor(product);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, quantity: clamp(i.quantity + quantity, max) } : i));
      }
      return [
        ...prev,
        {
          id,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          imageUrl: product.imageUrl,
          price: product.price,
          currency: product.currency,
          sizes: product.sizes ?? [],
          size: size ?? null,
          quantity: clamp(quantity, max),
          maxQty: max,
        },
      ];
    });
    setIsOpen(true);
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function setQuantity(id, quantity) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: clamp(quantity, i.maxQty) } : i)));
  }

  // Cambiar la talla de una línea; si ya existe otra línea con esa talla, las fusiona.
  function setSize(id, size) {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      const newId = lineId(item.productId, size);
      if (newId === id) return prev;
      const twin = prev.find((i) => i.id === newId);
      if (twin) {
        return prev
          .filter((i) => i.id !== id)
          .map((i) => (i.id === newId ? { ...i, quantity: clamp(i.quantity + item.quantity, i.maxQty) } : i));
      }
      return prev.map((i) => (i.id === id ? { ...i, id: newId, size } : i));
    });
  }

  function clear() {
    setItems([]);
  }

  const { count, subtotal } = useMemo(() => ({
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0),
  }), [items]);

  const value = {
    items, count, subtotal, isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem, removeItem, setQuantity, setSize, clear,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
