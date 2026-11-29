import { useEffect, useRef, useState } from 'react';
import { Home as HomeIcon, Circle, Flower2, LayoutList, NotebookPen, Sparkles, Search as SearchIcon, Download, Upload, RotateCcw, Check, MoreHorizontal, X } from 'lucide-react';
import { normalize, seed, useStore } from './store.jsx';
import { allImages, putImage } from './images.js';
import Home from './pages/Home.jsx';
import LifeMap from './sections/LifeMap.jsx';
import IkigaiSection from './sections/IkigaiSection.jsx';
import Plan from './sections/Plan.jsx';
import Journal from './sections/Journal.jsx';
import MyLife from './sections/MyLife.jsx';
import Search from './components/Search.jsx';

export const SECTIONS = [
  { id: 'home', label: 'Inicio', sub: '¿Dónde estoy?', icon: HomeIcon, el: Home },
  { id: 'map', label: 'Mapa de vida', sub: 'Rueda de la vida', icon: Circle, el: LifeMap },
  { id: 'ikigai', label: 'Mi ikigai', sub: 'Descubrir mi propósito', icon: Flower2, el: IkigaiSection },
  { id: 'plan', label: 'Foco y plan', sub: 'Organizar mi vida', icon: LayoutList, el: Plan },
  { id: 'journal', label: 'Diario', sub: 'Mi mundo interior', icon: NotebookPen, el: Journal },
  { id: 'life', label: 'Mi vida', sub: 'Alegría, recuerdos y sueños', icon: Sparkles, el: MyLife },
];

const parseHash = () => {
  const [section = 'home', tab = ''] = window.location.hash.replace(/^#\/?/, '').split('/');
  return SECTIONS.some(s => s.id === section) ? { section, tab } : { section: 'home', tab: '' };
};

export default function App() {
  const { state, replace, saved } = useStore();
  const [route, setRoute] = useState(parseHash);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    const on = () => { setRoute(parseHash()); setMenu(false); setSearch(false); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      if (e.key === 'Escape') { setSearch(false); setMenu(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = path => { window.location.hash = '/' + path; };

  const exportData = async () => {
    let images = {};
    try { images = await allImages(); } catch { /* no photos */ }
    const blob = new Blob([JSON.stringify({ ...state, images }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mi-ikigai-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMenu(false);
  };

  const importData = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      const { images, ...rest } = raw;
      const data = normalize(rest);
      if (!confirm('¿Reemplazar todo lo que hay en este navegador por el contenido de esta copia?')) return;
      for (const [id, url] of Object.entries(images || {})) await putImage(id, url).catch(() => {});
      replace(data);
      go('home');
    } catch {
      alert('No se pudo leer el archivo. Elige una copia exportada desde Mi Ikigai.');
    }
    setMenu(false);
  };

  const reset = () => {
    if (confirm('¿Empezar de cero? Se borrará todo lo que hay en este navegador. Te recomiendo exportar una copia antes.')) {
      replace(seed());
      go('home');
    }
    setMenu(false);
  };

  const current = SECTIONS.find(s => s.id === route.section);
  const Current = current.el;

  const tools = (
    <div className="tools">
      <p className="save-state">{saved ? <><Check size={12} /> Guardado en este navegador</> : 'Guardando…'}</p>
      <button onClick={exportData}><Download size={14} strokeWidth={1.4} /> Exportar datos (JSON)</button>
      <button onClick={() => fileRef.current.click()}><Upload size={14} strokeWidth={1.4} /> Importar copia</button>
      <button onClick={reset} className="muted-danger"><RotateCcw size={14} strokeWidth={1.4} /> Reiniciar app</button>
    </div>
  );

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Navegación principal">
        <a className="brand" href="#/home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>
            <span className="brand-name">My Ikigai</span>
            <span className="brand-sub">La vida que estoy construyendo</span>
          </span>
        </a>
        <button className="search-btn" onClick={() => setSearch(true)}><SearchIcon size={14} strokeWidth={1.5} /> Buscar <kbd>⌘K</kbd></button>
        <nav>
          {SECTIONS.map(({ id, label, sub, icon: Icon }) => (
            <a key={id} href={`#/${id}`} className={route.section === id ? 'active' : ''} aria-current={route.section === id ? 'page' : undefined}>
              <Icon size={17} strokeWidth={1.3} />
              <span><span className="nav-label">{label}</span><span className="nav-sub">{sub}</span></span>
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">{tools}</div>
      </aside>

      <header className="mobile-bar">
        <a className="brand-mini" href="#/home">My Ikigai</a>
        <span className="row-gap">
          <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Buscar"><SearchIcon size={18} strokeWidth={1.4} /></button>
          <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Más opciones"><MoreHorizontal size={20} strokeWidth={1.4} /></button>
        </span>
      </header>

      <main className="main" key={route.section + route.tab}>
        <Current tab={route.tab} go={go} />
        <footer className="foot"><p>{state.profile.question}</p></footer>
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#/${id}`} className={route.section === id ? 'active' : ''} aria-current={route.section === id ? 'page' : undefined}>
            <Icon size={19} strokeWidth={1.3} />
            <span>{label.replace('Mapa de vida', 'Mapa').replace('Foco y plan', 'Plan').replace('Mi ikigai', 'Ikigai')}</span>
          </a>
        ))}
      </nav>

      {menu && (
        <div className="sheet-wrap" onClick={() => setMenu(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-head"><strong>Mis datos</strong><button className="icon-btn" onClick={() => setMenu(false)} aria-label="Cerrar"><X size={18} /></button></div>
            {tools}
          </div>
        </div>
      )}
      {search && <Search onClose={() => setSearch(false)} go={go} />}
      <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
    </div>
  );
}
