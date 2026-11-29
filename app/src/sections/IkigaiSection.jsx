import Shell from '../components/Shell.jsx';
import Ikigai from '../pages/Ikigai.jsx';
import Patterns from '../pages/Patterns.jsx';
import Habits from '../pages/Habits.jsx';

const TABS = [
  { id: '', label: 'Los cuatro círculos', el: Ikigai },
  { id: 'patterns', label: 'Patrones', el: Patterns },
  { id: 'habits', label: 'Los 10 principios', el: Habits },
];

export default function IkigaiSection({ tab, go }) {
  return (
    <Shell section="ikigai" tabs={TABS} tab={tab} eyebrow="Mi ikigai" title="Una razón de ser"
      intro="Tu propósito se descubre viviendo, no solo pensando. Aquí lo exploras con calma, como una hipótesis que evoluciona contigo.">
      {cur => { const El = TABS.find(t => t.id === cur).el; return <El go={go} />; }}
    </Shell>
  );
}
