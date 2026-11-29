import Shell from '../components/Shell.jsx';
import { Joy, Bucket, Places, Flow, Memories } from '../pages/Life.jsx';

const TABS = [
  { id: '', label: 'Alegrías', el: Joy },
  { id: 'bucket', label: 'Lista de vida', el: Bucket },
  { id: 'places', label: 'Lugares', el: Places },
  { id: 'flow', label: 'Flow', el: Flow },
  { id: 'memories', label: 'Recuerdos', el: Memories },
];

export default function MyLife({ tab, go }) {
  return (
    <Shell section="life" tabs={TABS} tab={tab} eyebrow="Mi vida" title="La vida que quiero vivir"
      intro="No es una lista de tareas. Es un lugar para lo que hace la vida bonita: alegrías, sueños, lugares y momentos que ya están ocurriendo.">
      {cur => { const El = TABS.find(t => t.id === cur).el; return <El go={go} />; }}
    </Shell>
  );
}
