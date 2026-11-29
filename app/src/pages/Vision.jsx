import { useState } from 'react';
import { PenLine, X } from 'lucide-react';
import { DEFAULT_MANIFESTO, VISION_FIELDS } from '../data.js';
import { useStore } from '../store.jsx';
import { AddRow, Field, PageHeader, Section } from '../components/ui.jsx';

export default function Vision() {
  const { state, update } = useStore();
  const v = state.vision;
  const [editing, setEditing] = useState(false);

  return (
    <div className="page">
      <PageHeader eyebrow="Mi propósito y visión de vida" title="La vida que quiero construir" intro="No es un plan que ejecutar, sino una dirección a la que volver. Escribe con tus palabras; puedes cambiarlas cada vez que crezcas." />

      <Section kicker="Mi manifiesto" title="" className="manifesto-wrap"
        actions={
          <div className="row-gap">
            {editing && v.manifesto !== DEFAULT_MANIFESTO && (
              <button className="text-btn" onClick={() => confirm('¿Restaurar el texto original del manifiesto?') && update(s => { s.vision.manifesto = DEFAULT_MANIFESTO; })}>Restaurar original</button>
            )}
            <button className="btn ghost" onClick={() => setEditing(!editing)}><PenLine size={14} strokeWidth={1.4} /> {editing ? 'Listo' : 'Editar'}</button>
          </div>
        }>
        {editing ? (
          <Field value={v.manifesto} onChange={t => update(s => { s.vision.manifesto = t; })} serif rows={8} />
        ) : (
          <blockquote className="manifesto">
            {v.manifesto.trim() ? v.manifesto.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>) : <p className="muted">Tu manifiesto está vacío. Pulsa Editar para escribirlo.</p>}
          </blockquote>
        )}
      </Section>

      <Section kicker="Mis valores" title="Lo que me sostiene">
        <ul className="values">
          {v.values.map((val, i) => (
            <li key={val + i}>
              {val}
              <button onClick={() => update(s => { s.vision.values.splice(i, 1); })} aria-label={`Quitar ${val}`}><X size={12} /></button>
            </li>
          ))}
        </ul>
        <AddRow placeholder="Añade un valor (p. ej., Honestidad)" onAdd={t => update(s => { if (!s.vision.values.includes(t)) s.vision.values.push(t); })} />
      </Section>

      <Section kicker="Mi visión" title="Con mis propias palabras">
        <div className="grid-2 vision-grid">
          {VISION_FIELDS.map(f => (
            <Field key={f.id} label={f.label} value={v.fields[f.id]} onChange={t => update(s => { s.vision.fields[f.id] = t; })} rows={3} serif />
          ))}
          <Field label="Lo que más necesito para una vida plena" value={state.profile.needMost} onChange={t => update(s => { s.profile.needMost = t; })} rows={2} serif />
        </div>
      </Section>
    </div>
  );
}
