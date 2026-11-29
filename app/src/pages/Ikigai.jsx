import { useState } from 'react';
import { Flower2, GripVertical } from 'lucide-react';
import { IKIGAI_CATS } from '../data.js';
import { uid, useStore } from '../store.jsx';
import { AddRow, DeleteButton, Empty, Field, PageHeader, Section } from '../components/ui.jsx';

const REGIONS = [
  { id: 'passion', label: 'Passion', cats: ['love', 'good'] },
  { id: 'mission', label: 'Mission', cats: ['love', 'need'] },
  { id: 'vocation', label: 'Vocation', cats: ['need', 'paid'] },
  { id: 'profession', label: 'Profession', cats: ['good', 'paid'] },
];
const catOf = id => IKIGAI_CATS.find(c => c.id === id);
const list = arr => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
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
      <PageHeader eyebrow="My Ikigai" title="A reason for being" intro="Four circles, gently overlapping. Add ideas to each, and mark the ideas that belong to more than one circle — the overlaps are where your Ikigai begins to reveal itself." />

      <div className="ikigai-top">
        <Venn items={items} focus={focus} setFocus={setFocus} />
        <div className="regions">
          {REGIONS.map(r => {
            const its = inRegion(r);
            return (
              <button key={r.id} className={`region ${focus === r.id ? 'on' : ''}`} onClick={() => setFocus(focus === r.id ? null : r.id)}>
                <span className="kicker">{r.label} · {catOf(r.cats[0]).short} + {catOf(r.cats[1]).short}</span>
                <span className="region-items">{its.length ? its.map(i => i.text).join(' · ') : <em className="muted">Nothing here yet</em>}</span>
              </button>
            );
          })}
          <button className={`region center ${focus === 'center' ? 'on' : ''}`} onClick={() => setFocus(focus === 'center' ? null : 'center')}>
            <span className="kicker">Near the center · three or more circles</span>
            <span className="region-items">{center.length ? center.map(i => i.text).join(' · ') : <em className="muted">Ideas that touch three or four circles will gather here</em>}</span>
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

      <Section kicker="The deepest question" title="What would remain?" className="meaning">
        <p className="quote-q">“If all my titles, money, achievements and professional status disappeared tomorrow, what would still make my life meaningful?”</p>
        <Field value={state.ikigai.meaning} onChange={v => update(s => { s.ikigai.meaning = v; })} serif rows={4} placeholder="Take your time with this one…" />
      </Section>
    </div>
  );
}

function IkigaiColumn({ cat, items, dim, over, onAdd, onToggle, onEdit, onDelete, onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd }) {
  const [prompt, setPrompt] = useState(cat.prompts[0]);
  return (
    <section className={`ik-col ${dim ? 'dim' : ''} ${over ? 'over' : ''}`} style={{ '--c': cat.color }} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      <h3 className="ik-title"><i /> {cat.label}</h3>
      <div className="prompt-chips">
        {cat.prompts.map(p => <button key={p} className={prompt === p ? 'on' : ''} onClick={() => setPrompt(p)}>{p}</button>)}
      </div>
      <AddRow placeholder={`${prompt}…`} onAdd={t => onAdd(cat.id, t, prompt)} />
      {items.length === 0 && <p className="empty-line">Begin with one honest answer.</p>}
      <ul className="ik-items">
        {items.map(i => (
          <li key={i.id} draggable onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', i.id); onDragStart(i.id); }} onDragEnd={onDragEnd}>
            <GripVertical size={14} className="grip" aria-hidden="true" />
            <div className="ik-item-body">
              <input className="inline-input" value={i.text} onChange={e => onEdit(i.id, e.target.value)} aria-label="Edit idea" />
              <div className="ik-tags" aria-label="Circles this idea belongs to">
                {IKIGAI_CATS.map(c => (
                  <button key={c.id} className={i.cats.includes(c.id) ? 'on' : ''} style={{ '--c': c.color }} onClick={() => onToggle(i.id, c.id)} title={`${i.cats.includes(c.id) ? 'Remove from' : 'Also add to'} “${c.label}”`}>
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
  const regionName = { passion: 'Passion', mission: 'Mission', profession: 'Profession', vocation: 'Vocation' };
  return (
    <svg viewBox="0 0 400 400" className="venn" role="img" aria-label="Ikigai Venn diagram">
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
      <Section kicker="My Ikigai synthesis" title="An evolving hypothesis">
        <Empty icon={Flower2} title="Your synthesis will appear here">Add a few ideas to each circle. As they begin to overlap, a first hypothesis of your Ikigai will take shape.</Empty>
      </Section>
    );
  }
  const by = id => items.filter(i => i.cats.includes(id));
  // Prefer ideas that belong to more circles, and use each idea only once in the sentence.
  const used = new Set();
  const top = id => {
    const pick = [...by(id)].filter(i => !used.has(i.id)).sort((a, b) => b.cats.length - a.cats.length).slice(0, 2);
    pick.forEach(i => used.add(i.id));
    return pick.map(i => lower(i.text));
  };
  const good = top('good'), need = top('need'), love = top('love'), paid = top('paid');
  const central = [...items].filter(i => i.cats.length >= 2).sort((a, b) => b.cats.length - a.cats.length).slice(0, 3);
  const thinnest = [...IKIGAI_CATS].sort((a, b) => by(a.id).length - by(b.id).length)[0];

  const parts = [];
  if (good.length && need.length) parts.push(`using ${list(good)} to respond to ${list(need)}`);
  else if (good.length) parts.push(`using ${list(good)}`);
  else if (need.length) parts.push(`contributing to ${list(need)}`);
  if (love.length) parts.push(`through what makes you feel alive — ${list(love)}`);
  if (paid.length) parts.push(`in a way that can also sustain you, perhaps through ${list(paid)}`);

  return (
    <Section kicker="My Ikigai synthesis" title="An evolving hypothesis" className="synthesis">
      <p className="hypothesis-tag">Hypothesis · not a final answer</p>
      <p className="synthesis-text">
        Right now, your Ikigai may be found in {parts.length ? parts.join(', ') : 'the ideas you are gathering'}.
      </p>
      {central.length > 0 && (
        <p className="synthesis-sub">The ideas closest to your center are <strong>{list(central.map(i => i.text))}</strong> — they appear in more than one circle. Pay attention to them.</p>
      )}
      {central.length === 0 && (
        <p className="synthesis-sub">None of your ideas belong to more than one circle yet. Try tapping the small circle tags on an idea to mark where else it fits.</p>
      )}
      {by(thinnest.id).length < 3 && (
        <p className="synthesis-sub muted">“{thinnest.label}” has the fewest ideas. Exploring it a little more may bring clarity.</p>
      )}
      <p className="muted small">Ikigai is discovered through living, not decided once. Return to this as you change.</p>
    </Section>
  );
}
