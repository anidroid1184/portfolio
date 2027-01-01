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
  /** Qué es, en una o dos frases. */
  summary: Text;
  /** Qué hace: una función por línea. */
  does: Text[];
  /** Cómo está hecho. */
  how: Text;
  stack: string[];
  code?: string;
  demo?: string;
  status?: Text;
  widget?: Widget;
  /** Indicación sobre el control de la placa. */
  hint?: Text;
}

export interface ProjectGroup {
  id: GroupId;
  /** Nombre del filtro. */
  tab: Text;
  projects: Project[];
}

export const GROUPS: ProjectGroup[] = [
  {
    id: 'new',
    tab: { es: 'Nuevos', en: 'New' },
    projects: [
      {
        id: 'electrolingo',
        ref: 'BB1',
        name: { es: 'Electrolingo', en: 'Electrolingo' },
        tagline: { es: 'Electrónica desde cero, en 3D', en: 'Electronics from zero, in 3D' },
        summary: {
          es: 'App para aprender electrónica desde cero armando circuitos en una protoboard 3D.',
          en: 'An app for learning electronics from zero by building circuits on a 3D breadboard.',
        },
        does: [
          {
            es: 'Seis clases, de la ley de Ohm a un oscilador con el 555 que hace parpadear un LED',
            en: 'Six classes, from Ohm’s law to a 555 oscillator that blinks an LED',
          },
          {
            es: 'Taller libre para armar y probar tus propios circuitos',
            en: 'A free workshop to build and test your own circuits',
          },
          {
            es: 'Se instala en el celular y funciona sin internet',
            en: 'Installs on a phone and works offline',
          },
        ],
        how: {
          es: 'Un simulador propio calcula tensiones y corrientes en el tiempo, y three.js dibuja las piezas. Es una PWA sin compilación.',
          en: 'A custom simulator computes voltages and currents over time, and three.js draws the parts. It is a PWA with no build step.',
        },
        stack: ['JavaScript', 'three.js', 'PWA'],
        code: GH + 'electrolingo',
        demo: PAGES + 'electrolingo/',
        status: {
          es: 'En línea, con las seis primeras clases',
          en: 'Online, with the first six classes',
        },
      },
      {
        id: 'plc',
        ref: 'K1',
        name: { es: 'OpenPLC Lab', en: 'OpenPLC Lab' },
        tagline: { es: 'Aprende PLC en el navegador', en: 'Learn PLC in the browser' },
        summary: {
          es: 'Ruta para aprender a programar PLC desde cero, con un robot guía y un simulador que corre en el navegador.',
          en: 'A path for learning PLC programming from zero, with a robot guide and a simulator that runs in the browser.',
        },
        does: [
          {
            es: '8 niveles con 30 lecciones, 17 prácticas y 8 repasos',
            en: '8 levels with 30 lessons, 17 exercises and 8 reviews',
          },
          {
            es: 'Tablero 3D para cablear fuente, PLC, sensores, motor y cilindro',
            en: 'A 3D panel for wiring the supply, PLC, sensors, motor and cylinder',
          },
          {
            es: 'Editor ladder con temporizadores, contadores y cinco máquinas en 3D',
            en: 'Ladder editor with timers, counters and five 3D machines',
          },
        ],
        how: {
          es: 'El motor repite el ciclo de scan de un PLC: lee entradas, resuelve el diagrama y escribe salidas. JavaScript puro, sin servidor.',
          en: 'The engine repeats a PLC scan cycle: read inputs, solve the diagram, write outputs. Plain JavaScript, no server.',
        },
        stack: ['JavaScript', 'Ladder', 'three.js', 'SVG'],
        code: GH + 'openplc-lab',
        demo: PAGES + 'openplc-lab/',
        status: {
          es: 'En línea; el contenido aún necesita la revisión de un experto en PLC',
          en: 'Online; the content still needs review by a PLC expert',
        },
      },
      {
        id: 'embedded',
        ref: 'D1–D8',
        name: { es: 'Embedded Labs', en: 'Embedded Labs' },
        tagline: { es: 'Del primer bit a un producto', en: 'From the first bit to a product' },
        summary: {
          es: 'Laboratorio visual y abierto para aprender programación de bajo nivel, del primer bit a un producto completo.',
          en: 'An open visual lab for learning low-level programming, from the first bit to a complete product.',
        },
        does: [
          {
            es: 'Ruta de 24 unidades y 124 lecciones cortas, en español e inglés',
            en: 'A path of 24 units and 124 short lessons, in Spanish and English',
          },
          {
            es: 'Simulador de ensamblador ARM y de C y Arduino, con depurador',
            en: 'ARM assembly simulator, plus C and Arduino with a debugger',
          },
          {
            es: 'Placas 3D que encienden sus pines con tu programa',
            en: '3D boards whose pins light up with your program',
          },
        ],
        how: {
          es: 'React y TypeScript en la interfaz, con simuladores propios que corren en el navegador. FastAPI y Postgres para perfil y progreso. La demo publicada funciona sin servidor.',
          en: 'React and TypeScript on the front, with custom simulators that run in the browser. FastAPI and Postgres for profile and progress. The published demo runs without a server.',
        },
        stack: ['React', 'TypeScript', 'three.js', 'FastAPI', 'Postgres'],
        code: GH + 'embedded_labs',
        demo: PAGES + 'embedded_labs/',
        status: {
          es: 'En línea; falta el registro de estudiantes y la revisión de un experto',
          en: 'Online; student sign-up and an expert review are pending',
        },
        widget: 'bits',
        hint: {
          es: 'Los ocho LED de la placa son este byte. Cámbialo:',
          en: 'The eight LEDs on the board are this byte. Change it:',
        },
      },
      {
        id: 'sobremesa',
        ref: 'J2',
        name: { es: 'Sobremesa', en: 'Sobremesa' },
        tagline: { es: 'Menús 3D y caja para cafés', en: '3D menus and checkout for cafés' },
        summary: {
          es: 'Menús interactivos en 3D para cafés, con un panel para administrar varias tiendas.',
          en: 'Interactive 3D menus for cafés, with a panel to manage several shops.',
        },
        does: [
          {
            es: 'Carta en cuadrícula con buscador; cada bebida y cada plato se arma en 3D al abrirlo',
            en: 'Searchable grid menu; each drink and dish assembles in 3D when opened',
          },
          {
            es: 'Más de 80 recetas listas y un código QR para las mesas',
            en: 'More than 80 ready-made recipes and a QR code for the tables',
          },
          {
            es: 'Caja por café: mesas, cobro con propina, recibo, ventas e inventario',
            en: 'Checkout per café: tables, payment with tip, receipt, sales and inventory',
          },
        ],
        how: {
          es: 'Todos los modelos 3D se generan con código en three.js. Los datos se guardan en el navegador, sin servidor.',
          en: 'Every 3D model is generated with code in three.js. Data is kept in the browser, with no server.',
        },
        stack: ['JavaScript', 'three.js', 'WebGL'],
        code: GH + 'sobremesa',
        demo: PAGES + 'sobremesa/',
        status: {
          es: 'En línea con tres cafés de ejemplo; el servidor es la siguiente etapa',
          en: 'Online with three sample cafés; the server is the next stage',
        },
      },
      {
        id: 'tx',
        ref: 'U6',
        name: { es: 'tx, editor de terminal', en: 'tx, terminal editor' },
        tagline: { es: 'Un editor de código en la terminal', en: 'A code editor in the terminal' },
        summary: {
          es: 'Editor de código que vive dentro de la terminal y abre al instante.',
          en: 'A code editor that lives inside the terminal and opens instantly.',
        },
        does: [
          {
            es: 'Explorador de archivos, colores por lenguaje, búsqueda y terminal integrada',
            en: 'File explorer, per-language colours, search and a built-in terminal',
          },
          {
            es: 'Instala temas, lenguajes y snippets desde Open VSX',
            en: 'Installs themes, languages and snippets from Open VSX',
          },
          {
            es: 'Muestra el uso semanal de las herramientas de IA',
            en: 'Shows the weekly usage of AI tools',
          },
        ],
        how: {
          es: 'Escrito dos veces, en Rust y en Blood, para comparar los dos lenguajes con un programa real. Solo envía a la terminal las celdas que cambian.',
          en: 'Written twice, in Rust and in Blood, to compare both languages with a real program. It only sends the terminal the cells that change.',
        },
        stack: ['Rust', 'Blood', 'Rhai', 'WebAssembly'],
        code: GH + 'terminal-editor',
        status: {
          es: 'Primera versión: faltan servidores de lenguaje y pantalla dividida',
          en: 'First version: language servers and split view are pending',
        },
      },
    ],
  },
  {
    id: 'hardware',
    tab: { es: 'Electrónica', en: 'Electronics' },
    projects: [
      {
        id: 'roaster',
        ref: 'U2',
        name: { es: 'Monitor de tostación de café', en: 'Coffee roasting monitor' },
        tagline: { es: 'Curva de tueste en tiempo real', en: 'Real-time roast curve' },
        summary: {
          es: 'Mide el tambor y la tolva de una tostadora en la trilladora de Cartago. Reemplaza módulos comerciales costosos.',
          en: 'Measures the drum and hopper of a coffee roaster at a mill in Cartago. It replaces costly commercial modules.',
        },
        does: [
          {
            es: 'Dibuja la curva de tueste en tiempo real en su propia pantalla',
            en: 'Plots the roast curve in real time on its own screen',
          },
          {
            es: 'Calcula la tasa de subida (RoR) y envía los datos por serial a Artisan',
            en: 'Computes rate of rise (RoR) and streams data over serial to Artisan',
          },
        ],
        how: {
          es: 'Dos termocuplas con MAX6675 y una pantalla TFT ST7735, conectadas por SPI a un Arduino Uno.',
          en: 'Two thermocouples with MAX6675 and an ST7735 TFT, connected over SPI to an Arduino Uno.',
        },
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
          es: 'Controlador de temperatura para hornos, soldadoras o reflow.',
          en: 'Temperature controller for ovens, soldering or reflow.',
        },
        does: [
          {
            es: 'Lee un termopar y mantiene la temperatura con un lazo PID',
            en: 'Reads a thermocouple and holds the temperature with a PID loop',
          },
        ],
        how: {
          es: 'Un ESP32 con MicroPython dosifica la red eléctrica con un triac sincronizado al cruce por cero.',
          en: 'An ESP32 running MicroPython meters mains power with a triac synchronised to the zero crossing.',
        },
        stack: ['ESP32', 'MicroPython', 'uasyncio', 'MOC3041', 'BTA16'],
        code: GH + 'control-temperatura-PID',
        widget: 'pid',
        hint: {
          es: 'Prueba el lazo: cambia la temperatura y mira la placa.',
          en: 'Try the loop: change the temperature and watch the board.',
        },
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
          es: 'Carro que se maneja desde el celular o anda solo.',
          en: 'A car you drive from a phone, or that drives itself.',
        },
        does: [
          { es: 'Control manual por Bluetooth', en: 'Manual control over Bluetooth' },
          {
            es: 'Navegación autónoma que detecta y esquiva obstáculos',
            en: 'Autonomous driving that detects and avoids obstacles',
          },
        ],
        how: {
          es: 'Una máquina de estados en un Arduino Mega decide con el sensor de ultrasonido HC-SR04 y mueve los motores con un L298N.',
          en: 'A state machine on an Arduino Mega decides from the HC-SR04 ultrasound sensor and drives the motors through an L298N.',
        },
        stack: ['Arduino Mega', 'C++', 'HC-SR04', 'HC-05', 'L298N'],
        code: GH + 'Robot-arduino',
        widget: 'robot',
        hint: {
          es: 'El carro de la placa sigue la misma máquina de estados:',
          en: 'The car on the board runs the same state machine:',
        },
      },
      {
        id: 'uart',
        ref: 'U4',
        name: { es: 'Consola UART en Rust', en: 'UART console in Rust' },
        tagline: { es: 'Firmware sin sistema operativo', en: 'Firmware with no operating system' },
        summary: {
          es: 'Firmware bare-metal para ESP32, sin sistema operativo ni librería estándar.',
          en: 'Bare-metal ESP32 firmware, with no operating system and no standard library.',
        },
        does: [
          {
            es: 'Recibe cada byte por interrupción y responde por el puerto serial',
            en: 'Takes each byte through an interrupt and answers over serial',
          },
        ],
        how: {
          es: 'Rust no_std con esp-hal, UART0 a 115200 baudios. Se puede simular en Wokwi.',
          en: 'no_std Rust with esp-hal, UART0 at 115200 baud. It can be simulated in Wokwi.',
        },
        stack: ['Rust', 'no_std', 'esp-hal', 'ESP32', 'Wokwi'],
        code: GH + 'uart-command-rust',
        status: {
          es: 'En desarrollo: falta el intérprete de comandos',
          en: 'In progress: the command parser is pending',
        },
        widget: 'serial',
      },
      {
        id: 'audio',
        ref: 'LS1',
        name: { es: 'Módulo interactivo de audio', en: 'Interactive audio module' },
        tagline: { es: 'Cinco botones, cinco pistas', en: 'Five buttons, five tracks' },
        summary: {
          es: 'Reproductor físico de audio con cinco botones.',
          en: 'A physical audio player with five buttons.',
        },
        does: [
          {
            es: 'Un toque reproduce la pista; dos toques la pausan o la reanudan',
            en: 'One tap plays the track; two taps pause or resume it',
          },
        ],
        how: {
          es: 'Un Arduino controla el DFPlayer Mini. El firmware filtra los rebotes y distingue los toques con millis(), sin bloquear el programa.',
          en: 'An Arduino drives the DFPlayer Mini. The firmware debounces and tells taps apart with millis(), without blocking the program.',
        },
        stack: ['Arduino', 'C++', 'DFPlayer Mini', 'millis()'],
        code: GH + 'modulo-interactivo-audio-dplayer',
        widget: 'audio',
        hint: { es: 'Pruébalo con sonido:', en: 'Try it with sound on:' },
      },
      {
        id: 'atmos',
        ref: 'U5',
        name: { es: 'Atmosnode', en: 'Atmosnode' },
        tagline: { es: 'Sensores que publican a la nube', en: 'Sensors that publish to the cloud' },
        summary: {
          es: 'Red de motas con sensores ambientales y urbanos para la Universidad del Valle, sede Cartago.',
          en: 'A network of environmental and urban sensor nodes for Universidad del Valle, Cartago campus.',
        },
        does: [
          {
            es: 'Cada nodo mide y publica por MQTT a la nube',
            en: 'Each node measures and publishes to the cloud over MQTT',
          },
          {
            es: 'Los datos se guardan y se ven en tableros',
            en: 'Data is stored and shown on dashboards',
          },
        ],
        how: {
          es: 'Nodos en Rust sobre Raspberry Pi; Mosquitto, FastAPI, InfluxDB y Grafana en la nube.',
          en: 'Rust nodes on Raspberry Pi; Mosquitto, FastAPI, InfluxDB and Grafana in the cloud.',
        },
        stack: ['Rust', 'Raspberry Pi 4', 'MQTT', 'FastAPI', 'InfluxDB'],
        code: GH + 'TG',
        status: {
          es: 'En desarrollo: arquitectura y estructura inicial',
          en: 'In progress: architecture and initial structure',
        },
      },
    ],
  }, // Esta categoría muestra también la lista BOM.
  {
    id: 'more',
    tab: { es: 'Más', en: 'More' },
    projects: [
      {
        id: 'solar',
        ref: 'PV1',
        name: { es: 'Mi Techo Rentable', en: 'Mi Techo Rentable' },
        tagline: { es: 'Operación de techos solares', en: 'Running solar rooftops' },
        summary: {
          es: 'Una sola consola para operar más de 200 proyectos solares. MVP del equipo RootWave en la Tinku Hackathon 2026.',
          en: 'A single console to run more than 200 solar projects. MVP by team RootWave at Tinku Hackathon 2026.',
        },
        does: [
          {
            es: 'Reúne inversores de varias marcas',
            en: 'Brings together inverters from several brands',
          },
          {
            es: 'Vistas para cliente, operaciones, empresa y técnico de campo',
            en: 'Views for customers, operations, companies and field technicians',
          },
        ],
        how: {
          es: 'Backend en FastAPI con Supabase e interfaz en React y TypeScript.',
          en: 'FastAPI backend with Supabase, and a React and TypeScript interface.',
        },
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
