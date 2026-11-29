import Shell from '../components/Shell.jsx';
import Board from '../pages/Board.jsx';
import Focus from '../pages/Focus.jsx';
import Projects from '../pages/Projects.jsx';
import Ideas from '../pages/Ideas.jsx';
import Admin from '../pages/Admin.jsx';
import Journey from '../pages/Journey.jsx';

const TABS = [
  { id: '', label: 'Bandeja y tablero', el: Board },
  { id: 'focus', label: 'Foco de 90 días', el: Focus },
  { id: 'projects', label: 'Proyectos', el: Projects },
  { id: 'ideas', label: 'Incubadora de ideas', el: Ideas },
  { id: 'admin', label: 'Casa y gestiones', el: Admin },
  { id: 'year', label: 'Mi 2027', el: Journey },
];

export default function Plan({ tab, go }) {
  return (
    <Shell section="plan" tabs={TABS} tab={tab} eyebrow="Foco y plan" title="Ordenar sin agobiarme"
      intro="Vacía tu mente aquí, sin ordenar nada al momento. Después decide con calma qué es para ahora, qué para después y qué puedes soltar.">
      {cur => { const El = TABS.find(t => t.id === cur).el; return <El go={go} />; }}
    </Shell>
  );
}
