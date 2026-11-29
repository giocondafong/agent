export const DIMENSIONS = [
  { id: 'health', name: 'Physical & Mental Health', short: 'Health' },
  { id: 'growth', name: 'Personal Growth', short: 'Growth' },
  { id: 'family', name: 'Family', short: 'Family' },
  { id: 'romance', name: 'Romantic Relationship', short: 'Love' },
  { id: 'friends', name: 'Friends & Community', short: 'Friends' },
  { id: 'finances', name: 'Finances', short: 'Finances' },
  { id: 'career', name: 'Career & Learning', short: 'Career' },
  { id: 'joy', name: 'Recreation & Joy', short: 'Joy' },
  { id: 'spirit', name: 'Spirituality', short: 'Spirit' },
  { id: 'purpose', name: 'Purpose & Meaning', short: 'Purpose' },
];

export const MOODS = [
  { id: 'peaceful', label: 'Peaceful', tone: 'sage' },
  { id: 'happy', label: 'Happy', tone: 'sage' },
  { id: 'energized', label: 'Energized', tone: 'sage' },
  { id: 'overwhelmed', label: 'Overwhelmed', tone: 'clay' },
  { id: 'disconnected', label: 'Disconnected', tone: 'clay' },
  { id: 'sad', label: 'Sad', tone: 'stone' },
  { id: 'uncertain', label: 'Uncertain', tone: 'stone' },
];

export const HABITS = [
  { id: 'active', title: 'Stay active; don’t retire from life', practice: 'Do one thing today that keeps you engaged with the world — a walk, a task you care about, a conversation.' },
  { id: 'slow', title: 'Take it slow', practice: 'Choose one moment to move more slowly than usual. Unhurried is not unproductive.' },
  { id: 'eighty', title: 'Don’t fill your stomach completely', practice: 'Hara hachi bu — pause during one meal and notice when you are comfortably satisfied.' },
  { id: 'friends', title: 'Surround yourself with good friends', practice: 'Reach out to someone who makes you feel at home, even with a short message.' },
  { id: 'shape', title: 'Get in shape for your next birthday', practice: 'Gentle movement that your future self will thank you for. Any amount counts.' },
  { id: 'smile', title: 'Smile', practice: 'Notice one thing that genuinely makes you smile today, and let it.' },
  { id: 'nature', title: 'Reconnect with nature', practice: 'Spend a few minutes with sky, trees, water or plants — and actually look.' },
  { id: 'thanks', title: 'Give thanks', practice: 'Name what you are grateful for: a person, a moment, your breath.' },
  { id: 'moment', title: 'Live in the moment', practice: 'Do one ordinary thing with full attention, without your phone.' },
  { id: 'ikigai', title: 'Follow your Ikigai', practice: 'Spend some time — even ten minutes — on something that feels like yours.' },
];

export const REFLECTIONS = [
  'You do not have to earn rest. Rest is part of the work of living well.',
  'Small, steady attention to what matters is how a meaningful life is built.',
  'Peace is not the absence of ambition. It is ambition that no longer costs you yourself.',
  'Notice what made today feel alive. That is information, not luck.',
  'A low score is not a verdict. It is simply where the light is asking to go next.',
  'The people who make you feel safe are part of your wealth.',
  'Slow is a direction too.',
  'Ask less “What should I achieve?” and more “What do I want my days to feel like?”',
  'Gratitude turns what you have into enough.',
  'You are allowed to grow without becoming someone you don’t recognize.',
  'What you repeat gently becomes who you are.',
  'Being present is the most underrated form of success.',
  'Let your purpose be a compass, not a cage.',
  'Some seasons are for planting, some for resting. Both belong to the year.',
  'You can hold big dreams in an open, unhurried hand.',
  'Joy is not a reward for finishing. It is fuel for continuing.',
  'Return to your breath. It has been waiting for you all day.',
  'Your worth was never measured in titles.',
  'Choose depth over speed in at least one thing today.',
  'Balance is not a place you arrive. It is a practice you return to.',
  'The moments you lose track of time are pointing at something.',
  'Care for your body as the home your purpose lives in.',
  'What would today look like if you trusted yourself a little more?',
  'A good life is mostly made of ordinary days lived with attention.',
  'Let go of one thing you were never meant to carry.',
  'Connection is a habit, not an accident.',
  'Curiosity is a quiet form of courage.',
  'Enough is a beautiful word.',
  'You can begin again at any hour of the day.',
  'The question is not whether your life looks good. It is whether it feels like yours.',
];

export const SEASONS = [
  'A season of reconnection',
  'A season of discovery',
  'A season of building',
  'A season of rest',
  'A season of transition',
  'A season of harvest',
];

export const IKIGAI_CATS = [
  { id: 'love', label: 'What I love', short: 'Love', color: '#C58C78',
    prompts: ['Activities that make me happy', 'What makes me lose track of time', 'What makes me feel alive', 'My passions'] },
  { id: 'good', label: 'What I am good at', short: 'Good at', color: '#9BAE9D',
    prompts: ['Natural strengths', 'Skills', 'Talents', 'Experiences', 'What others recognize in me'] },
  { id: 'need', label: 'What the world needs', short: 'World needs', color: '#344C40',
    prompts: ['Problems I care about', 'Causes I believe in', 'Contributions I want to make', 'Impact I want to have'] },
  { id: 'paid', label: 'What I can be paid for', short: 'Paid for', color: '#8A8984',
    prompts: ['Professional skills', 'Business opportunities', 'Career paths', 'Expertise', 'Value I can offer'] },
];

export const VISION_FIELDS = [
  { id: 'vision', label: 'My personal vision' },
  { id: 'become', label: 'Who I want to become' },
  { id: 'feel', label: 'How I want to feel every day' },
  { id: 'lifestyle', label: 'My ideal lifestyle' },
  { id: 'success', label: 'My definition of success' },
  { id: 'contribute', label: 'What I want to contribute to the world' },
  { id: 'legacy', label: 'The legacy I want to leave' },
  { id: 'refuse', label: 'What I refuse to sacrifice to achieve success' },
];

export const DEFAULT_MANIFESTO = `I want to build a life where I can grow without losing my peace.
I want to use my talents to contribute to the world, create meaningful projects, and leave a positive impact.
I want to care for my body, strengthen my spirit, cultivate deep relationships, and enjoy the little things.
I don't want to measure my worth by my achievements, job title, money, or recognition.
I want ambition, but also serenity. I want to discover, learn, love, create, and be present.
My purpose is not only to go far, but to enjoy the journey and make my existence meaningful.`;

export const FLOW_QUESTIONS = [
  { id: 'time', q: 'What activities make me lose track of time?' },
  { id: 'alive', q: 'When do I feel most alive?' },
  { id: 'energy', q: 'What activities leave me energized instead of drained?' },
  { id: 'unrewarded', q: 'What would I do even if nobody rewarded me?' },
  { id: 'miss', q: 'What have I not done in a long time that I miss?' },
];

export const FLOW_CATS = ['Creativity', 'Sports & Movement', 'Nature', 'Social', 'Learning', 'Spirituality', 'Adventure'];

export const SPIRIT_PROMPTS = [
  { id: 'surrender', q: 'What do I need to surrender?' },
  { id: 'control', q: 'What am I trying to control?' },
  { id: 'peace', q: 'What brings me back to peace?' },
];

export const CIRCLES = [
  { id: 'family', label: 'Family' },
  { id: 'friends', label: 'Friends' },
  { id: 'community', label: 'Community' },
  { id: 'romantic', label: 'Romantic' },
];

export const MOAI_PROMPTS = [
  { id: 'safe', q: 'Who makes me feel safe and supported?' },
  { id: 'reconnect', q: 'Who do I need to reconnect with?' },
  { id: 'reciprocal', q: 'Which relationships feel reciprocal?' },
  { id: 'intentional', q: 'Who do I want to spend more intentional time with?' },
];

export const REFLECTION_QUESTIONS = [
  { id: 'happy', q: 'What made me happy this month?' },
  { id: 'difficult', q: 'What was difficult?' },
  { id: 'learned', q: 'What did I learn about myself?' },
  { id: 'proud', q: 'What am I proud of?' },
  { id: 'disconnected', q: 'Where did I feel disconnected?' },
  { id: 'more', q: 'What do I want more of?' },
  { id: 'less', q: 'What do I want less of?' },
  { id: 'letgo', q: 'What should I let go of?' },
  { id: 'meaningful', q: 'What was my most meaningful moment?' },
];

export const GROWTH_LISTS = [
  { id: 'careerGoals', label: 'Current career goals', placeholder: 'A goal for this chapter of my career' },
  { id: 'skills', label: 'Skills I’m developing', placeholder: 'A skill I am cultivating' },
  { id: 'books', label: 'Books I’m reading', placeholder: 'Title — author' },
  { id: 'courses', label: 'Courses', placeholder: 'A course I am taking or want to take' },
  { id: 'projects', label: 'Projects', placeholder: 'A project that matters to me' },
  { id: 'opportunities', label: 'Professional opportunities', placeholder: 'An opportunity to explore' },
];
