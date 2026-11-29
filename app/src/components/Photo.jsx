import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { compress, deleteImage, getImage, putImage } from '../images.js';
import { uid } from '../store.jsx';

/** Shows a stored photo by id. */
export function Photo({ id, alt = '', className = '' }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    if (id) getImage(id).then(v => live && setSrc(v)).catch(() => {});
    else setSrc(null);
    return () => { live = false; };
  }, [id]);
  if (!src) return null;
  return <img src={src} alt={alt} className={`photo ${className}`} loading="lazy" />;
}

/** Lets the user add, replace or remove a photo. Calls onChange with the new id (or null). */
export function PhotoPicker({ id, onChange, label = 'Añadir foto' }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const pick = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const data = await compress(file);
      const newId = 'img-' + uid();
      await putImage(newId, data);
      if (id) await deleteImage(id).catch(() => {});
      onChange(newId);
    } catch {
      alert('No se pudo guardar la foto. Prueba con otra imagen.');
    } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm('¿Quitar esta foto?')) return;
    await deleteImage(id).catch(() => {});
    onChange(null);
  };
  return (
    <span className="photo-picker">
      <button type="button" className="text-btn" onClick={() => ref.current.click()} disabled={busy}>
        <ImagePlus size={14} strokeWidth={1.4} /> {busy ? 'Guardando…' : id ? 'Cambiar foto' : label}
      </button>
      {id && <button type="button" className="text-btn subtle-danger" onClick={remove}><X size={13} /> Quitar</button>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
    </span>
  );
}
