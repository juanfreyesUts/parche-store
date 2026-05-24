import { useRef, useState } from 'react';
import { adminApi } from '../../api/client.js';

export function ImageManager({ token, product, onChange }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function upload(file) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await adminApi.uploadImage(token, product.id, file);
      onChange(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const updated = await adminApi.removeImage(token, product.id);
      onChange(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    upload(e.dataTransfer.files?.[0]);
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`relative cursor-pointer overflow-hidden border-2 border-dashed transition-colors aspect-[4/5] flex items-center justify-center ${
          dragOver ? 'border-gold-500 bg-gold-500/5' : 'border-bone-100/15 hover:border-bone-100/40'
        }`}
      >
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="text-center px-6 text-bone-100/40">
            <p className="text-sm">Arrastra una imagen aquí</p>
            <p className="mt-1 text-xs">o haz clic para elegir</p>
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 bg-ink-950/70 flex items-center justify-center text-gold-500 text-sm tracking-widest2 uppercase">
            Procesando…
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => upload(e.target.files?.[0])}
      />

      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="btn-ghost flex-1 py-2 text-[11px]">
          {product.imageUrl ? 'Reemplazar' : 'Subir imagen'}
        </button>
        {product.imageUrl && (
          <button type="button" onClick={remove} disabled={busy} className="px-4 py-2 text-[11px] tracking-widest2 uppercase border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors">
            Quitar
          </button>
        )}
      </div>

      <p className="mt-2 text-[11px] text-bone-100/40">JPG, PNG, WebP o AVIF · máx 5 MB. Al reemplazar, la imagen anterior se borra sola.</p>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
