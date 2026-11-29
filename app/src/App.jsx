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
  { id: 'home', label: 'Today', icon: Home, el: Dashboard },
  { id: 'wheel', label: 'Wheel of Life', icon: Circle, el: Wheel },
  { id: 'ikigai', label: 'Ikigai', icon: Flower2, el: Ikigai },
  { id: 'vision', label: 'Life Vision', icon: Compass, el: Vision },
  { id: 'habits', label: 'Ikigai Habits', icon: Leaf, el: Habits },
  { id: 'flow', label: 'Flow & Joy', icon: Sparkles, el: Flow },
  { id: 'spirit', label: 'Inner Peace', icon: Moon, el: Spirit },
  { id: 'moai', label: 'Moai', icon: Users, el: Moai },
  { id: 'finances', label: 'Finances', icon: Wallet, el: Finances },
  { id: 'growth', label: 'Career & Growth', icon: BookOpen, el: Growth },
  { id: 'reflection', label: 'Monthly Reflection', icon: NotebookPen, el: Reflection },
  { id: 'journey', label: '2027 Journey', icon: Map, el: Journey },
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
      if (confirm('Replace everything in this browser with the contents of this backup?')) replace(data);
    } catch {
      alert('This file could not be read. Please choose a backup exported from My Ikigai — Life OS.');
    }
  };

  const reset = () => {
    if (confirm('Start over? Every entry in this browser will be cleared and the initial Wheel of Life restored. Consider exporting a backup first.')) {
      replace(seed());
      go('home');
    }
  };

  const Current = ROUTES.find(r => r.id === route).el;

  return (
    <div className="shell">
      <header className="mobile-bar">
        <button className="brand-mini" onClick={() => go('home')}>My Ikigai</button>
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} strokeWidth={1.4} /></button>
      </header>

      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-top">
          <button className="brand" onClick={() => go('home')}>
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>
              <span className="brand-name">My Ikigai</span>
              <span className="brand-sub">Life OS · 2027</span>
            </span>
          </button>
          <button className="icon-btn close-nav" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} strokeWidth={1.4} /></button>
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
          <p className="save-state">{saved ? <><Check size={12} /> Saved in this browser</> : 'Saving…'}</p>
          <button onClick={exportData}><Download size={14} strokeWidth={1.4} /> Export data (JSON)</button>
          <button onClick={() => fileRef.current.click()}><Upload size={14} strokeWidth={1.4} /> Import backup</button>
          <button onClick={reset} className="muted-danger"><RotateCcw size={14} strokeWidth={1.4} /> Reset app</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="main" ref={mainRef} key={route}>
        <Current go={go} />
        <footer className="foot">
          <p>Am I building a life I genuinely enjoy living?</p>
        </footer>
      </main>
    </div>
  );
}
