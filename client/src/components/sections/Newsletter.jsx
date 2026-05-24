import { useState } from 'react';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    if (!email) return;
    setSent(true);
    setEmail('');
  }

  return (
    <section className="py-24 border-t border-bone-100/5">
      <div className="container-luxe text-center max-w-2xl">
        <p className="eyebrow mb-4">Lista privada</p>
        <h2 className="headline text-3xl md:text-4xl">
          Acceso anticipado a cada <span className="italic text-gold-500">drop</span>.
        </h2>
        <p className="mt-4 text-bone-100/60">
          Notificaciones discretas, sin spam. Solo cuando hay algo digno de tu atención.
        </p>

        <form onSubmit={onSubmit} className="mt-10 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="flex-1 bg-transparent border border-bone-100/20 px-4 py-3 text-bone-50 placeholder:text-bone-100/30 focus:outline-none focus:border-gold-500 transition-colors"
          />
          <button type="submit" className="btn-gold">Suscribirme</button>
        </form>

        {sent && (
          <p className="mt-6 text-sm text-gold-500 tracking-widest2 uppercase">
            ✓ Gracias. Estás dentro.
          </p>
        )}
      </div>
    </section>
  );
}
