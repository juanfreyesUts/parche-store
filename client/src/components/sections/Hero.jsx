import { useState } from 'react';

export function Hero() {
  // Sube tu imagen real a: server/public/images/hero/hero.jpg
  // Si no existe, se muestra un fondo premium sin imagen rota.
  const [hasImage, setHasImage] = useState(true);

  return (
    <section id="top" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Capa base: fondo premium siempre presente */}
      <div className="absolute inset-0 -z-30 bg-gradient-to-br from-ink-900 via-ink-950 to-ink-900" />

      {/* Capa de tu imagen real (opcional) */}
      {hasImage && (
        <img
          src="/images/hero/hero.jpg"
          alt=""
          aria-hidden="true"
          onError={() => setHasImage(false)}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}

      {/* Velo para legibilidad del texto */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/90 via-ink-950/65 to-ink-950" />

      <div className="container-luxe py-32 max-w-3xl">
        {/* Acento tricolor */}
        <div className="mb-6 flex items-center gap-3">
          <span className="flex">
            <span className="h-1.5 w-6 bg-[#FCD116]" />
            <span className="h-1.5 w-6 bg-[#003893]" />
            <span className="h-1.5 w-6 bg-[#CE1126]" />
          </span>
          <p className="eyebrow !text-bone-100/70">Nueva edición · Selección Colombia</p>
        </div>

        <h1 className="headline text-5xl md:text-7xl lg:text-8xl">
          Los colores que<br />
          <span className="italic text-gold-500">nos unen.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-bone-100/70 leading-relaxed">
          Estrenamos la nueva camiseta de la tricolor, junto a una selección curada de perfumes, relojes, bolsos y gorras. Piezas pensadas para llevarse con orgullo.
        </p>
        <div className="mt-12 flex flex-wrap gap-4">
          <a href="#coleccion" className="btn-gold">Comprar camiseta</a>
          <a href="#categorias" className="btn-ghost">Ver colección</a>
        </div>

        <div className="mt-20 flex items-center gap-4 text-xs text-bone-100/50 tracking-widest2 uppercase">
          <span className="hairline" />
          Envío asegurado en 48h
        </div>
      </div>
    </section>
  );
}
