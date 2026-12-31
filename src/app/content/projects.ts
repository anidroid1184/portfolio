import type { GroupId, ProjectId } from '../board/stops';

export type Lang = 'es' | 'en';
export type Text = Record<Lang, string>;

const GH = 'https://github.com/anidroid1184/';
const PAGES = 'https://anidroid1184.github.io/';

export type Widget = 'pid' | 'audio' | 'bits' | 'robot' | 'serial' | 'photo';

export interface Project {
  /** Componente de la placa y dirección del detalle. */
  id: ProjectId;
  /** Referencia impresa en la placa. */
  ref: string;
  name: Text;
  /** Frase corta para la tarjeta. */
  tagline: Text;
  summary: Text;
  facts: Text[];
  stack: string[];
  code?: string;
  demo?: string;
  status?: Text;
  widget?: Widget;
}

export interface ProjectGroup {
  id: Exclude<GroupId, 'more'>;
  /** Nombre corto para el filtro. */
  tab: Text;
  title: Text;
  projects: Project[];
}

export const GROUPS: ProjectGroup[] = [
  {
    id: 'hardware',
    tab: { es: 'Electrónica', en: 'Electronics' },
    title: { es: 'Electrónica y firmware', en: 'Electronics and firmware' },
    projects: [
      {
        id: 'roaster',
        ref: 'U2',
        name: { es: 'Monitor de tostación de café', en: 'Coffee roasting monitor' },
        tagline: { es: 'Curva de tueste en tiempo real', en: 'Real-time roast curve' },
        summary: {
          es: 'Mide el tambor y la tolva de una tostadora en la trilladora de Cartago y dibuja la curva en tiempo real. Reemplaza módulos comerciales costosos.',
          en: 'Measures the drum and hopper of a coffee roaster at a mill in Cartago and plots the curve in real time. It replaces costly commercial modules.',
        },
        facts: [
          {
            es: 'Dos termocuplas con MAX6675 y pantalla TFT ST7735 por SPI',
            en: 'Two thermocouples with MAX6675 and an ST7735 TFT over SPI',
          },
          {
            es: 'Calcula la tasa de subida (RoR) y envía los datos por serial a Artisan',
            en: 'Computes rate of rise (RoR) and streams data over serial to Artisan',
          },
        ],
        stack: ['Arduino Uno', 'C++', 'MAX6675', 'ST7735', 'SPI'],
        code: GH + 'diy-coffee-roasting-system',
        widget: 'photo',
      },
      {
        id: 'pid',
        ref: 'U3',
        name: { es: 'Control de temperatura PID', en: 'PID temperature control' },
        tagline: { es: 'Un horno que llega y se queda', en: 'An oven that gets there and holds' },
        summary: {
          es: 'Controlador para hornos, soldadoras o reflow: lee un termopar y dosifica la red eléctrica con un triac sincronizado al cruce por cero.',
          en: 'Controller for ovens, soldering or reflow: it reads a thermocouple and meters mains power with a triac synchronised to the zero crossing.',
        },
        facts: [
          {
            es: 'Prueba el lazo: cambia la temperatura y mira la placa',
            en: 'Try the loop: change the temperature and watch the board',
          },
        ],
        stack: ['ESP32', 'MicroPython', 'uasyncio', 'MOC3041', 'BTA16'],
        code: GH + 'control-temperatura-PID',
        widget: 'pid',
      },
      {
        id: 'robot',
        ref: 'M1',
        name: { es: 'Vehículo autónomo', en: 'Autonomous vehicle' },
        tagline: {
          es: 'Ve con ultrasonido y esquiva',
          en: 'Sees with ultrasound and steers clear',
        },
        summary: {
          es: 'Carro con dos modos: control manual por Bluetooth y navegación autónoma que detecta y esquiva obstáculos con ultrasonido.',
          en: 'A car with two modes: manual control over Bluetooth, and autonomous driving that detects and avoids obstacles with ultrasound.',
        },
        facts: [
          {
            es: 'El de la placa sigue la misma máquina de estados',
            en: 'The one on the board runs the same state machine',
          },
        ],
        stack: ['Arduino Mega', 'C++', 'HC-SR04', 'HC-05', 'L298N'],
        code: GH + 'Robot-arduino',
        widget: 'robot',
      },
      {
        id: 'uart',
        ref: 'U4',
        name: { es: 'Consola UART en Rust', en: 'UART console in Rust' },
        tagline: { es: 'Firmware sin sistema operativo', en: 'Firmware with no operating system' },
        summary: {
          es: 'Firmware bare-metal para ESP32, escrito en Rust sin sistema operativo ni librería estándar. Recibe cada byte por interrupción y responde por el puerto serial.',
          en: 'Bare-metal ESP32 firmware in Rust, with no operating system and no standard library. It takes each byte through an interrupt and answers over serial.',
        },
        facts: [
          {
            es: 'UART0 a 115200 baudios, simulable en Wokwi',
            en: 'UART0 at 115200 baud, can be simulated in Wokwi',
          },
        ],
        stack: ['Rust', 'no_std', 'esp-hal', 'ESP32', 'Wokwi'],
        status: {
          es: 'En desarrollo: falta el intérprete de comandos',
          en: 'In progress: the command parser is pending',
        },
        code: GH + 'uart-command-rust',
        widget: 'serial',
      },
      {
        id: 'audio',
        ref: 'LS1',
        name: { es: 'Módulo interactivo de audio', en: 'Interactive audio module' },
        tagline: { es: 'Cinco botones, cinco pistas', en: 'Five buttons, five tracks' },
        summary: {
          es: 'Reproductor físico de cinco botones con DFPlayer Mini. El firmware filtra los rebotes y distingue uno o dos toques sin bloquear el programa.',
          en: 'A five-button physical player built on the DFPlayer Mini. The firmware debounces and tells one tap from two without blocking the program.',
        },
        facts: [
          {
            es: 'Un toque reproduce, dos toques pausan o reanudan. Pruébalo con sonido:',
            en: 'One tap plays, two taps pause or resume. Try it with sound on:',
          },
        ],
        stack: ['Arduino', 'C++', 'DFPlayer Mini', 'millis()'],
        code: GH + 'modulo-interactivo-audio-dplayer',
        widget: 'audio',
      },
      {
        id: 'atmos',
        ref: 'U5',
        name: { es: 'Atmosnode', en: 'Atmosnode' },
        tagline: { es: 'Sensores que publican a la nube', en: 'Sensors that publish to the cloud' },
        summary: {
          es: 'Red de motas con sensores ambientales y urbanos para la Universidad del Valle, sede Cartago. Cada nodo mide en Rust y publica por MQTT a la nube.',
          en: 'A network of environmental and urban sensor nodes for Universidad del Valle, Cartago campus. Each node measures in Rust and publishes to the cloud over MQTT.',
        },
        facts: [
          {
            es: 'Raspberry Pi, Mosquitto, FastAPI, InfluxDB y Grafana',
            en: 'Raspberry Pi, Mosquitto, FastAPI, InfluxDB and Grafana',
          },
        ],
        stack: ['Rust', 'Raspberry Pi 4', 'MQTT', 'FastAPI', 'InfluxDB'],
        status: {
          es: 'En desarrollo: arquitectura y estructura inicial',
          en: 'In progress: architecture and initial structure',
        },
        code: GH + 'TG',
      },
    ],
  },
  {
    id: 'learning',
    tab: { es: 'Aprender', en: 'Learning' },
    title: { es: 'Para aprender electrónica', en: 'For learning electronics' },
    projects: [
      {
        id: 'electrolingo',
        ref: 'BB1',
        name: { es: 'Electrolingo', en: 'Electrolingo' },
        tagline: { es: 'Electrónica desde cero, en 3D', en: 'Electronics from zero, in 3D' },
        summary: {
          es: 'Curso de electrónica desde cero en 3D: armas circuitos en una protoboard y ves la corriente. Va de la ley de Ohm a un oscilador con el 555.',
          en: 'An electronics course from zero, in 3D: you build circuits on a breadboard and see the current. It goes from Ohm’s law to a 555 oscillator.',
        },
        facts: [
          {
            es: 'Seis clases, simulación en el tiempo, se instala en el celular y funciona sin internet',
            en: 'Six classes, time-domain simulation, installs on a phone and works offline',
          },
        ],
        stack: ['JavaScript', 'three.js', 'PWA'],
        code: GH + 'electrolingo',
        demo: PAGES + 'electrolingo/',
      },
      {
        id: 'plc',
        ref: 'K1',
        name: { es: 'OpenPLC Lab', en: 'OpenPLC Lab' },
        tagline: { es: 'Aprende PLC en el navegador', en: 'Learn PLC in the browser' },
        summary: {
          es: 'Ruta para aprender a programar PLC desde cero, con un simulador de diagramas ladder que corre en el navegador.',
          en: 'A path for learning PLC programming from zero, with a ladder diagram simulator that runs in the browser.',
        },
        facts: [
          {
            es: '8 niveles, 30 lecciones y 7 prácticas en el simulador',
            en: '8 levels, 30 lessons and 7 simulator exercises',
          },
        ],
        stack: ['JavaScript', 'Ladder', 'SVG'],
        code: GH + 'openplc-lab',
        demo: PAGES + 'openplc-lab/',
      },
      {
        id: 'embedded',
        ref: 'D1–D8',
        name: { es: 'Embedded Labs', en: 'Embedded Labs' },
        tagline: { es: 'Mira moverse cada bit', en: 'Watch every bit move' },
        summary: {
          es: 'Laboratorio visual y abierto para entender la programación de bajo nivel: bits, máscaras y desplazamientos animados paso a paso.',
          en: 'An open visual lab for understanding low-level programming: bits, masks and shifts, animated step by step.',
        },
        facts: [
          {
            es: 'Los ocho LED de la placa son este byte. Cámbialo:',
            en: 'The eight LEDs on the board are this byte. Change it:',
          },
        ],
        stack: ['React', 'TypeScript', 'FastAPI', 'Postgres', 'Docker'],
        code: GH + 'embedded_labs',
        demo: PAGES + 'embedded_labs/',
        widget: 'bits',
      },
    ],
  },
  {
    id: 'products',
    tab: { es: 'Productos', en: 'Products' },
    title: { es: 'Productos', en: 'Products' },
    projects: [
      {
        id: 'sobremesa',
        ref: 'J2',
        name: { es: 'Sobremesa', en: 'Sobremesa' },
        tagline: { es: 'Menús 3D para cafés', en: '3D menus for cafés' },
        summary: {
          es: 'Menús interactivos en 3D para cafés. Cada bebida se sirve capa por capa y cada plato se arma solo; un panel administra varias tiendas.',
          en: 'Interactive 3D menus for cafés. Each drink pours layer by layer and each dish assembles itself; one panel manages several shops.',
        },
        facts: [
          {
            es: 'Más de 80 recetas listas y enlace con código QR para las mesas',
            en: 'More than 80 ready-made recipes and a QR code link for the tables',
          },
        ],
        stack: ['JavaScript', 'three.js', 'WebGL'],
        code: GH + 'sobremesa',
        demo: PAGES + 'sobremesa/',
      },
      {
        id: 'solar',
        ref: 'PV1',
        name: { es: 'Mi Techo Rentable', en: 'Mi Techo Rentable' },
        tagline: { es: 'Operación de techos solares', en: 'Running solar rooftops' },
        summary: {
          es: 'Una sola consola para operar más de 200 proyectos solares con inversores de varias marcas. MVP del equipo RootWave en la Tinku Hackathon 2026.',
          en: 'A single console to run more than 200 solar projects with inverters from several brands. MVP by team RootWave at Tinku Hackathon 2026.',
        },
        facts: [
          {
            es: 'Vistas para cliente, operaciones, empresa y técnico de campo',
            en: 'Views for customers, operations, companies and field technicians',
          },
        ],
        stack: ['FastAPI', 'Supabase', 'React', 'TypeScript', 'Docker'],
        code: GH + 'Hackaton',
        demo: PAGES + 'Hackaton/',
      },
    ],
  },
];

export const PROJECTS: Project[] = GROUPS.flatMap((group) => group.projects);

export interface BomItem {
  name: Text;
  summary: Text;
  stack: string;
  code: string;
  demo?: string;
}

const pages = (repo: string) => ({ code: GH + repo, demo: PAGES + repo + '/' });

export const BOM: BomItem[] = [
  {
    name: { es: 'Voluntario', en: 'Voluntario' },
    summary: {
      es: 'Puntos de acopio y jornadas de voluntariado en Colombia',
      en: 'Donation points and volunteer days in Colombia',
    },
    stack: 'FastAPI, Postgres, React',
    ...pages('voluntario'),
  },
  {
    name: { es: 'Forge API', en: 'Forge API' },
    summary: {
      es: 'API REST con JWT, permisos por dueño y límite de peticiones',
      en: 'REST API with JWT, per-owner permissions and rate limiting',
    },
    stack: 'Python, FastAPI, Pydantic',
    ...pages('forge-api'),
  },
  {
    name: { es: 'Dispatch Q', en: 'Dispatch Q' },
    summary: {
      es: 'Cola de tareas con reintentos y cola de fallos',
      en: 'Task queue with retries and a dead-letter queue',
    },
    stack: 'Python, ARQ, Redis',
    ...pages('dispatch-q'),
  },
  {
    name: { es: 'Pipe Quality', en: 'Pipe Quality' },
    summary: {
      es: 'Pipeline de datos que frena los registros malos antes de cargarlos',
      en: 'Data pipeline that stops bad records before loading them',
    },
    stack: 'Python, ETL, SQLite',
    ...pages('pipe-quality'),
  },
  {
    name: { es: 'Hook Relay', en: 'Hook Relay' },
    summary: {
      es: 'Reenvío confiable de webhooks con firma HMAC',
      en: 'Reliable webhook relay with HMAC signatures',
    },
    stack: 'Python, FastAPI, HMAC',
    ...pages('hook-relay'),
  },
  {
    name: { es: 'Pulse Obs', en: 'Pulse Obs' },
    summary: {
      es: 'Servicio de referencia para salud, métricas y registros',
      en: 'Reference service for health checks, metrics and logs',
    },
    stack: 'Python, Prometheus, structlog',
    ...pages('pulse-obs'),
  },
  {
    name: { es: 'OpsHub', en: 'OpsHub' },
    summary: {
      es: 'Consola operativa por roles para dropshipping (demo estática)',
      en: 'Role-based operations console for dropshipping (static demo)',
    },
    stack: 'HTML, CSS, JavaScript',
    ...pages('opshub-demo'),
  },
  {
    name: { es: 'Vía Transfer', en: 'Vía Transfer' },
    summary: {
      es: 'Estimador de costos de traspaso de vehículos (demo estática)',
      en: 'Vehicle ownership transfer cost estimator (static demo)',
    },
    stack: 'HTML, CSS, JavaScript',
    ...pages('via-transfer-demo'),
  },
  {
    name: { es: 'AdLens', en: 'AdLens' },
    summary: {
      es: 'Análisis de creativos publicitarios (demo con datos de ejemplo)',
      en: 'Ad creative analysis (demo with sample data)',
    },
    stack: 'HTML, CSS, JavaScript',
    ...pages('adlens-demo'),
  },
  {
    name: { es: 'Proyectos Arduino', en: 'Arduino projects' },
    summary: {
      es: 'Prácticas de Arduino, del primer LED a un brazo robótico',
      en: 'Arduino exercises, from the first LED to a robotic arm',
    },
    stack: 'Arduino, C++',
    code: GH + 'proyectos-arduino',
  },
];
