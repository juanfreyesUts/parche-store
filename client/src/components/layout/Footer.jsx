export function Footer() {
  return (
    <footer id="contacto" className="border-t border-bone-100/10 mt-32">
      <div className="container-luxe py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl text-bone-50">Parche</span>
            <span className="text-gold-500 text-xs tracking-widest2 uppercase">Maison</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-bone-100/60 leading-relaxed">
            Una casa contemporánea dedicada a piezas que se llevan con intención: perfumes, relojería, marroquinería y headwear de autor.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-4">Casa</p>
          <ul className="space-y-2 text-sm text-bone-100/70">
            <li><a href="#historia" className="hover:text-gold-500">Historia</a></li>
            <li><a href="#coleccion" className="hover:text-gold-500">Colección</a></li>
            <li><a href="#categorias" className="hover:text-gold-500">Categorías</a></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4">Contacto</p>
          <ul className="space-y-2 text-sm text-bone-100/70">
            <li>hola@parche.store</li>
            <li>Bogotá · Medellín</li>
            <li>Atención: L–V, 9 a 18h</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-bone-100/10">
        <div className="container-luxe py-6 flex flex-col md:flex-row gap-2 items-center justify-between text-xs text-bone-100/40">
          <p>© {new Date().getFullYear()} Parche Maison. Todos los derechos reservados.</p>
          <span className="tracking-widest2 uppercase">Hecho con detalle</span>
        </div>
      </div>
    </footer>
  );
}
