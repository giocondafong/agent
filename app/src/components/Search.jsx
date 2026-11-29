import { useMemo, useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useStore, dayLabel } from '../store.jsx';

/** Searches everything the user has written and links to where it lives. */
function collect(state) {
  const r = [];
  const add = (text, where, go, extra = '') => { if (text) r.push({ text: String(text), where, go, extra }); };
  state.items.forEach(i => add(i.title, 'Foco y plan · ' + (i.category || 'Bandeja'), 'plan', [i.description, i.notes].filter(Boolean).join(' ')));
  state.projects.forEach(p => add(p.title, 'Proyectos', 'plan/projects', p.description));
  state.ideas.forEach(i => add(i.title, 'Incubadora de ideas', 'plan/ideas', [i.description, i.notes].join(' ')));
  state.focus.priorities.forEach(p => add(p.title, 'Foco de 90 días', 'plan/focus', [p.objective, p.why, p.nextAction].join(' ')));
  state.events.forEach(e => add(e.title, 'Fechas importantes · ' + (e.date ? dayLabel(e.date) : ''), 'plan/admin'));
  state.admin.documents.forEach(d => add(d.name, 'Documentos', 'plan/admin', d.notes));
  state.journal.checkins.forEach(c => Object.values(c.answers || {}).concat(Object.values(c.today || {})).forEach(t => add(t, 'Diario · ' + dayLabel(c.date), 'journal/history')));
  Object.entries(state.journal.weekly).forEach(([k, w]) => Object.values(w.answers || {}).forEach(t => add(t, 'Reflexión semanal · ' + dayLabel(k), 'journal/week')));
  Object.entries(state.journal.monthly).forEach(([k, m]) => Object.values(m.answers || {}).forEach(t => add(t, 'Revisión mensual · ' + k, 'journal/month')));
  state.spirit.entries.forEach(e => add(e.text, 'Espiritualidad · ' + dayLabel(e.date), 'journal/spirit'));
  state.spirit.quotes.forEach(q => add(q.text, 'Lecturas y citas', 'journal/spirit', q.source));
  state.life.joy.forEach(j => add(j.text, 'Alegrías', 'life'));
  state.life.bucket.forEach(b => add(b.text, 'Lista de vida · ' + (b.category || ''), 'life/bucket'));
  state.life.places.forEach(p => add(p.name, 'Lugares', 'life/places', [p.country, p.notes].join(' ')));
  state.life.memories.forEach(m => add(m.title, 'Recuerdos · ' + (m.date ? dayLabel(m.date) : ''), 'life/memories', m.text));
  state.moai.people.forEach(p => add(p.name, 'Moai', 'map/moai', [p.note, ...(p.interactions || []).map(i => i.text)].join(' ')));
  state.ikigai.items.forEach(i => add(i.text, 'Mi ikigai', 'ikigai'));
  state.ikigai.themes.forEach(t => add(t.text, 'Patrones', 'ikigai/patterns'));
  state.career.targets.forEach(t => add(t.text, 'Carrera', 'map/career'));
  return r;
}

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Search({ onClose, go }) {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const all = useMemo(() => collect(state), [state]);
  const results = q.trim().length < 2 ? [] : all.filter(r => norm(r.text + ' ' + r.extra).includes(norm(q.trim()))).slice(0, 40);

  return (
    <div className="search-wrap" onClick={onClose}>
      <div className="search-panel" onClick={e => e.stopPropagation()} role="dialog" aria-label="Buscar">
        <div className="search-input">
          <SearchIcon size={18} strokeWidth={1.4} />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Busca en tus tareas, ideas, diario, recuerdos…" aria-label="Buscar" />
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <ul className="search-results">
          {q.trim().length >= 2 && results.length === 0 && <li className="empty-line">Nada con «{q}».</li>}
          {results.map((r, i) => (
            <li key={i}>
              <button onClick={() => { onClose(); go(r.go); }}>
                <span className="kicker">{r.where}</span>
                <span className="search-text">{r.text.length > 140 ? r.text.slice(0, 140) + '…' : r.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
