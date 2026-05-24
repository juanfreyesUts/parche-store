export function Story() {
  return (
    <section id="historia" className="py-28">
      <div className="container-luxe grid gap-16 lg:grid-cols-2 items-center">
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80"
            alt="Atelier"
            className="w-full h-[520px] object-cover"
          />
          <div className="absolute -bottom-6 -right-6 hidden md:flex flex-col items-center justify-center h-32 w-32 bg-gold-500 text-ink-950">
            <span className="font-display text-4xl leading-none">12</span>
            <span className="text-[10px] tracking-widest2 uppercase mt-1">Años</span>
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4">Historia</p>
          <h2 className="headline text-4xl md:text-5xl">Una casa, una obsesión.</h2>
          <p className="mt-6 text-bone-100/70 leading-relaxed text-lg">
            Parche nace de la idea de que los objetos cotidianos merecen el mismo nivel de cuidado que las grandes piezas de colección. Trabajamos con artesanos en Italia, Colombia y Japón para componer una propuesta donde cada detalle —el corte de un cuero, la concentración de una fragancia, el peso de una caja— está pensado.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-bone-100/10 pt-8">
            <div>
              <p className="font-display text-3xl text-gold-500">+150</p>
              <p className="text-xs tracking-widest2 uppercase text-bone-100/50 mt-1">Piezas únicas</p>
            </div>
            <div>
              <p className="font-display text-3xl text-gold-500">04</p>
              <p className="text-xs tracking-widest2 uppercase text-bone-100/50 mt-1">Universos</p>
            </div>
            <div>
              <p className="font-display text-3xl text-gold-500">98%</p>
              <p className="text-xs tracking-widest2 uppercase text-bone-100/50 mt-1">Clientes felices</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
