import { useState } from 'react';
import { Camera, MapPin, Shuffle, Sparkles } from 'lucide-react';
import { BUCKET_CATS, FLOW_CATS, FLOW_QUESTIONS, PLACE_STATUS, labelOf } from '../data.js';
import { dayKey, dayLabel, uid, useStore } from '../store.jsx';
import { AddRow, AutoText, CheckList, DeleteButton, Empty, Field, Section, Select, Tabs, Tag } from '../components/ui.jsx';
import { Photo, PhotoPicker } from '../components/Photo.jsx';

export function Joy() {
  const { state, update } = useStore();
  const joy = state.life.joy;
  const [pick, setPick] = useState(null);
  return (
    <Section kicker="Mi lista de alegrías" title="Lo que me hace feliz"
      actions={joy.length > 0 && <button className="btn ghost" onClick={() => setPick(joy[Math.floor(Math.random() * joy.length)].text)}><Shuffle size={14} /> Una para hoy</button>}>
      {pick && <p className="joy-pick">¿Y si hoy… <em>{pick.charAt(0).toLowerCase() + pick.slice(1)}</em>?</p>}
      <CheckList items={joy} onChange={v => update(s => { s.life.joy = v; })} placeholder="Algo que me da alegría…" empty="La luz de la mañana, un buen libro, una llamada larga con una amistad…" checkable={false} />
    </Section>
  );
}

export function Bucket() {
  const { state, update } = useStore();
  const [cat, setCat] = useState(BUCKET_CATS[0]);
  const [filter, setFilter] = useState('all');
  const list = state.life.bucket.filter(b => filter === 'all' || b.category === filter);
  const set = (id, patch) => update(s => { Object.assign(s.life.bucket.find(b => b.id === id), patch); });
  const lived = state.life.bucket.filter(b => b.done).length;
  return (
    <Section kicker="Sin fechas, sin prisa" title="Lo que quiero vivir en mi vida">
      <AddRow placeholder="Algo que quiero vivir algún día…" onAdd={text => update(s => { s.life.bucket.unshift({ id: uid(), text, category: cat, done: false, note: '' }); })}>
        <Select value={cat} onChange={setCat} options={BUCKET_CATS} label="Categoría" />
      </AddRow>
      {state.life.bucket.length > 0 && <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: `Todo · ${lived} vivido${lived === 1 ? '' : 's'}` }, ...BUCKET_CATS.filter(c => state.life.bucket.some(b => b.category === c)).map(c => ({ id: c, label: c }))]} />}
      {state.life.bucket.length === 0 && <Empty icon={Sparkles} title="Tu lista de vida">Viajes, aventuras, aprendizajes, amor, hogar… lo que te gustaría vivir, sin fecha.</Empty>}
      <ul className="bucket">
        {list.map(b => (
          <li key={b.id} className={b.done ? 'done' : ''}>
            <button className={`check ${b.done ? 'on' : ''}`} onClick={() => set(b.id, { done: !b.done, doneOn: !b.done ? dayKey() : '' })} aria-label={b.done ? 'Marcar como pendiente' : 'Marcar como vivido'} />
            <div className="bucket-body">
              <div className="pair-main">
                <AutoText className="pair-text" value={b.text} onChange={v => set(b.id, { text: v })} aria-label="Experiencia" />
                <Tag kind={b.tag} onAccept={() => set(b.id, { tag: undefined })} />
              </div>
              <div className="row-gap small">
                <Select value={b.category} onChange={v => set(b.id, { category: v })} options={BUCKET_CATS} label="Categoría" className="bare" />
                {b.done && b.doneOn && <span className="muted">Vivido el {dayLabel(b.doneOn, { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
              </div>
            </div>
            <DeleteButton onClick={() => update(s => { s.life.bucket = s.life.bucket.filter(x => x.id !== b.id); })} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Places() {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [filter, setFilter] = useState('all');
  const list = state.life.places.filter(p => filter === 'all' || p.status === filter);
  const set = (id, patch) => update(s => { Object.assign(s.life.places.find(p => p.id === id), patch); });
  return (
    <Section kicker="Mi mapa de deseos" title="Lugares">
      <form className="add-row" onSubmit={e => { e.preventDefault(); if (!name.trim()) return; update(s => { s.life.places.unshift({ id: uid(), name: name.trim(), country: '', status: 'dream', notes: '', imageId: null }); }); setName(''); }}>
        <input className="text-input" value={name} onChange={e => setName(e.target.value)} placeholder="Un lugar que quiero conocer o que me marcó" aria-label="Lugar" />
        <button className="btn ghost" type="submit">Añadir</button>
      </form>
      {state.life.places.length > 0 && <Tabs value={filter} onChange={setFilter} options={[{ id: 'all', label: 'Todos' }, ...PLACE_STATUS]} />}
      {state.life.places.length === 0 && <Empty icon={MapPin} title="Tu mapa está por dibujar">Ciudades, playas, montañas, cafés… con fotos y notas.</Empty>}
      <div className="places">
        {list.map(p => (
          <article key={p.id} className={`place st-${p.status}`}>
            <div className="place-photo">{p.imageId ? <Photo id={p.imageId} alt={p.name} /> : <MapPin size={22} strokeWidth={1.1} />}</div>
            <div className="place-body">
              <div className="pair-main">
                <AutoText className="pair-text strong" value={p.name} onChange={v => set(p.id, { name: v })} aria-label="Lugar" />
                <Tag kind={p.tag} onAccept={() => set(p.id, { tag: undefined })} />
                <DeleteButton onClick={() => confirm(`¿Quitar ${p.name}?`) && update(s => { s.life.places = s.life.places.filter(x => x.id !== p.id); })} />
              </div>
              <div className="row-gap small">
                <input className="inline-input" value={p.country} placeholder="País o región" onChange={e => set(p.id, { country: e.target.value })} aria-label="País" />
                <Select value={p.status} onChange={v => set(p.id, { status: v })} options={PLACE_STATUS} label="Estado" />
              </div>
              <AutoText className="pair-sub" value={p.notes} placeholder="Qué quiero vivir allí, o qué viví…" onChange={v => set(p.id, { notes: v })} aria-label="Notas" />
              <PhotoPicker id={p.imageId} onChange={id => set(p.id, { imageId: id })} />
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Flow() {
  const { state, update } = useStore();
  const f = state.life.flow;
  const [cat, setCat] = useState(FLOW_CATS[0]);
  const daysSince = k => Math.floor((new Date() - new Date(k + 'T00:00:00')) / 86400000);
  const sorted = [...f.activities].sort((a, b) => (a.last || '').localeCompare(b.last || ''));
  return (
    <>
      <Section kicker="Flow" title="Donde el tiempo desaparece">
        <div className="grid-2">
          {FLOW_QUESTIONS.map(q => <Field key={q.id} label={q.q} value={f.answers[q.id]} onChange={v => update(s => { s.life.flow.answers[q.id] = v; })} rows={2} serif />)}
        </div>
      </Section>
      <Section kicker="Mis actividades" title="Lo que me lleva al flow">
        <p className="muted small">Ordenadas de la que hace más tiempo que no haces a la más reciente.</p>
        <AddRow placeholder="Una actividad que me absorbe…" onAdd={text => update(s => { s.life.flow.activities.push({ id: uid(), text, cat, last: '' }); })}>
          <Select value={cat} onChange={setCat} options={FLOW_CATS} label="Categoría" />
        </AddRow>
        <ul className="activity-list">
          {sorted.map(a => (
            <li key={a.id}>
              <span className="pill">{a.cat}</span>
              <AutoText className="pair-text" value={a.text} onChange={v => update(s => { s.life.flow.activities.find(x => x.id === a.id).text = v; })} aria-label="Actividad" />
              <Tag kind={a.tag} onAccept={() => update(s => { delete s.life.flow.activities.find(x => x.id === a.id).tag; })} />
              <span className="last-done">{a.last ? (daysSince(a.last) === 0 ? 'hoy' : `hace ${daysSince(a.last)} ${daysSince(a.last) === 1 ? 'día' : 'días'}`) : <span className="muted">sin registrar</span>}</span>
              <button className="text-btn" onClick={() => update(s => { s.life.flow.activities.find(x => x.id === a.id).last = dayKey(); })}>Lo hice hoy</button>
              <DeleteButton onClick={() => update(s => { s.life.flow.activities = s.life.flow.activities.filter(x => x.id !== a.id); })} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

const MEMORY_KINDS = [
  { id: 'moment', label: 'Momento' }, { id: 'achievement', label: 'Logro' }, { id: 'adventure', label: 'Aventura' },
  { id: 'reflection', label: 'Reflexión' }, { id: 'people', label: 'Personas' },
];

export function Memories() {
  const { state, update } = useStore();
  const [draft, setDraft] = useState({ title: '', date: dayKey(), kind: 'moment' });
  const list = [...state.life.memories].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const set = (id, patch) => update(s => { Object.assign(s.life.memories.find(m => m.id === id), patch); });
  return (
    <Section kicker="Mi vida está ocurriendo" title="Recuerdos">
      <p className="muted small">No solo lo que queda por hacer: también lo que ya estás viviendo.</p>
      <form className="add-row wrap" onSubmit={e => { e.preventDefault(); if (!draft.title.trim()) return; update(s => { s.life.memories.push({ id: uid(), title: draft.title.trim(), date: draft.date, kind: draft.kind, text: '', imageId: null }); }); setDraft({ ...draft, title: '' }); }}>
        <input className="text-input" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="Algo que quiero recordar" aria-label="Recuerdo" />
        <input type="date" className="date-input" value={draft.date} max={dayKey()} onChange={e => setDraft({ ...draft, date: e.target.value })} aria-label="Fecha" />
        <Select value={draft.kind} onChange={v => setDraft({ ...draft, kind: v })} options={MEMORY_KINDS} label="Tipo" />
        <button className="btn ghost" type="submit">Guardar</button>
      </form>
      {list.length === 0 && <Empty icon={Camera} title="Tus recuerdos empiezan aquí">Un atardecer, una conversación, un logro, una aventura espontánea. Puedes añadir una foto.</Empty>}
      <ol className="memories">
        {list.map(m => (
          <li key={m.id}>
            <div className="mem-date">{m.date ? dayLabel(m.date, { day: 'numeric', month: 'short', year: 'numeric' }) : ''}<span className="pill">{labelOf(MEMORY_KINDS, m.kind)}</span></div>
            <div className="mem-body">
              {m.imageId && <Photo id={m.imageId} alt={m.title} className="mem-photo" />}
              <div className="pair-main">
                <AutoText className="pair-text strong" value={m.title} onChange={v => set(m.id, { title: v })} aria-label="Título" />
                <DeleteButton onClick={() => confirm('¿Eliminar este recuerdo?') && update(s => { s.life.memories = s.life.memories.filter(x => x.id !== m.id); })} />
              </div>
              <AutoText className="pair-sub" value={m.text} placeholder="Qué pasó, cómo me sentí…" onChange={v => set(m.id, { text: v })} aria-label="Texto" />
              <PhotoPicker id={m.imageId} onChange={id => set(m.id, { imageId: id })} />
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
