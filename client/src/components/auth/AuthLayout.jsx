import { Link } from 'react-router-dom';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-baseline gap-2 justify-center mb-10">
          <span className="font-display text-3xl text-bone-50">Parche</span>
          <span className="text-gold-500 text-xs tracking-widest2 uppercase">Maison</span>
        </Link>
        <h1 className="headline text-3xl text-center">{title}</h1>
        {subtitle && <p className="mt-2 text-center text-sm text-bone-100/55">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-bone-100/55">{footer}</div>}
      </div>
    </div>
  );
}

export const authField =
  'w-full bg-transparent border border-bone-100/20 px-4 py-3 text-bone-50 placeholder:text-bone-100/30 focus:outline-none focus:border-gold-500 transition-colors';
export const authLabel = 'block text-[11px] tracking-widest2 uppercase text-bone-100/50 mb-2';
