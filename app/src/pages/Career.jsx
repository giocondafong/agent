import { CAREER_AREAS, MAX_CAREER_FOCUS } from '../data.js';
import { monthKey, monthLabel, useStore } from '../store.jsx';
import { AutoText, CheckList, Field, Section } from '../components/ui.jsx';

/** Strategic development: a few areas in focus at a time instead of chasing every opportunity. */
export default function Career() {
  const { state, update } = useStore();
  const c = state.career;
  const m = monthKey();
  const inFocus = CAREER_AREAS.filter(a => c.areas[a.id]?.focus).length;
  const setA = (id, patch) => update(s => { s.career.areas[id] = { ...(s.career.areas[id] || {}), ...patch }; });

  return (
    <>
      <aside className="reminder"><p>Mi carrera es parte de mi vida, <em>no toda mi identidad.</em></p></aside>

      <Section kicker="Visión profesional" title="Hacia dónde quiero crecer">
        <Field value={c.vision} onChange={v => update(s => { s.career.vision = v; })} rows={3} serif placeholder="La carrera que quiero construir, y por qué…" />
      </Section>

      <Section kicker={`${inFocus} de ${MAX_CAREER_FOCUS} áreas en foco`} title="Desarrollo estratégico">
        <p className="muted small">Elige como mucho tres áreas en las que crecer ahora. Las demás no desaparecen: esperan su momento.</p>
        <div className="career-areas">
          {CAREER_AREAS.map(a => {
            const d = c.areas[a.id] || {};
            const blocked = !d.focus && inFocus >= MAX_CAREER_FOCUS;
            return (
              <div key={a.id} className={`career-area ${d.focus ? 'focus' : ''}`}>
                <div className="pair-main">
                  <strong>{a.label}</strong>
                  <button className={`chip-btn ${d.focus ? 'on' : ''}`} disabled={blocked} title={blocked ? 'Ya tienes tres áreas en foco' : ''} onClick={() => setA(a.id, { focus: !d.focus })}>
                    {d.focus ? 'En foco' : 'Poner en foco'}
                  </button>
                </div>
                <AutoText className="pair-sub" value={d.notes} placeholder="Dónde estoy en esto…" onChange={v => setA(a.id, { notes: v })} aria-label={`Notas: ${a.label}`} />
                <AutoText className="pair-sub next" value={d.next} placeholder="Siguiente paso…" onChange={v => setA(a.id, { next: v })} aria-label={`Siguiente paso: ${a.label}`} />
              </div>
            );
          })}
        </div>
      </Section>

      <Section kicker="Aspiraciones, no planes confirmados" title="Organizaciones y caminos que me inspiran">
        <CheckList items={c.targets} onChange={v => update(s => { s.career.targets = v; })} placeholder="Una organización, un rol o un camino por explorar" checkable={false} />
      </Section>

      <Section kicker={monthLabel(m)} title="Este mes quiero aprender">
        <CheckList items={c.learning[m] || []} onChange={v => update(s => { s.career.learning[m] = v; })} placeholder="Una meta de aprendizaje para este mes…" />
      </Section>

      <div className="grid-2">
        <Section title="Libros" className="compact-section">
          <CheckList items={c.books} onChange={v => update(s => { s.career.books = v; })} placeholder="Título — autoría" />
        </Section>
        <Section title="Cursos" className="compact-section">
          <CheckList items={c.courses} onChange={v => update(s => { s.career.courses = v; })} placeholder="Un curso que hago o quiero hacer" />
        </Section>
      </div>
    </>
  );
}
