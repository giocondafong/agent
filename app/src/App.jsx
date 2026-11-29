import { useEffect, useRef, useState } from 'react';
import {
  Home, Circle, Flower2, Compass, Leaf, Sparkles, Moon, Users, Wallet, BookOpen, NotebookPen, Map,
  Menu, X, Download, Upload, RotateCcw, Check,
} from 'lucide-react';
import { normalize, seed, useStore } from './store.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Wheel from './pages/Wheel.jsx';
import Ikigai from './pages/Ikigai.jsx';
import Vision from './pages/Vision.jsx';
import Habits from './pages/Habits.jsx';
import Flow from './pages/Flow.jsx';
import Spirit from './pages/Spirit.jsx';
import Moai from './pages/Moai.jsx';
import Finances from './pages/Finances.jsx';
import Growth from './pages/Growth.jsx';
import Reflection from './pages/Reflection.jsx';
import Journey from './pages/Journey.jsx';

const ROUTES = [
  { id: 'home', label: 'Hoy', icon: Home, el: Dashboard },
  { id: 'wheel', label: 'Rueda de la vida', icon: Circle, el: Wheel },
  { id: 'ikigai', label: 'Ikigai', icon: Flower2, el: Ikigai },
  { id: 'vision', label: 'Visión de vida', icon: Compass, el: Vision },
  { id: 'habits', label: 'Hábitos ikigai', icon: Leaf, el: Habits },
  { id: 'flow', label: 'Flow y alegría', icon: Sparkles, el: Flow },
  { id: 'spirit', label: 'Paz interior', icon: Moon, el: Spirit },
  { id: 'moai', label: 'Moai', icon: Users, el: Moai },
  { id: 'finances', label: 'Finanzas', icon: Wallet, el: Finances },
  { id: 'growth', label: 'Carrera y crecimiento', icon: BookOpen, el: Growth },
  { id: 'reflection', label: 'Reflexión mensual', icon: NotebookPen, el: Reflection },
  { id: 'journey', label: 'Viaje 2027', icon: Map, el: Journey },
];

const routeFromHash = () => {
  const id = window.location.hash.replace(/^#\/?/, '');
  return ROUTES.some(r => r.id === id) ? id : 'home';
};

export default function App() {
  const { state, replace, saved } = useStore();
  const [route, setRoute] = useState(routeFromHash);
  const [open, setOpen] = useState(false);
  const fileRef = useRef();
  const mainRef = useRef();

  useEffect(() => {
    const on = () => { setRoute(routeFromHash()); setOpen(false); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const go = id => { window.location.hash = '/' + id; };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `life-os-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importData = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = normalize(JSON.parse(await file.text()));
      if (confirm('¿Reemplazar todo lo que hay en este navegador por el contenido de esta copia?')) replace(data);
    } catch {
      alert('No se pudo leer el archivo. Elige una copia exportada desde Mi Ikigai.');
    }
  };

  const reset = () => {
    if (confirm('¿Empezar de cero? Se borrará todo lo que hay en este navegador y se restaurará la rueda de la vida inicial. Te recomiendo exportar una copia antes.')) {
      replace(seed());
      go('home');
    }
  };

  const Current = ROUTES.find(r => r.id === route).el;

  return (
    <div className="shell">
      <header className="mobile-bar">
        <button className="brand-mini" onClick={() => go('home')}>Mi Ikigai</button>
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Abrir menú"><Menu size={20} strokeWidth={1.4} /></button>
      </header>

      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Navegación principal">
        <div className="sidebar-top">
          <button className="brand" onClick={() => go('home')}>
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>
              <span className="brand-name">Mi Ikigai</span>
              <span className="brand-sub">Life OS · 2027</span>
            </span>
          </button>
          <button className="icon-btn close-nav" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X size={20} strokeWidth={1.4} /></button>
        </div>
        <nav>
          {ROUTES.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#/${id}`} className={route === id ? 'active' : ''} aria-current={route === id ? 'page' : undefined} onClick={() => setOpen(false)}>
              <Icon size={17} strokeWidth={1.3} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p className="save-state">{saved ? <><Check size={12} /> Guardado en este navegador</> : 'Guardando…'}</p>
          <button onClick={exportData}><Download size={14} strokeWidth={1.4} /> Exportar datos (JSON)</button>
          <button onClick={() => fileRef.current.click()}><Upload size={14} strokeWidth={1.4} /> Importar copia</button>
          <button onClick={reset} className="muted-danger"><RotateCcw size={14} strokeWidth={1.4} /> Reiniciar app</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="main" ref={mainRef} key={route}>
        <Current go={go} />
        <footer className="foot">
          <p>¿Estoy construyendo una vida que disfruto de verdad?</p>
        </footer>
      </main>
    </div>
  );
}
