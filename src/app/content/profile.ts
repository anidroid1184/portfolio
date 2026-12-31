import type { Text } from './projects';

export const LINKS = {
  github: 'https://github.com/anidroid1184',
  linkedin: 'https://www.linkedin.com/in/juan-valencia-londo%C3%B1o',
  email: 'valencialondonojuansebastian@gmail.com',
} as const;

const both = (value: string): Text => ({ es: value, en: value });

export const UI = {
  home: { es: 'Inicio', en: 'Home' },
  aboutShort: { es: 'Sobre mí', en: 'About' },
  work: { es: 'Trabajo e investigación', en: 'Work and research' },
  study: { es: 'Formación', en: 'Education' },
  projectsText: {
    es: 'Toca una tarjeta para ver qué hace cada proyecto y cómo está hecho.',
    en: 'Tap a card to see what each project does and how it is made.',
  },
  does: { es: 'Qué hace', en: 'What it does' },
  how: { es: 'Cómo está hecho', en: 'How it is made' },
  status: { es: 'Estado', en: 'Status' },
  moreText: { es: 'Otros repositorios', en: 'Other repositories' },
  previous: { es: 'Anterior', en: 'Previous' },
  next: { es: 'Siguiente', en: 'Next' },
  open: { es: 'Ver', en: 'See' },
  skip: { es: 'Saltar al contenido', en: 'Skip to content' },
  projects: { es: 'Proyectos', en: 'Projects' },
  experience: { es: 'Experiencia', en: 'Experience' },
  contact: { es: 'Contacto', en: 'Contact' },
  monitor: { es: 'Monitor serial', en: 'Serial monitor' },
  role: {
    es: 'Ingeniería electrónica, firmware y el software que los conecta.',
    en: 'Electronics engineering, firmware and the software that connects them.',
  },
  intro: {
    es: 'La placa del fondo es mi portafolio: cada componente es un proyecto. Toca uno para abrirlo.',
    en: 'The board behind this text is my portfolio: each component is a project. Tap one to open it.',
  },
  introFlat: {
    es: 'Cada proyecto incluye su código y, si está en línea, su demo.',
    en: 'Each project links to its code and, when it is online, its demo.',
  },
  seeExperience: { es: 'Ver experiencia', en: 'See experience' },
  seeProjects: { es: 'Ver proyectos', en: 'See projects' },
  about: { es: 'Quién soy', en: 'About me' },
  aboutText: {
    es: 'Soy Juan Sebastián, estudiante de décimo semestre de Ingeniería Electrónica en la Universidad del Valle. Me enfoco en electrónica y sistemas embebidos: circuitos, sensores, control y firmware. También construyo los backends y las interfaces que llevan esos datos a las personas.',
    en: 'I’m Juan Sebastián, a tenth-semester Electronics Engineering student at Universidad del Valle. I focus on electronics and embedded systems: circuits, sensors, control and firmware. I also build the backends and interfaces that bring that data to people.',
  },
  photoAlt: {
    es: 'Foto de Juan Sebastián Valencia',
    en: 'Photo of Juan Sebastián Valencia',
  },
  code: { es: 'Código', en: 'Code' },
  demo: { es: 'Abrir demo', en: 'Open demo' },
  codeOf: { es: 'Código de', en: 'Code for' },
  demoOf: { es: 'Demo de', en: 'Demo of' },
  contactText: {
    es: '¿Tienes un circuito, un sensor o una idea por armar? Escríbeme.',
    en: 'Do you have a circuit, a sensor or an idea to build? Write to me.',
  },
  write: { es: 'Escribir un correo', en: 'Send an email' },
  copy: { es: 'Copiar dirección', en: 'Copy address' },
  copied: { es: 'Dirección copiada', en: 'Address copied' },
  copyFailed: { es: 'No se pudo copiar', en: 'Could not copy' },
  target: { es: 'Objetivo', en: 'Target' },
  cooler: { es: 'Bajar 5 grados', en: 'Lower by 5 degrees' },
  hotter: { es: 'Subir 5 grados', en: 'Raise by 5 degrees' },
  track: { es: 'Pista', en: 'Track' },
  playing: { es: 'Sonando', en: 'Playing' },
  paused: { es: 'En pausa', en: 'Paused' },
  silent: { es: 'En silencio', en: 'Silent' },
  bit: both('Bit'),
  openMonitor: { es: 'Abrir el monitor serial', en: 'Open the serial monitor' },
  roastPhoto: {
    es: 'Prototipo real: la pantalla TFT muestra la curva mientras se calienta una termocupla con la mano',
    en: 'The real prototype: the TFT shows the curve while a thermocouple is warmed by hand',
  },
  watchVideo: { es: 'Ver video', en: 'Watch video' },
  close: { es: 'Cerrar', en: 'Close' },
} satisfies Record<string, Text>;

export const ROBOT_STATES: Record<string, Text> = {
  forward: { es: 'Avanza', en: 'Forward' },
  stop: { es: 'Se detiene', en: 'Stop' },
  reverse: { es: 'Retrocede', en: 'Reverse' },
  turn: { es: 'Gira', en: 'Turn' },
  check: { es: 'Verifica', en: 'Check' },
};

export const SKILLS: { name: Text; items: string }[] = [
  { name: both('Firmware'), items: 'C, C++, Rust, MicroPython' },
  {
    name: { es: 'Placas', en: 'Boards' },
    items: 'ESP32, Arduino, Raspberry Pi',
  },
  { name: { es: 'Buses', en: 'Buses' }, items: 'UART, SPI, I²C, MQTT' },
  { name: both('Backend'), items: 'Python, FastAPI, Go, PostgreSQL' },
  { name: both('Web'), items: 'TypeScript, React, Angular, three.js' },
  { name: { es: 'Entorno', en: 'Tooling' }, items: 'Linux, Docker, Git' },
];

export interface Job {
  kind: 'work' | 'study';
  period: Text;
  role: Text;
  place: string;
  detail: Text;
}

export const JOBS: Job[] = [
  {
    kind: 'work',
    period: { es: '2024 a hoy', en: '2024 to today' },
    role: {
      es: 'Desarrollador freelance, embebidos y backend',
      en: 'Freelance developer, embedded and backend',
    },
    place: 'Workana, nivel Gold',
    detail: {
      es: 'Más de 12 proyectos entregados con calificación de 5,0 sobre 5,0: firmware, backends, automatización y tableros IoT.',
      en: 'More than 12 projects delivered with a 5.0 out of 5.0 rating: firmware, backends, automation and IoT dashboards.',
    },
  },
  {
    kind: 'work',
    period: { es: '2024 a 2026', en: '2024 to 2026' },
    role: {
      es: 'Monitor universitario e investigador visitante',
      en: 'Teaching assistant and visiting researcher',
    },
    place: 'Universidad del Valle · Verano Delfín, CUC Barranquilla',
    detail: {
      es: 'Apoyo docente en ingeniería electrónica y estancia de investigación en TIC con prototipos.',
      en: 'Teaching support in electronics engineering, and an ICT research stay building prototypes.',
    },
  },
  {
    kind: 'work',
    period: { es: '2023 a hoy', en: '2023 to today' },
    role: { es: 'Contribuidor open source', en: 'Open source contributor' },
    place: 'GitHub',
    detail: {
      es: 'Más de 34 pull requests integrados en Rust, TypeScript, Python y C++.',
      en: 'More than 34 merged pull requests in Rust, TypeScript, Python and C++.',
    },
  },
  {
    kind: 'study',
    period: { es: '2021 a 2026', en: '2021 to 2026' },
    role: { es: 'Ingeniería Electrónica', en: 'Electronics Engineering' },
    place: 'Universidad del Valle',
    detail: {
      es: 'Décimo semestre, con énfasis en sistemas digitales, telecomunicaciones y control.',
      en: 'Tenth semester, with a focus on digital systems, telecommunications and control.',
    },
  },
  {
    kind: 'study',
    period: both('2024'),
    role: { es: 'Técnico en Desarrollo de Software', en: 'Software Development Technician' },
    place: 'SENA · SENATEC (MinTIC)',
    detail: {
      es: 'Desarrollo backend, ingeniería de software y metodologías ágiles.',
      en: 'Backend development, software engineering and agile methods.',
    },
  },
];
