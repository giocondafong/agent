export const DIMENSIONS = [
  { id: 'health', name: 'Salud física y mental', short: 'Salud' },
  { id: 'growth', name: 'Crecimiento personal', short: 'Crecimiento' },
  { id: 'family', name: 'Familia', short: 'Familia' },
  { id: 'romance', name: 'Relación de pareja', short: 'Pareja' },
  { id: 'friends', name: 'Amistades y comunidad', short: 'Amistades' },
  { id: 'finances', name: 'Finanzas', short: 'Finanzas' },
  { id: 'career', name: 'Carrera y aprendizaje', short: 'Carrera' },
  { id: 'joy', name: 'Ocio y alegría', short: 'Alegría' },
  { id: 'spirit', name: 'Espiritualidad', short: 'Espíritu' },
  { id: 'purpose', name: 'Propósito y sentido', short: 'Propósito' },
];

// Wording avoids gendered adjectives so it fits anyone.
export const MOODS = [
  { id: 'peaceful', label: 'En paz', tone: 'sage' },
  { id: 'happy', label: 'Feliz', tone: 'sage' },
  { id: 'energized', label: 'Con energía', tone: 'sage' },
  { id: 'overwhelmed', label: 'Con agobio', tone: 'clay' },
  { id: 'disconnected', label: 'Con desconexión', tone: 'clay' },
  { id: 'sad', label: 'Con tristeza', tone: 'stone' },
  { id: 'uncertain', label: 'Con incertidumbre', tone: 'stone' },
];

export const HABITS = [
  { id: 'active', title: 'Sigue en movimiento; no te retires de la vida', practice: 'Haz hoy algo que te mantenga en contacto con el mundo: un paseo, una tarea que te importe, una conversación.' },
  { id: 'slow', title: 'Tómatelo con calma', practice: 'Elige un momento para ir más despacio de lo normal. Sin prisa no significa sin avanzar.' },
  { id: 'eighty', title: 'No llenes el estómago del todo', practice: 'Hara hachi bu: haz una pausa en una comida y nota cuándo ya estás a gusto.' },
  { id: 'friends', title: 'Rodéate de buenas amistades', practice: 'Escribe a alguien con quien te sientas en casa, aunque sea un mensaje corto.' },
  { id: 'shape', title: 'Ponte en forma para tu próximo cumpleaños', practice: 'Movimiento amable que tu yo del futuro agradecerá. Cualquier cantidad cuenta.' },
  { id: 'smile', title: 'Sonríe', practice: 'Fíjate en algo que de verdad te haga sonreír hoy, y permítetelo.' },
  { id: 'nature', title: 'Reconecta con la naturaleza', practice: 'Pasa unos minutos con el cielo, los árboles, el agua o las plantas, y míralos de verdad.' },
  { id: 'thanks', title: 'Da las gracias', practice: 'Nombra algo que agradeces: una persona, un momento, tu respiración.' },
  { id: 'moment', title: 'Vive el momento', practice: 'Haz una cosa cotidiana con toda tu atención, sin el móvil.' },
  { id: 'ikigai', title: 'Sigue tu ikigai', practice: 'Dedica un rato, aunque sean diez minutos, a algo que sientas tuyo.' },
];

export const REFLECTIONS = [
  'No tienes que ganarte el descanso. Descansar también es parte de vivir bien.',
  'La atención pequeña y constante a lo que importa es la forma de construir una vida con sentido.',
  'La paz no es la ausencia de ambición. Es una ambición que ya no te cuesta ser tú.',
  'Fíjate en qué hizo que hoy te sintieras con vida. Eso es información, no suerte.',
  'Una puntuación baja no es un veredicto. Solo indica hacia dónde quiere ir la luz.',
  'Las personas que te hacen sentir a salvo también son parte de tu riqueza.',
  'Ir despacio también es una dirección.',
  'Pregúntate menos «¿qué debo lograr?» y más «¿cómo quiero que se sientan mis días?».',
  'La gratitud convierte lo que tienes en suficiente.',
  'Puedes crecer sin convertirte en alguien que no reconoces.',
  'Lo que repites con suavidad acaba siendo quien eres.',
  'Estar presente es la forma de éxito más subestimada.',
  'Que tu propósito sea una brújula, no una jaula.',
  'Hay temporadas para sembrar y temporadas para descansar. Ambas pertenecen al año.',
  'Puedes sostener grandes sueños con la mano abierta y sin prisa.',
  'La alegría no es el premio por terminar. Es el combustible para seguir.',
  'Vuelve a tu respiración. Lleva todo el día esperándote.',
  'Tu valor nunca se midió en títulos.',
  'Hoy, elige la profundidad antes que la velocidad en al menos una cosa.',
  'El equilibrio no es un lugar al que se llega. Es una práctica a la que se vuelve.',
  'Los momentos en que pierdes la noción del tiempo señalan algo.',
  'Cuida tu cuerpo: es la casa donde vive tu propósito.',
  '¿Cómo sería hoy si confiaras un poco más en ti?',
  'Una buena vida está hecha sobre todo de días corrientes vividos con atención.',
  'Suelta una cosa que nunca te tocó cargar.',
  'La conexión es un hábito, no un accidente.',
  'La curiosidad es una forma tranquila de valentía.',
  'Suficiente es una palabra preciosa.',
  'Puedes volver a empezar a cualquier hora del día.',
  'La pregunta no es si tu vida se ve bien, sino si se siente tuya.',
];

export const SEASONS = [
  'Una etapa de reconexión',
  'Una etapa de descubrimiento',
  'Una etapa de construcción',
  'Una etapa de descanso',
  'Una etapa de transición',
  'Una etapa de cosecha',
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

export const VISION_FIELDS = [
  { id: 'vision', label: 'Mi visión personal' },
  { id: 'become', label: 'La persona en la que quiero convertirme' },
  { id: 'feel', label: 'Cómo quiero sentirme cada día' },
  { id: 'lifestyle', label: 'Mi estilo de vida ideal' },
  { id: 'success', label: 'Mi definición de éxito' },
  { id: 'contribute', label: 'Lo que quiero aportar al mundo' },
  { id: 'legacy', label: 'El legado que quiero dejar' },
  { id: 'refuse', label: 'Lo que me niego a sacrificar para tener éxito' },
];

export const DEFAULT_MANIFESTO = `Quiero construir una vida en la que pueda crecer sin perder mi paz.
Quiero usar mis talentos para contribuir al mundo, crear proyectos con sentido y dejar un impacto positivo.
Quiero cuidar mi cuerpo, fortalecer mi espíritu, cultivar relaciones profundas y disfrutar de las cosas pequeñas.
No quiero medir mi valor por mis logros, mi cargo, el dinero o el reconocimiento.
Quiero ambición, pero también serenidad. Quiero descubrir, aprender, amar, crear y estar presente.
Mi propósito no es solo llegar lejos, sino disfrutar del camino y darle sentido a mi existencia.`;

// The original English defaults, so saved data that still holds them can be translated.
export const EN_MANIFESTO = `I want to build a life where I can grow without losing my peace.
I want to use my talents to contribute to the world, create meaningful projects, and leave a positive impact.
I want to care for my body, strengthen my spirit, cultivate deep relationships, and enjoy the little things.
I don't want to measure my worth by my achievements, job title, money, or recognition.
I want ambition, but also serenity. I want to discover, learn, love, create, and be present.
My purpose is not only to go far, but to enjoy the journey and make my existence meaningful.`;

export const FLOW_QUESTIONS = [
  { id: 'time', q: '¿Qué actividades me hacen perder la noción del tiempo?' },
  { id: 'alive', q: '¿Cuándo me siento con más vida?' },
  { id: 'energy', q: '¿Qué actividades me dan energía en lugar de agotarme?' },
  { id: 'unrewarded', q: '¿Qué haría aunque nadie me lo recompensara?' },
  { id: 'miss', q: '¿Qué hace mucho que no hago y echo de menos?' },
];

export const FLOW_CATS = ['Creatividad', 'Deporte y movimiento', 'Naturaleza', 'Social', 'Aprendizaje', 'Espiritualidad', 'Aventura'];

export const SPIRIT_PROMPTS = [
  { id: 'surrender', q: '¿Qué necesito soltar y entregar?' },
  { id: 'control', q: '¿Qué estoy intentando controlar?' },
  { id: 'peace', q: '¿Qué me devuelve a la paz?' },
];

export const CIRCLES = [
  { id: 'family', label: 'Familia' },
  { id: 'friends', label: 'Amistades' },
  { id: 'community', label: 'Comunidad' },
  { id: 'romantic', label: 'Pareja' },
];

export const MOAI_PROMPTS = [
  { id: 'safe', q: '¿Quién me hace sentir a salvo y con apoyo?' },
  { id: 'reconnect', q: '¿Con quién necesito reconectar?' },
  { id: 'reciprocal', q: '¿Qué relaciones se sienten recíprocas?' },
  { id: 'intentional', q: '¿Con quién quiero pasar más tiempo con intención?' },
];

export const REFLECTION_QUESTIONS = [
  { id: 'happy', q: '¿Qué me hizo feliz este mes?' },
  { id: 'difficult', q: '¿Qué fue difícil?' },
  { id: 'learned', q: '¿Qué aprendí sobre mí?' },
  { id: 'proud', q: '¿Qué me enorgullece?' },
  { id: 'disconnected', q: '¿Dónde sentí desconexión?' },
  { id: 'more', q: '¿De qué quiero más?' },
  { id: 'less', q: '¿De qué quiero menos?' },
  { id: 'letgo', q: '¿Qué debería soltar?' },
  { id: 'meaningful', q: '¿Cuál fue mi momento con más sentido?' },
];

export const GROWTH_LISTS = [
  { id: 'careerGoals', label: 'Metas profesionales actuales', placeholder: 'Una meta para esta etapa de mi carrera' },
  { id: 'skills', label: 'Habilidades que estoy desarrollando', placeholder: 'Una habilidad que estoy cultivando' },
  { id: 'books', label: 'Libros que estoy leyendo', placeholder: 'Título — autoría' },
  { id: 'courses', label: 'Cursos', placeholder: 'Un curso que hago o quiero hacer' },
  { id: 'projects', label: 'Proyectos', placeholder: 'Un proyecto que me importa' },
  { id: 'opportunities', label: 'Oportunidades profesionales', placeholder: 'Una oportunidad por explorar' },
];

// Old English defaults → Spanish, applied only to values that were never edited.
export const LEGACY_TRANSLATIONS = {
  'A season of reconnection': 'Una etapa de reconexión',
  'A season of discovery': 'Una etapa de descubrimiento',
  'A season of building': 'Una etapa de construcción',
  'A season of rest': 'Una etapa de descanso',
  'A season of transition': 'Una etapa de transición',
  'A season of harvest': 'Una etapa de cosecha',
  'Inner peace and balance.': 'Paz interior y equilibrio.',
  'Inner peace and balance': 'Paz interior y equilibrio',
  'I believe, but I have become a little disconnected.': 'Creo, pero me he desconectado un poco.',
  'I have a direction, but I am still discovering it.': 'Tengo una dirección, pero todavía la estoy descubriendo.',
  'I want to build an extraordinary life, but I don’t want to sacrifice my peace to achieve it.': 'Quiero construir una vida extraordinaria, pero no quiero sacrificar mi paz para lograrlo.',
  Peace: 'Paz', Growth: 'Crecimiento', Faith: 'Fe', Love: 'Amor', Contribution: 'Contribución',
  Reconnect: 'Reconectar', Discover: 'Descubrir', Build: 'Construir', Align: 'Alinear',
  'Spirituality, health, peace, self-awareness.': 'Espiritualidad, salud, paz, autoconocimiento.',
  'Ikigai, passions, strengths, new experiences.': 'Ikigai, pasiones, fortalezas, nuevas experiencias.',
  'Relationships, financial security, meaningful projects.': 'Relaciones, seguridad financiera, proyectos con sentido.',
  'Evaluate my life, simplify, refine my purpose.': 'Evaluar mi vida, simplificar, afinar mi propósito.',
};
