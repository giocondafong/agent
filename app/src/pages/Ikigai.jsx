import { useState } from 'react';
import { Flower2, GripVertical } from 'lucide-react';
import { IKIGAI_CATS } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AddRow, AutoText, DeleteButton, Empty, Field, PageHeader, Section, Tag } from '../components/ui.jsx';

const REGIONS = [
  { id: 'passion', label: 'Pasión', cats: ['love', 'good'] },
  { id: 'mission', label: 'Misión', cats: ['love', 'need'] },
  { id: 'vocation', label: 'Vocación', cats: ['need', 'paid'] },
  { id: 'profession', label: 'Profesión', cats: ['good', 'paid'] },
];
const catOf = id => IKIGAI_CATS.find(c => c.id === id);
const list = arr => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1];
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

export default function Ikigai() {
  const { state, update } = useStore();
  const items = state.ikigai.items;
  const [focus, setFocus] = useState(null); // category or region id highlighted in the Venn
  const [dragId, setDragId] = useState(null);
  const [overCat, setOverCat] = useState(null);

  const add = (cat, text, prompt) => update(s => { s.ikigai.items.push({ id: uid(), text, cats: [cat], prompt }); });
  const toggle = (id, cat) => update(s => {
    const it = s.ikigai.items.find(i => i.id === id);
    if (it.cats.includes(cat)) { if (it.cats.length > 1) it.cats = it.cats.filter(c => c !== cat); }
    else it.cats.push(cat);
  });
  const move = (id, from, to) => update(s => {
    const it = s.ikigai.items.find(i => i.id === id);
    if (!it || from === to) return;
    it.cats = [...new Set(it.cats.filter(c => c !== from).concat(to))];
  });

  const inRegion = r => items.filter(i => r.cats.every(c => i.cats.includes(c)));
  const center = items.filter(i => i.cats.length >= 3);

  return (
    <div className="page">
      <PageHeader eyebrow="Mi ikigai" title="Una razón de ser" intro="Cuatro círculos que se cruzan con suavidad. Añade ideas a cada uno y marca las que pertenecen a más de un círculo: en los cruces es donde tu ikigai empieza a revelarse." />

      <div className="ikigai-top">
        <Venn items={items} focus={focus} setFocus={setFocus} />
        <div className="regions">
          {REGIONS.map(r => {
            const its = inRegion(r);
            return (
              <button key={r.id} className={`region ${focus === r.id ? 'on' : ''}`} onClick={() => setFocus(focus === r.id ? null : r.id)}>
                <span className="kicker">{r.label} · {catOf(r.cats[0]).short} + {catOf(r.cats[1]).short}</span>
                <span className="region-items">{its.length ? its.map(i => i.text).join(' · ') : <em className="muted">Todavía no hay nada aquí</em>}</span>
              </button>
            );
          })}
          <button className={`region center ${focus === 'center' ? 'on' : ''}`} onClick={() => setFocus(focus === 'center' ? null : 'center')}>
            <span className="kicker">Cerca del centro · tres o más círculos</span>
            <span className="region-items">{center.length ? center.map(i => i.text).join(' · ') : <em className="muted">Aquí se reunirán las ideas que toquen tres o cuatro círculos</em>}</span>
          </button>
        </div>
      </div>

      <div className="ikigai-cols">
        {IKIGAI_CATS.map(cat => {
          const its = items.filter(i => i.cats.includes(cat.id));
          const dim = focus && focus !== cat.id && (IKIGAI_CATS.some(c => c.id === focus) || (REGIONS.find(r => r.id === focus) && !REGIONS.find(r => r.id === focus).cats.includes(cat.id)));
          return (
            <IkigaiColumn
              key={cat.id}
              cat={cat}
              items={its}
              dim={dim}
              over={overCat === cat.id}
              onAdd={add}
              onToggle={toggle}
              onEdit={(id, text) => update(s => { s.ikigai.items.find(i => i.id === id).text = text; })}
              onAccept={id => update(s => { delete s.ikigai.items.find(i => i.id === id).tag; })}
              onDelete={id => update(s => { s.ikigai.items = s.ikigai.items.filter(i => i.id !== id); })}
              onDragStart={(id) => setDragId({ id, from: cat.id })}
              onDragOver={e => { if (dragId) { e.preventDefault(); setOverCat(cat.id); } }}
              onDragLeave={() => setOverCat(null)}
              onDrop={e => { e.preventDefault(); if (dragId) move(dragId.id, dragId.from, cat.id); setDragId(null); setOverCat(null); }}
              onDragEnd={() => { setDragId(null); setOverCat(null); }}
            />
          );
        })}
      </div>

      <Synthesis items={items} />

      <Section kicker="La pregunta más profunda" title="¿Qué quedaría?" className="meaning">
        <p className="quote-q">«Si mañana desaparecieran todos mis títulos, mi dinero, mis logros y mi estatus profesional, ¿qué seguiría dando sentido a mi vida?»</p>
        <Field value={state.ikigai.meaning} onChange={v => update(s => { s.ikigai.meaning = v; })} serif rows={4} placeholder="Tómate tu tiempo con esta…" />
      </Section>
    </div>
  );
}

function IkigaiColumn({ cat, items, dim, over, onAdd, onToggle, onEdit, onAccept, onDelete, onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd }) {
  const [prompt, setPrompt] = useState(cat.prompts[0]);
  return (
    <section className={`ik-col ${dim ? 'dim' : ''} ${over ? 'over' : ''}`} style={{ '--c': cat.color }} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      <h3 className="ik-title"><i /> {cat.label}</h3>
      <div className="prompt-chips">
        {cat.prompts.map(p => <button key={p} className={prompt === p ? 'on' : ''} onClick={() => setPrompt(p)}>{p}</button>)}
      </div>
      <AddRow placeholder={`${prompt}…`} onAdd={t => onAdd(cat.id, t, prompt)} />
      {items.length === 0 && <p className="empty-line">Empieza con una respuesta honesta.</p>}
      <ul className="ik-items">
        {items.map(i => (
          <li key={i.id} draggable onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', i.id); onDragStart(i.id); }} onDragEnd={onDragEnd}>
            <GripVertical size={14} className="grip" aria-hidden="true" />
            <div className="ik-item-body">
              <AutoText className="ik-text" value={i.text} onChange={v => onEdit(i.id, v)} aria-label="Editar idea" />
              <div className="ik-tags" aria-label="Círculos a los que pertenece esta idea">
                <Tag kind={i.tag} onAccept={() => onAccept(i.id)} />
                {IKIGAI_CATS.map(c => (
                  <button key={c.id} className={i.cats.includes(c.id) ? 'on' : ''} style={{ '--c': c.color }} onClick={() => onToggle(i.id, c.id)} title={`${i.cats.includes(c.id) ? 'Quitar de' : 'Añadir también a'} «${c.label}»`}>
                    {c.short}
                  </button>
                ))}
              </div>
            </div>
            <DeleteButton onClick={() => onDelete(i.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Venn({ items, focus, setFocus }) {
  // Classic diamond: love top, good left, need right, paid bottom.
  // Neighbouring circles overlap in Passion, Mission, Vocation and Profession.
  const C = { love: [200, 140], good: [140, 200], need: [260, 200], paid: [200, 260] };
  const r = 92;
  const count = id => items.filter(i => i.cats.includes(id)).length;
  const label = { love: [200, 64], good: [62, 200], need: [338, 200], paid: [200, 340] };
  const regionPos = { passion: [150, 150], mission: [250, 150], profession: [150, 250], vocation: [250, 250] };
  const regionName = { passion: 'Pasión', mission: 'Misión', profession: 'Profesión', vocation: 'Vocación' };
  return (
    <svg viewBox="0 0 400 400" className="venn" role="img" aria-label="Diagrama de Venn del ikigai">
      {IKIGAI_CATS.map(c => (
        <circle key={c.id} cx={C[c.id][0]} cy={C[c.id][1]} r={r}
          className={`venn-c ${focus === c.id ? 'on' : ''} ${focus && focus !== c.id && IKIGAI_CATS.some(x => x.id === focus) ? 'off' : ''}`}
          style={{ '--c': c.color }} onClick={() => setFocus(focus === c.id ? null : c.id)} />
      ))}
      {IKIGAI_CATS.map(c => (
        <g key={c.id} className="venn-label" onClick={() => setFocus(focus === c.id ? null : c.id)}>
          <text x={label[c.id][0]} y={label[c.id][1] - 6} textAnchor="middle">{c.short}</text>
          <text x={label[c.id][0]} y={label[c.id][1] + 12} textAnchor="middle" className="venn-count">{count(c.id)} {count(c.id) === 1 ? 'idea' : 'ideas'}</text>
        </g>
      ))}
      {Object.entries(regionPos).map(([id, [x, y]]) => (
        <text key={id} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className={`venn-region ${focus === id ? 'on' : ''}`} onClick={() => setFocus(focus === id ? null : id)}>{regionName[id]}</text>
      ))}
      <g className={`venn-center ${focus === 'center' ? 'on' : ''}`} onClick={() => setFocus(focus === 'center' ? null : 'center')}>
        <circle cx="200" cy="200" r="20" />
        <text x="200" y="201" textAnchor="middle" dominantBaseline="middle">ikigai</text>
      </g>
    </svg>
  );
}

function Synthesis({ items }) {
  if (!items.length) {
    return (
      <Section kicker="La síntesis de mi ikigai" title="Una hipótesis en evolución">
        <Empty icon={Flower2} title="Tu síntesis aparecerá aquí">Añade algunas ideas a cada círculo. Cuando empiecen a cruzarse, tomará forma una primera hipótesis de tu ikigai.</Empty>
      </Section>
    );
  }
  const by = id => items.filter(i => i.cats.includes(id));
  // Prefer ideas that belong to more circles, and use each idea only once in the sentence.
  const used = new Set();
  const top = id => {
    const pick = [...by(id)].filter(i => !used.has(i.id)).sort((a, b) => b.cats.length - a.cats.length).slice(0, 2);
    pick.forEach(i => used.add(i.id));
    return pick.map(i => i.text);
  };
  const good = top('good'), need = top('need'), love = top('love'), paid = top('paid');
  const lines = [
    ['Lo que amas', love], ['Lo que se te da bien', good], ['Lo que el mundo necesita', need], ['Por lo que te pueden pagar', paid],
  ];
  const central = [...items].filter(i => i.cats.length >= 2).sort((a, b) => b.cats.length - a.cats.length).slice(0, 3);
  const thinnest = [...IKIGAI_CATS].sort((a, b) => by(a.id).length - by(b.id).length)[0];

  return (
    <Section kicker="La síntesis de mi ikigai" title="Una hipótesis en evolución" className="synthesis">
      <p className="hypothesis-tag">Hipótesis · no es una respuesta final</p>
      <p className="synthesis-text">Ahora mismo, tu ikigai podría estar donde se encuentran:</p>
      <dl className="synthesis-lines">
        {lines.map(([label, vals]) => (
          <div key={label}><dt>{label}</dt><dd>{vals.length ? vals.join(' · ') : <em className="muted">todavía por descubrir</em>}</dd></div>
        ))}
      </dl>
      {central.length > 0 && (
        <p className="synthesis-sub">Las ideas más cercanas a tu centro son <strong>{list(central.map(i => i.text))}</strong>: aparecen en más de un círculo. Préstales atención.</p>
      )}
      {central.length === 0 && (
        <p className="synthesis-sub">Ninguna de tus ideas pertenece todavía a más de un círculo. Toca las pequeñas etiquetas de una idea para marcar dónde más encaja.</p>
      )}
      {by(thinnest.id).length < 3 && (
        <p className="synthesis-sub muted">«{thinnest.label}» es el círculo con menos ideas. Explorarlo un poco más puede darte claridad.</p>
      )}
      <p className="muted small">El ikigai se descubre viviendo, no se decide una sola vez. Vuelve aquí a medida que cambies.</p>
    </Section>
  );
}
