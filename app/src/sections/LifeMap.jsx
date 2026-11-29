import Shell from '../components/Shell.jsx';
import Wheel from '../pages/Wheel.jsx';
import { Strengths, Vision } from '../pages/Vision.jsx';
import Health from '../pages/Health.jsx';
import Moai from '../pages/Moai.jsx';
import Finances from '../pages/Finances.jsx';
import Career from '../pages/Career.jsx';

const TABS = [
  { id: '', label: 'Rueda de la vida', el: Wheel },
  { id: 'vision', label: 'Visión y manifiesto', el: Vision },
  { id: 'strengths', label: 'Fortalezas', el: Strengths },
  { id: 'health', label: 'Salud y energía', el: Health },
  { id: 'moai', label: 'Relaciones y moai', el: Moai },
  { id: 'finances', label: 'Finanzas', el: Finances },
  { id: 'career', label: 'Carrera', el: Career },
];

export default function LifeMap({ tab, go }) {
  return (
    <Shell section="map" tabs={TABS} tab={tab} eyebrow="Mapa de vida" title="Diez áreas, una vida"
      intro="Una fotografía, no una nota. Dónde fluye tu energía, qué te importa ahora y cómo quieres que sea cada área.">
      {cur => { const El = TABS.find(t => t.id === cur).el; return <El go={go} />; }}
    </Shell>
  );
}
