import { useState } from 'react';
import { PenLine, X } from 'lucide-react';
import { DEFAULT_MANIFESTO, VISION_FIELDS } from '../data.js';
import { useStore } from '../store.jsx';
import { AddRow, AutoText, DeleteButton, Field, PageHeader, Section, Tag } from '../components/ui.jsx';
import { uid } from '../store.jsx';

export default function Vision() {
  const { state, update } = useStore();
  const v = state.vision;
  const [editing, setEditing] = useState(false);

  return (
    <div className="page">
      <PageHeader eyebrow="Mi propósito y visión de vida" title="La vida que quiero construir" intro="No es un plan que ejecutar, sino una dirección a la que volver. Escribe con tus palabras; puedes cambiarlas cada vez que crezcas." />

      <Section kicker="Quién soy" title="Más allá de mis metas">
        <Field value={state.profile.about} onChange={t => update(s => { s.profile.about = t; })} serif rows={4}
          placeholder="Quién eres más allá de tu trabajo, tus logros y tu productividad…" />
      </Section>

      <Section kicker="Mi manifiesto" title="" className="manifesto-wrap"
        actions={
          <div className="row-gap">
            {v.manifestoSuggested && <Tag kind="suggested" onAccept={() => update(s => { s.vision.manifestoSuggested = false; })} />}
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

      <Strengths />
      <Challenges />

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

/** Each strength comes with the balance that keeps it from turning into pressure. */
function Strengths() {
  const { state, update } = useStore();
  const list = state.vision.strengths;
  const set = (id, patch) => update(s => { Object.assign(s.vision.strengths.find(x => x.id === id), patch); });
  return (
    <Section kicker="Mis fortalezas" title="Lo que me hace fuerte, sin que se vuelva presión">
      <ul className="pairs">
        {list.map(x => (
          <li key={x.id}>
            <div className="pair-main">
              <input className="inline-input strong" value={x.text} onChange={e => set(x.id, { text: e.target.value })} aria-label="Fortaleza" />
              <Tag kind={x.tag} onAccept={() => set(x.id, { tag: undefined })} />
              <DeleteButton onClick={() => update(s => { s.vision.strengths = s.vision.strengths.filter(y => y.id !== x.id); })} />
            </div>
            <AutoText className="pair-sub" value={x.balance} placeholder="…y su equilibrio: lo que esta fortaleza no tiene por qué significar" onChange={v => set(x.id, { balance: v })} aria-label="Equilibrio" />
          </li>
        ))}
      </ul>
      <AddRow placeholder="Añade una fortaleza" onAdd={text => update(s => { s.vision.strengths.push({ id: uid(), text, balance: '' }); })} />
    </Section>
  );
}

/** Challenges are met with care, not with another system. */
function Challenges() {
  const { state, update } = useStore();
  const list = state.vision.challenges;
  const set = (id, patch) => update(s => { Object.assign(s.vision.challenges.find(x => x.id === id), patch); });
  return (
    <Section kicker="Mis desafíos y puntos ciegos" title="Lo que quiero mirar con compasión">
      <p className="muted small">No todo desafío es un problema que resolver. A veces la respuesta es descansar, aceptar, conectar, rezar, jugar o no hacer nada.</p>
      <ul className="pairs">
        {list.map(x => (
          <li key={x.id}>
            <div className="pair-main">
              <input className="inline-input strong" value={x.text} onChange={e => set(x.id, { text: e.target.value })} aria-label="Desafío" />
              <Tag kind={x.tag} onAccept={() => set(x.id, { tag: undefined })} />
              <DeleteButton onClick={() => update(s => { s.vision.challenges = s.vision.challenges.filter(y => y.id !== x.id); })} />
            </div>
            <AutoText className="pair-sub" value={x.response} placeholder="Una respuesta amable cuando aparezca…" onChange={v => set(x.id, { response: v })} aria-label="Respuesta amable" />
          </li>
        ))}
      </ul>
      <AddRow placeholder="Añade algo que quieras mirar con cariño" onAdd={text => update(s => { s.vision.challenges.push({ id: uid(), text, response: '' }); })} />
    </Section>
  );
}
