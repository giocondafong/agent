import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';

export function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <header className="page-header">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="display">{title}</h1>
      {intro && <p className="lede">{intro}</p>}
      {children}
    </header>
  );
}

export function Section({ title, kicker, actions, children, className = '' }) {
  return (
    <section className={`section ${className}`}>
      {(title || actions) && (
        <div className="section-head">
          <div>
            {kicker && <p className="kicker">{kicker}</p>}
            {title && <h2 className="section-title">{title}</h2>}
          </div>
          {actions && <div className="section-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * Content written as an interpretation starts with "Sugerencia:"; content that is
 * genuinely missing starts with "Pregunta:". Both get a visible label.
 */
export const SUGGEST_PREFIX = 'Sugerencia:';
export const QUESTION_PREFIX = 'Pregunta:';
export const textKind = v => (typeof v !== 'string' ? null : v.trimStart().startsWith(SUGGEST_PREFIX) ? 'suggested' : v.trimStart().startsWith(QUESTION_PREFIX) ? 'question' : null);

/** Small label for suggested / open-question content. Clicking it makes the content yours. */
export function Tag({ kind, onAccept }) {
  if (!kind) return null;
  const label = kind === 'suggested' ? 'Sugerencia' : 'Pregunta abierta';
  const title = kind === 'suggested'
    ? 'Interpretación, no un hecho. Pulsa si ya la sientes tuya.'
    : 'Falta información: respóndela cuando quieras. Pulsa para quitar la etiqueta.';
  return onAccept
    ? <button type="button" className={`tag ${kind}`} onClick={onAccept} title={title}>{label}</button>
    : <span className={`tag ${kind}`} title={title}>{label}</span>;
}

/** Auto-growing textarea that saves on every change. */
export function Field({ label, value, onChange, placeholder, rows = 2, serif = false, hint }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 2 + 'px';
  }, [value]);
  return (
    <label className="field">
      {(label || textKind(value)) && (
        <span className="field-label">{label}{' '}
          <Tag kind={textKind(value)} onAccept={() => onChange(value.trimStart().replace(/^(Sugerencia|Pregunta):\s*/, ''))} />
        </span>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={serif ? 'serif-input' : ''}
        value={value || ''}
        placeholder={placeholder || 'Escribe con libertad…'}
        onChange={e => onChange(e.target.value)}
      />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

/** Inline textarea that grows with its content (for text that may wrap). */
export function AutoText({ value, onChange, className = '', ...rest }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [value]);
  useEffect(() => {
    const on = () => { const el = ref.current; if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return <textarea ref={ref} rows={1} className={`auto-text ${className}`} value={value || ''} onChange={e => onChange(e.target.value.replace(/\n/g, ' '))} {...rest} />;
}

export function TextInput({ value, onChange, placeholder, className = '', ...rest }) {
  return <input className={`text-input ${className}`} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} {...rest} />;
}

export function NumberInput({ value, onChange, prefix, ...rest }) {
  return (
    <span className="number-input">
      {prefix && <span className="prefix">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={value === 0 || value ? value : ''}
        placeholder="0"
        onChange={e => onChange(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))}
        {...rest}
      />
    </span>
  );
}

/** Add form: an input plus a button; Enter submits. */
export function AddRow({ placeholder, onAdd, children, label = 'Añadir' }) {
  const [text, setText] = useState('');
  const submit = e => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAdd(t);
    setText('');
  };
  return (
    <form className="add-row" onSubmit={submit}>
      <input className="text-input" value={text} placeholder={placeholder} onChange={e => setText(e.target.value)} aria-label={placeholder} />
      {children}
      <button className="btn ghost" type="submit" aria-label={label}><Plus size={16} strokeWidth={1.6} /> <span className="hide-sm">{label}</span></button>
    </form>
  );
}

/** A simple checkable list of { id, text, done } with inline editing. */
export function CheckList({ items, onChange, placeholder, empty, checkable = true }) {
  const set = (id, patch) => onChange(items.map(i => (i.id === id ? { ...i, ...patch } : i)));
  return (
    <div className="checklist">
      {items.length === 0 && empty && <p className="empty-line">{empty}</p>}
      <ul>
        {items.map(i => (
          <li key={i.id} className={`${i.done ? 'done' : ''} ${i.tag ? 'tagged' : ''}`}>
            {checkable && (
              <button className={`check ${i.done ? 'on' : ''}`} onClick={() => set(i.id, { done: !i.done })} aria-label={i.done ? 'Marcar como pendiente' : 'Marcar como hecho'}>
                {i.done && <Check size={12} strokeWidth={2} />}
              </button>
            )}
            <span className="check-text">
              <AutoText value={i.text} onChange={v => set(i.id, { text: v })} aria-label="Editar" />
              <Tag kind={i.tag} onAccept={() => set(i.id, { tag: undefined })} />
            </span>
            <button className="icon-btn subtle" onClick={() => onChange(items.filter(x => x.id !== i.id))} aria-label="Quitar">
              <X size={14} strokeWidth={1.6} />
            </button>
          </li>
        ))}
      </ul>
      <AddRow placeholder={placeholder} onAdd={text => onChange([...items, { id: Math.random().toString(36).slice(2, 10), text, done: false }])} />
    </div>
  );
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={22} strokeWidth={1.2} />}
      <p className="empty-title">{title}</p>
      {children && <p className="empty-body">{children}</p>}
    </div>
  );
}

export function Scale({ value, onChange, label, max = 10 }) {
  return (
    <div className="scale" role="radiogroup" aria-label={label}>
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <button key={n} role="radio" aria-checked={value === n} className={`scale-dot ${value >= n ? 'filled' : ''} ${value === n ? 'current' : ''}`} onClick={() => onChange(value === n ? null : n)}>
          {n}
        </button>
      ))}
    </div>
  );
}

export function Progress({ value, tone = 'sage' }) {
  const pct = Math.max(0, Math.min(1, value || 0)) * 100;
  return <div className={`progress ${tone}`}><span style={{ width: pct + '%' }} /></div>;
}

export function DeleteButton({ onClick, label = 'Eliminar' }) {
  return (
    <button className="icon-btn subtle" onClick={onClick} aria-label={label} title={label}>
      <Trash2 size={14} strokeWidth={1.5} />
    </button>
  );
}

export function Tabs({ value, onChange, options }) {
  return (
    <div className="tabs" role="tablist">
      {options.map(o => (
        <button key={o.id} role="tab" aria-selected={value === o.id} className={value === o.id ? 'active' : ''} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const fmtMoney = (n, cur = '$') =>
  `${cur}${(Number(n) || 0).toLocaleString('es-ES', { maximumFractionDigits: 0 })}`;

/** Small labelled select. options: [{id,label}] or strings. */
export function Select({ value, onChange, options, label, className = '', allowEmpty }) {
  return (
    <select className={`mini-select ${className}`} value={value ?? ''} onChange={e => onChange(e.target.value)} aria-label={label}>
      {allowEmpty && <option value="">{allowEmpty}</option>}
      {options.map(o => typeof o === 'string'
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  );
}

/** Pill group: single or multiple choice. */
export function Pills({ value, onChange, options, multiple = false, label, small = false }) {
  const isOn = id => (multiple ? (value || []).includes(id) : value === id);
  const toggle = id => {
    if (multiple) onChange(isOn(id) ? value.filter(x => x !== id) : [...(value || []), id]);
    else onChange(isOn(id) ? null : id);
  };
  return (
    <div className={`mood-row ${small ? 'small' : ''}`} role={multiple ? 'group' : 'radiogroup'} aria-label={label}>
      {options.map(o => (
        <button key={o.id} type="button" role={multiple ? 'checkbox' : 'radio'} aria-checked={isOn(o.id)}
          className={`mood ${o.tone || 'sage'} ${isOn(o.id) ? 'on' : ''}`} onClick={() => toggle(o.id)}>{o.label}</button>
      ))}
    </div>
  );
}

/** Compact 1–10 slider with its value. */
export function Slider10({ value, onChange, label, min = 1, max = 10, step = 1 }) {
  const v = typeof value === 'number' ? value : null;
  return (
    <label className="slider10">
      <span className="slider10-head"><span>{label}</span><strong>{v ?? '—'}</strong></span>
      <input type="range" min={min} max={max} step={step} value={v ?? Math.round((min + max) / 2)}
        className={v === null ? 'unset' : ''} style={{ '--p': (((v ?? min) - min) / (max - min)) * 100 + '%' }}
        onChange={e => onChange(Number(e.target.value))} aria-label={label} />
    </label>
  );
}

/** Hash-based sub navigation inside a section. */
export function SubNav({ section, tabs, current }) {
  return (
    <nav className="subnav" aria-label="Secciones">
      {tabs.map(t => (
        <a key={t.id} href={`#/${section}${t.id ? '/' + t.id : ''}`} className={current === t.id ? 'active' : ''} aria-current={current === t.id ? 'page' : undefined}>{t.label}</a>
      ))}
    </nav>
  );
}

