import { useState } from 'react';
import { PenLine, X } from 'lucide-react';
import { DEFAULT_MANIFESTO, LIFE_VISION } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AddRow, AutoText, DeleteButton, Field, Section, Tag } from '../components/ui.jsx';

export function Vision() {
  const { state, update } = useStore();
  const v = state.vision;
  const p = state.profile;
  const [editing, setEditing] = useState(false);
  const setP = (k, val) => update(s => { s.profile[k] = val; });

  return (
    <>
      <Section kicker="Quién soy" title="Más allá de mis metas">
        <div className="row-gap name-row">
          <span className="field-label">¿Cómo quieres que te salude?</span>
          <input className="text-input short" value={p.name} placeholder="Tu nombre" onChange={e => setP('name', e.target.value)} aria-label="Tu nombre" />
        </div>
        <Field value={p.about} onChange={t => setP('about', t)} serif rows={4} placeholder="Quién eres más allá de tu trabajo, tus logros y tu productividad…" />
        <div className="grid-2">
          <Field label="Mi filosofía" value={p.philosophy} onChange={t => setP('philosophy', t)} serif rows={2} />
          <Field label="La pregunta que me guía" value={p.question} onChange={t => setP('question', t)} serif rows={2} />
          <Field label="Lo que más necesito ahora" value={p.needMost} onChange={t => setP('needMost', t)} serif rows={1} />
        </div>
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

      <Section kicker="La vida que quiero" title="Mi visión, área por área">
        <div className="grid-2">
          {LIFE_VISION.map(a => (
            <Field key={a.id} label={a.label} value={v.areas[a.id]} onChange={t => update(s => { s.vision.areas[a.id] = t; })} rows={2} serif />
          ))}
        </div>
      </Section>

      <Section kicker="Mis valores" title="Lo que me sostiene">
        <ul className="values">
          {v.values.map((val, i) => (
            <li key={val + i}>{val}<button onClick={() => update(s => { s.vision.values.splice(i, 1); })} aria-label={`Quitar ${val}`}><X size={12} /></button></li>
          ))}
        </ul>
        <AddRow placeholder="Añade un valor (p. ej., Honestidad)" onAdd={t => update(s => { if (!s.vision.values.includes(t)) s.vision.values.push(t); })} />
      </Section>

      <Section kicker="Recordatorios" title="Lo que quiero leer cuando abra la app">
        <p className="muted small">Aparecen en Inicio, uno cada día.</p>
        <ul className="pairs single">
          {p.reminders.map((r, i) => (
            <li key={r.id}><div className="pair-main">
              <AutoText className="pair-text" value={r.text} onChange={t => update(s => { s.profile.reminders[i].text = t; })} aria-label="Recordatorio" />
              <DeleteButton onClick={() => update(s => { s.profile.reminders.splice(i, 1); })} />
            </div></li>
          ))}
        </ul>
        <AddRow placeholder="Un recordatorio para ti" onAdd={text => update(s => { s.profile.reminders.push({ id: uid(), text }); })} />
      </Section>
    </>
  );
}

/** Each strength has a healthy and an unhealthy expression; blind spots are hypotheses, not diagnoses. */
export function Strengths() {
  const { state, update } = useStore();
  const setS = (id, patch) => update(s => { Object.assign(s.vision.strengths.find(x => x.id === id), patch); });
  const setB = (id, patch) => update(s => { Object.assign(s.vision.blindSpots.find(x => x.id === id), patch); });
  return (
    <>
      <Section kicker="Mis fortalezas" title="Lo que me hace fuerte, sin que se vuelva presión">
        {state.vision.strengths.length > 0 && (
          <div className="strength-head"><span /><span className="kicker">Expresión sana</span><span className="kicker">Cuando se vuelve presión</span></div>
        )}
        <ul className="strengths">
          {state.vision.strengths.map(x => (
            <li key={x.id}>
              <div className="pair-main">
                <AutoText className="pair-text strong" value={x.text} onChange={v => setS(x.id, { text: v })} aria-label="Fortaleza" />
                <Tag kind={x.tag} onAccept={() => setS(x.id, { tag: undefined })} />
                <DeleteButton onClick={() => update(s => { s.vision.strengths = s.vision.strengths.filter(y => y.id !== x.id); })} />
              </div>
              <AutoText className="pair-sub healthy" value={x.healthy} placeholder="Cómo se ve cuando me hace bien…" onChange={v => setS(x.id, { healthy: v })} aria-label="Expresión sana" />
              <AutoText className="pair-sub unhealthy" value={x.unhealthy} placeholder="Lo que esta fortaleza no tiene por qué significar…" onChange={v => setS(x.id, { unhealthy: v })} aria-label="Cuando se vuelve presión" />
            </li>
          ))}
        </ul>
        <AddRow placeholder="Añade una fortaleza" onAdd={text => update(s => { s.vision.strengths.push({ id: uid(), text, healthy: '', unhealthy: '' }); })} />
      </Section>

      <Section kicker="Mis puntos ciegos" title="Hipótesis para mirar con compasión">
        <p className="muted small">No son diagnósticos ni verdades absolutas. Y no todo se resuelve con otro sistema: a veces la respuesta es descansar, aceptar, rezar, jugar, conectar o no hacer nada.</p>
        <ul className="pairs">
          {state.vision.blindSpots.map(x => (
            <li key={x.id}>
              <div className="pair-main">
                <AutoText className="pair-text strong" value={x.text} onChange={v => setB(x.id, { text: v })} aria-label="Punto ciego" />
                <Tag kind={x.tag} onAccept={() => setB(x.id, { tag: undefined })} />
                <DeleteButton onClick={() => update(s => { s.vision.blindSpots = s.vision.blindSpots.filter(y => y.id !== x.id); })} />
              </div>
              <AutoText className="pair-sub" value={x.response} placeholder="Una respuesta amable cuando aparezca…" onChange={v => setB(x.id, { response: v })} aria-label="Respuesta amable" />
            </li>
          ))}
        </ul>
        <AddRow placeholder="Añade algo que quieras mirar con cariño" onAdd={text => update(s => { s.vision.blindSpots.push({ id: uid(), text, response: '' }); })} />
      </Section>
    </>
  );
}
