import Shell from '../components/Shell.jsx';
import { Daily, History } from '../pages/Daily.jsx';
import { Weekly, Monthly } from '../pages/Reviews.jsx';
import Spirit from '../pages/Spirit.jsx';

const TABS = [
  { id: '', label: 'Hoy', el: Daily },
  { id: 'week', label: 'Semana', el: Weekly },
  { id: 'month', label: 'Mes', el: Monthly },
  { id: 'spirit', label: 'Espiritualidad', el: Spirit },
  { id: 'history', label: 'Historial y patrones', el: History },
];

export default function Journal({ tab, go }) {
  return (
    <Shell section="journal" tabs={TABS} tab={tab} eyebrow="Diario" title="Mi mundo interior"
      intro="Un espacio privado. Todo lo que escribas aquí se queda en este navegador.">
      {cur => { const El = TABS.find(t => t.id === cur).el; return <El go={go} />; }}
    </Shell>
  );
}
