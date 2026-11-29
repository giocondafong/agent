// Fixed vocabulary of the app. Personal content never lives here: it comes from the user's own data.

export const DIMENSIONS = [
  { id: 'health', name: 'Salud física y mental', short: 'Salud', attention: 'Recuperar energía y descanso' },
  { id: 'growth', name: 'Crecimiento personal', short: 'Crecimiento', attention: 'Integrar lo que has aprendido' },
  { id: 'family', name: 'Familia', short: 'Familia', attention: 'Reflexionar sobre tu familia' },
  { id: 'romance', name: 'Relación de pareja', short: 'Pareja', attention: 'Cuidar tu corazón, sin prisa' },
  { id: 'friends', name: 'Amistades y comunidad', short: 'Amistades', attention: 'Crear comunidad' },
  { id: 'finances', name: 'Finanzas', short: 'Finanzas', attention: 'Fortalecer tu seguridad financiera' },
  { id: 'career', name: 'Carrera y aprendizaje', short: 'Carrera', attention: 'Reordenar tus prioridades de carrera' },
  { id: 'joy', name: 'Ocio y alegría', short: 'Alegría', attention: 'Hacer espacio para la alegría' },
  { id: 'spirit', name: 'Espiritualidad', short: 'Espíritu', attention: 'Reconectar espiritualmente' },
  { id: 'purpose', name: 'Propósito y sentido', short: 'Propósito', attention: 'Explorar tu propósito viviendo' },
];

export const DIM_FIELDS = [
  { id: 'feel', label: 'Cómo me siento ahora' },
  { id: 'working', label: 'Qué está funcionando' },
  { id: 'missing', label: 'Qué falta' },
  { id: 'control', label: 'Qué depende de mí' },
  { id: 'vision', label: 'Cómo quiero que sea esta área' },
  { id: 'ideal', label: 'Qué significa un 10/10 para mí' },
  { id: 'next', label: 'Un posible siguiente paso' },
  { id: 'notes', label: 'Notas' },
];

// Neutral wording so the vocabulary fits anyone.
export const MOODS = [
  { id: 'peaceful', label: 'En paz', tone: 'sage' },
  { id: 'happy', label: 'Feliz', tone: 'sage' },
  { id: 'energized', label: 'Con energía', tone: 'sage' },
  { id: 'grateful', label: 'Con gratitud', tone: 'sage' },
  { id: 'inspired', label: 'Con inspiración', tone: 'sage' },
  { id: 'overwhelmed', label: 'Con agobio', tone: 'clay' },
  { id: 'anxious', label: 'Con ansiedad', tone: 'clay' },
  { id: 'disconnected', label: 'Con desconexión', tone: 'clay' },
  { id: 'lonely', label: 'Con soledad', tone: 'stone' },
  { id: 'sad', label: 'Con tristeza', tone: 'stone' },
  { id: 'uncertain', label: 'Con incertidumbre', tone: 'stone' },
];
export const HEAVY_MOODS = ['overwhelmed', 'anxious'];
export const BRIGHT_MOODS = ['energized', 'inspired'];

export const DAILY_PROMPTS = [
  { id: 'mind', q: '¿Qué tengo en mente?' },
  { id: 'feeling', q: '¿Qué estoy sintiendo?' },
  { id: 'need', q: '¿Qué necesito?' },
  { id: 'beautiful', q: '¿Qué fue bonito hoy?' },
  { id: 'grateful', q: '¿Qué agradezco?' },
  { id: 'control', q: '¿Qué estoy intentando controlar?' },
  { id: 'release', q: '¿Qué puedo soltar?' },
];

export const WEEKLY_QUESTIONS = [
  { id: 'happy', q: '¿Qué me hizo feliz esta semana?' },
  { id: 'drained', q: '¿Qué me quitó energía?' },
  { id: 'gave', q: '¿Qué me dio energía?' },
  { id: 'done', q: '¿Qué logré?' },
  { id: 'learned', q: '¿Qué aprendí?' },
  { id: 'proud', q: '¿De qué me siento orgullo?' },
  { id: 'connected', q: '¿Dónde sentí conexión?' },
  { id: 'disconnected', q: '¿Dónde sentí desconexión?' },
  { id: 'joy', q: '¿Hice tiempo para la alegría?' },
  { id: 'values', q: '¿Viví de acuerdo con mis valores?' },
  { id: 'attention', q: '¿Qué necesita atención?' },
  { id: 'simplify', q: '¿Qué puedo simplificar la próxima semana?' },
];

export const MONTHLY_QUESTIONS = [
  { id: 'meaningful', q: '¿Cuál fue mi momento con más sentido?' },
  { id: 'changed', q: '¿Qué cambió en mi vida?' },
  { id: 'proud', q: '¿Qué me enorgullece?' },
  { id: 'difficult', q: '¿Qué fue difícil?' },
  { id: 'learned', q: '¿Qué aprendí sobre mí?' },
  { id: 'patterns', q: '¿Qué patrones noto?' },
  { id: 'more', q: '¿De qué quiero más?' },
  { id: 'less', q: '¿De qué quiero menos?' },
  { id: 'letgo', q: '¿Qué debería soltar?' },
  { id: 'next', q: '¿Cuál es mi prioridad el mes que viene?' },
];

export const HABITS = [
  { id: 'active', title: 'Sigue en movimiento; no te retires de la vida', practice: 'Haz algo que te mantenga en contacto con el mundo: un paseo, una tarea que te importe, una conversación.' },
  { id: 'slow', title: 'Tómatelo con calma', practice: 'Elige un momento para ir más despacio de lo normal. Sin prisa no significa sin avanzar.' },
  { id: 'eighty', title: 'No llenes el estómago del todo', practice: 'Hara hachi bu: haz una pausa en una comida y nota cuándo ya estás a gusto.' },
  { id: 'friends', title: 'Rodéate de buenas amistades', practice: 'Escribe a alguien con quien te sientas en casa, aunque sea un mensaje corto.' },
  { id: 'shape', title: 'Ponte en forma para tu próximo cumpleaños', practice: 'Movimiento amable que tu yo del futuro agradecerá. Cualquier cantidad cuenta.' },
  { id: 'smile', title: 'Sonríe', practice: 'Fíjate en algo que de verdad te haga sonreír, y permítetelo.' },
  { id: 'nature', title: 'Reconecta con la naturaleza', practice: 'Pasa unos minutos con el cielo, los árboles, el agua o las plantas, y míralos de verdad.' },
  { id: 'thanks', title: 'Da las gracias', practice: 'Nombra algo que agradeces: una persona, un momento, tu respiración.' },
  { id: 'moment', title: 'Vive el momento', practice: 'Haz una cosa cotidiana con toda tu atención, sin el móvil.' },
  { id: 'ikigai', title: 'Sigue tu ikigai', practice: 'Dedica un rato, aunque sean diez minutos, a algo que sientas tuyo.' },
];

export const REMINDERS = [
  'Tienes permiso para disfrutar la vida que estás construyendo.',
  'Tu valor no es tu productividad.',
  'No necesitas resolverlo todo hoy.',
  'La ambición y la paz pueden convivir.',
  'No vas tarde.',
  'Construye estabilidad, no solo logros.',
  'No te olvides de vivir mientras construyes tu futuro.',
];

export const SEASONS = [
  'Una etapa de reconexión', 'Una etapa de descubrimiento', 'Una etapa de construcción',
  'Una etapa de descanso', 'Una etapa de transición', 'Una etapa de cosecha',
];

export const IKIGAI_CATS = [
  { id: 'love', label: 'Lo que amo', short: 'Amo', color: 'var(--clay)',
    prompts: ['Actividades que me hacen feliz', 'Lo que me hace perder la noción del tiempo', 'Lo que me hace sentir con vida', 'Mis pasiones'] },
  { id: 'good', label: 'Lo que se me da bien', short: 'Talento', color: 'var(--sage)',
    prompts: ['Fortalezas naturales', 'Habilidades', 'Talentos', 'Experiencias', 'Lo que otras personas reconocen en mí'] },
  { id: 'need', label: 'Lo que el mundo necesita', short: 'Mundo', color: 'var(--forest)',
    prompts: ['Problemas que me importan', 'Causas en las que creo', 'Contribuciones que quiero hacer', 'El impacto que quiero tener'] },
  { id: 'paid', label: 'Por lo que me pueden pagar', short: 'Ingreso', color: 'var(--stone)',
    prompts: ['Habilidades profesionales', 'Oportunidades de negocio', 'Caminos profesionales', 'Experiencia', 'El valor que puedo ofrecer'] },
];

export const PATTERN_PROMPTS = [
  { id: 'themes', q: '¿Qué temas siguen apareciendo en mi vida?' },
  { id: 'alive', q: '¿Qué actividades me hacen sentir con vida?' },
  { id: 'problems', q: '¿Qué problemas me importan una y otra vez?' },
  { id: 'come', q: '¿Para qué acude a mí la gente?' },
  { id: 'changed', q: '¿Qué experiencias me cambiaron?' },
  { id: 'impact', q: '¿Qué tipo de impacto quiero tener?' },
  { id: 'prestige', q: '¿Qué haría aunque no tuviera prestigio?' },
  { id: 'unseen', q: '¿Qué seguiría importando aunque nadie supiera que lo hice?' },
];

export const LIFE_VISION = [
  { id: 'career', label: 'Carrera' }, { id: 'health', label: 'Salud' }, { id: 'love', label: 'Amor' },
  { id: 'home', label: 'Hogar' }, { id: 'friends', label: 'Amistades' }, { id: 'adventure', label: 'Aventura' },
  { id: 'finances', label: 'Libertad financiera' }, { id: 'spirit', label: 'Espiritualidad' },
  { id: 'purpose', label: 'Propósito' }, { id: 'peace', label: 'Paz interior' },
];

export const DEFAULT_MANIFESTO = `Quiero construir una vida en la que pueda crecer sin perder mi paz.
Quiero usar mis talentos para contribuir al mundo, crear proyectos con sentido y dejar un impacto positivo.
Quiero cuidar mi cuerpo, fortalecer mi espíritu, cultivar relaciones profundas y disfrutar de las cosas pequeñas.
No quiero medir mi valor por mis logros, mi cargo, el dinero o el reconocimiento.
Quiero ambición, pero también serenidad. Quiero descubrir, aprender, amar, crear y estar presente.
Mi propósito no es solo llegar lejos, sino disfrutar del camino y darle sentido a mi existencia.`;

export const EN_MANIFESTO = `I want to build a life where I can grow without losing my peace.
I want to use my talents to contribute to the world, create meaningful projects, and leave a positive impact.
I want to care for my body, strengthen my spirit, cultivate deep relationships, and enjoy the little things.
I don't want to measure my worth by my achievements, job title, money, or recognition.
I want ambition, but also serenity. I want to discover, learn, love, create, and be present.
My purpose is not only to go far, but to enjoy the journey and make my existence meaningful.`;

// ---------- Focus & Plan ----------
export const CATEGORIES = ['Carrera', 'Casa', 'Gestiones', 'Finanzas', 'Salud', 'Relaciones', 'Espiritualidad', 'Viajes', 'Ocio', 'Desarrollo personal', 'Emprendimiento'];
export const KINDS = [
  { id: 'task', label: 'Tarea' }, { id: 'idea', label: 'Idea' }, { id: 'concern', label: 'Preocupación' },
  { id: 'opportunity', label: 'Oportunidad' }, { id: 'project', label: 'Proyecto' }, { id: 'purchase', label: 'Compra' },
  { id: 'place', label: 'Lugar' }, { id: 'contact', label: 'Contacto' }, { id: 'admin', label: 'Gestión' }, { id: 'goal', label: 'Meta' },
];
export const BUCKETS = [
  { id: 'inbox', label: 'Bandeja', hint: 'Sin ordenar todavía' },
  { id: 'now', label: 'Ahora', hint: 'Esta semana' },
  { id: 'next', label: 'Próximo', hint: 'Los próximos 30 días' },
  { id: 'later', label: 'Más adelante', hint: 'De 3 a 12 meses' },
  { id: 'letgo', label: 'Soltar', hint: 'Ya no necesito cargarlo' },
];
export const ENERGY = [
  { id: 'low', label: 'Baja' }, { id: 'medium', label: 'Media' }, { id: 'high', label: 'Alta' },
];
export const PRIORITY = [{ id: 'high', label: 'Alta' }, { id: 'medium', label: 'Media' }, { id: 'low', label: 'Baja' }];
export const STATUS = [
  { id: 'todo', label: 'Pendiente' }, { id: 'doing', label: 'En curso' }, { id: 'waiting', label: 'En espera' }, { id: 'done', label: 'Hecho' },
];
export const PROJECT_TYPES = [
  { id: 'commitment', label: 'Compromiso', hint: 'Algo que he prometido y tiene consecuencias' },
  { id: 'project', label: 'Proyecto', hint: 'Algo que he elegido construir ahora' },
  { id: 'aspiration', label: 'Aspiración', hint: 'Algo que deseo, sin obligación' },
];
export const MAX_ACTIVE_PROJECTS = 3;
export const IDEA_STATES = [
  { id: 'captured', label: 'Capturada' }, { id: 'exploring', label: 'Explorando' }, { id: 'validating', label: 'Validando' },
  { id: 'active', label: 'Activa' }, { id: 'paused', label: 'En pausa' }, { id: 'archived', label: 'Archivada' },
];
export const IDEA_NATURE = [
  { id: 'interesting', label: 'Una idea interesante' },
  { id: 'research', label: 'Una oportunidad que investigar' },
  { id: 'committed', label: 'Un proyecto con compromiso' },
  { id: 'dream', label: 'Un sueño, por ahora' },
];
export const MAX_ACTIVE_IDEAS = 2;

export const CAREER_AREAS = [
  { id: 'strategy', label: 'Habilidades estratégicas' },
  { id: 'space', label: 'Conocimiento de la industria espacial' },
  { id: 'ai', label: 'IA y tecnologías emergentes' },
  { id: 'finance', label: 'Análisis financiero y de negocio' },
  { id: 'comms', label: 'Comunicación ejecutiva' },
  { id: 'leadership', label: 'Liderazgo' },
  { id: 'geopolitics', label: 'Geopolítica' },
  { id: 'market', label: 'Inteligencia de mercado' },
  { id: 'network', label: 'Networking' },
  { id: 'positioning', label: 'Posicionamiento profesional' },
  { id: 'brand', label: 'Marca personal' },
  { id: 'opportunities', label: 'Oportunidades profesionales' },
];
export const MAX_CAREER_FOCUS = 3;

// ---------- My Life ----------
export const BUCKET_CATS = ['Viajes', 'Aventura', 'Deporte', 'Aprendizaje', 'Carrera', 'Amor', 'Familia', 'Espiritualidad', 'Creatividad', 'Hogar', 'Contribución'];
export const PLACE_STATUS = [{ id: 'dream', label: 'Sueño' }, { id: 'planned', label: 'Planeado' }, { id: 'visited', label: 'Visitado' }];
export const FLOW_QUESTIONS = [
  { id: 'alive', q: '¿Cuándo me siento con más vida?' },
  { id: 'phone', q: '¿Qué me hace olvidarme del móvil?' },
  { id: 'energy', q: '¿Qué actividades me dan energía?' },
  { id: 'notgood', q: '¿Qué disfruto aunque todavía no se me dé bien?' },
  { id: 'miss', q: '¿Qué hace mucho que no hago y echo de menos?' },
];
export const FLOW_CATS = ['Creatividad', 'Deporte y movimiento', 'Naturaleza', 'Social', 'Aprendizaje', 'Espiritualidad', 'Aventura'];

// ---------- Inner world ----------
export const SPIRIT_PROMPTS = [
  { id: 'surrender', q: '¿Qué quiero entregar?' },
  { id: 'control', q: '¿Qué no puedo controlar?' },
  { id: 'peace', q: '¿Qué me da paz?' },
  { id: 'trust', q: '¿En qué quiero confiar más profundamente?' },
];
export const SPIRIT_TYPES = [
  { id: 'prayer', label: 'Oración' }, { id: 'reading', label: 'Lectura' },
  { id: 'reflection', label: 'Reflexión' }, { id: 'quiet', label: 'Momento de quietud' },
];

export const CIRCLES = [
  { id: 'family', label: 'Familia' }, { id: 'friends', label: 'Amistades' },
  { id: 'community', label: 'Comunidad' }, { id: 'romantic', label: 'Pareja' },
];
export const MOAI_PROMPTS = [
  { id: 'safe', q: '¿Quién me hace sentir a salvo?' },
  { id: 'inspires', q: '¿Quién me inspira?' },
  { id: 'reconnect', q: '¿Con quién quiero reconectar?' },
  { id: 'reciprocal', q: '¿Qué relaciones se sienten recíprocas?' },
  { id: 'knowBetter', q: '¿A quién me gustaría conocer mejor?' },
  { id: 'space', q: '¿Estoy dejando suficiente espacio para las personas?' },
  { id: 'showing', q: '¿Estoy presente para quienes quiero?' },
];

export const MOVEMENT = ['Pilates', 'Barre', 'Pesas', 'Ciclismo', 'Running', 'Flag football', 'Pádel', 'Surf', 'Caminar', 'Al aire libre', 'Otro'];

export const ADMIN_LISTS = [
  { id: 'shopping', label: 'Lista de compras' },
  { id: 'home', label: 'Organización de casa' },
  { id: 'maintenance', label: 'Mantenimiento' },
  { id: 'travel', label: 'Logística de viajes' },
];

export const QUARTER_MONTHS = ['Enero – marzo', 'Abril – junio', 'Julio – septiembre', 'Octubre – diciembre'];
export const QUARTER_LISTS = [
  { id: 'intentions', label: 'Tres intenciones' },
  { id: 'goals', label: 'Posibles metas' },
  { id: 'habits', label: 'Hábitos' },
  { id: 'experiences', label: 'Experiencias' },
];

export const labelOf = (list, id) => (list.find(x => x.id === id) || {}).label || '';
