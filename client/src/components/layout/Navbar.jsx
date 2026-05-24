import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { isManager, isSuperAdmin } from '../../utils/roles.js';

const LINKS = [
  { href: '#coleccion',  label: 'Colección' },
  { href: '#categorias', label: 'Categorías' },
  { href: '#historia',   label: 'Historia' },
  { href: '#contacto',   label: 'Contacto' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { count, openCart } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-ink-950/85 backdrop-blur-md border-b border-bone-100/5' : 'bg-transparent'
      }`}
    >
      <div className="container-luxe flex h-20 items-center justify-between">
        <a href="#top" className="flex items-baseline gap-2">
          <span className="font-display text-2xl text-bone-50">Parche</span>
          <span className="text-gold-500 text-xs tracking-widest2 uppercase">Maison</span>
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-xs tracking-[0.22em] uppercase text-bone-100/70 hover:text-gold-500 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <button
            onClick={openCart}
            aria-label="Abrir bolsa"
            className="relative text-bone-100/80 hover:text-gold-500 transition-colors"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
              <path d="M9 7a3 3 0 0 1 6 0" strokeLinecap="round" />
            </svg>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-gold-500 text-ink-950 text-[10px] font-medium">
                {count}
              </span>
            )}
          </button>

          <div className="hidden md:flex items-center gap-5">
          {user ? (
            <>
              {isManager(user) && (
                <a href="#coleccion" className="text-[10px] tracking-widest2 uppercase text-gold-500 border border-gold-500/40 px-2 py-1">
                  Modo admin
                </a>
              )}
              {isSuperAdmin(user) && (
                <Link to="/usuarios" className="text-xs tracking-[0.22em] uppercase text-bone-100/70 hover:text-gold-500">
                  Usuarios
                </Link>
              )}
              <span className="text-xs tracking-[0.18em] uppercase text-bone-100/60">
                Hola, {user.name.split(' ')[0]}
              </span>
              <button
                onClick={logout}
                className="text-xs tracking-[0.18em] uppercase text-bone-100/60 hover:text-gold-500 transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-xs tracking-[0.22em] uppercase text-bone-100/70 hover:text-gold-500">
                Entrar
              </Link>
              <Link to="/registro" className="btn-ghost py-2 px-5 text-[11px]">
                Crear cuenta
              </Link>
            </>
          )}
          </div>
        </div>
      </div>
    </header>
  );
}
