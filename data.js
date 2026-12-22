export const PROFILE = {
  username: "chupuka",
  site: "https://chupuka.github.io",
  github: "https://github.com/chupuka",
  apiUrl: "https://api.github.com/users/chupuka/repos?per_page=100&sort=updated",
  cacheKey: "chupuka:repos:v4",
  cacheTtl: 10 * 60 * 1000
};

export const FILTERS = [
  { id: "all", label: "Все" },
  { id: "rust", label: "Rust / Desktop" },
  { id: "web", label: "Web / Backend" }
];

export const NOW = [
  {
    title: "CastHyast",
    tag: "Rust · Win32 · Whisper API",
    note: "Голосовой ввод для Windows 11: плашка 345×81 по Alt+V, распознавание и ИИ-редактура текста с автовставкой."
  },
  {
    title: "Koma",
    tag: "Rust · wgpu · WGSL",
    note: "Нативный GPU-ридер манги: MangaBuff, локальные папки и CBZ, непрерывная лента с префетчем."
  },
  {
    title: "Десктоп-инструменты",
    tag: "Rust · egui/glow · Win32",
    note: "Bydlo-Downloader, MicGovorik, ShaderLab и DayPulse: медиа, аудио и DSP, шейдеры и трекинг рабочего дня."
  },
  {
    title: "Учёба и практика",
    tag: "TypeScript · PostgreSQL · Docker",
    note: "Веб-сервисы и базы данных: php-ex, WEB_Ferma и Navigator — API, RBAC, отчёты и автоматические проверки."
  }
];

export const TIMELINE = [
  {
    period: "2023 — 2024",
    year: "2023",
    title: "Первые скрипты и веб",
    summary: "JavaScript · PHP · HTML/CSS",
    description: "Первые скрипты автоматизации, вёрстка и учебные веб-страницы. Понимание запросов, форм и хранения данных стало отправной точкой для перехода к полноценному бэкенду.",
    stack: ["JavaScript", "PHP", "HTML", "CSS"],
    results: ["Первые скрипты автоматизации", "Учебные веб-страницы и формы", "База по HTTP и клиент-серверу"]
  },
  {
    period: "2024 — 2025",
    year: "2024",
    title: "Архитектура БД и бэкенд",
    summary: "TypeScript · Node.js · PostgreSQL · Docker",
    description: "Проектирование реляционных схем, REST API, ролей и отчётов. Переход от учебных задач к прикладным сервисам с миграциями, контейнерами и автоматическими проверками.",
    stack: ["TypeScript", "Node.js", "React", "Next.js", "PostgreSQL", "PostGIS", "Docker", "ASP.NET Core"],
    results: ["php-ex: 100 задач, 600 тестов, Docker-раннер PHP", "WEB_Ferma: 61 таблица, RBAC на 45 прав, 94 API-метода", "Navigator: ASP.NET Core 9, PostGIS, React и Flutter"]
  },
  {
    period: "2025 — 2026",
    year: "2025",
    title: "Системный Rust, Win32 и медиа",
    summary: "Rust · egui/glow · wgpu · Win32 API",
    description: "Переход к нативному десктопу для Windows: собственный рендер, Win32 API, аудио и DSP, медиа-пайплайны. Без Electron и WebView — один exe, низкое потребление RAM и предсказуемая производительность.",
    stack: ["Rust", "egui/glow", "wgpu/WGSL", "Win32 API", "cpal", "RNNoise", "yt-dlp", "ffmpeg"],
    results: ["CastHyast: голосовой ввод с Whisper API и LLM-редактурой", "MicGovorik: 48 кГц, RNNoise, EQ, компрессор и синтезатор", "Bydlo-Downloader, ShaderLab, DayPulse и Koma"]
  }
];

export const PROJECTS = [
  {
    id: "casthyast",
    repo: "CastHyast",
    name: "CastHyast",
    year: "2026",
    summary: "Голосовой ввод для Windows 11: Whisper API и ИИ-редактура по Alt+V",
    description: "Голосовой ввод для Windows 11: компактная плашка 345×81 по Alt+V, распознавание Whisper API и ИИ-редактура текста с автовставкой в активное окно.",
    highlights: [
      "Плашка 345×81, 4 процедурные темы",
      "Whisper API + LLM-редактура, хоткей Alt+V",
      "Один exe на Rust, < 50 МБ RAM, без WebView"
    ],
    stack: ["Rust", "egui/glow", "OpenGL", "Win32", "Whisper API"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: "assets/projects/cast-hyast.webp",
    imageAlt: "Окно настроек CastHyast с вкладкой Whisper и плашкой «Готов к записи»",
    imageFit: "contain",
    url: "https://github.com/chupuka/CastHyast",
    stars: 0,
    updatedAt: "2026-12-16T13:43:48Z",
    language: "Rust",
    available: true,
    inDevelopment: false,
    featured: true
  },
  {
    id: "micgovorik",
    repo: "MicGovorik",
    name: "MicGovorik",
    year: "2026",
    summary: "Обработка микрофона в реальном времени: DSP, RNNoise и Voice-to-Synth",
    description: "Обработка микрофона в реальном времени для Discord и OBS: голосовой тракт, эффекты и Voice-to-Synth через виртуальный аудиокабель.",
    highlights: [
      "48 кГц, блок 480 сэмплов (10 мс), lock-free аудиопоток",
      "RNNoise, 5-полосный EQ, компрессор и 16 пэдов",
      "Auto-Tune, вокодер и 4 тембра синтезатора"
    ],
    stack: ["Rust", "egui/glow", "cpal", "RNNoise", "DSP"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: "assets/projects/micgovorik.webp",
    imageAlt: "Главный экран MicGovorik: спектр, саундпад и параметры обработки голоса",
    imageFit: "cover",
    url: "https://github.com/chupuka/MicGovorik",
    stars: 0,
    updatedAt: "2026-12-14T20:29:59Z",
    language: "Rust",
    available: true,
    inDevelopment: false,
    featured: true
  },
  {
    id: "bydlo-downloader",
    repo: "Bydlo-Downloader",
    name: "Bydlo-Downloader",
    year: "2026",
    summary: "Нативный загрузчик медиа: превью по ссылке, очередь, yt-dlp и ffmpeg",
    description: "Нативный менеджер загрузок медиа для Windows: превью по ссылке, очередь с прогрессом и скачивание через yt-dlp и ffmpeg.",
    highlights: [
      "Цвета интерфейса подстраиваются под обложку",
      "yt-dlp + ffmpeg, автоустановка в bin/ рядом с exe",
      "Прокси SOCKS5/HTTP и cookies Chrome, Edge"
    ],
    stack: ["Rust", "egui/glow", "yt-dlp", "ffmpeg", "tokio"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: null,
    imageAlt: "",
    imageFit: null,
    url: "https://github.com/chupuka/Bydlo-Downloader",
    stars: 0,
    updatedAt: "2026-12-21T13:38:06Z",
    language: "Rust",
    available: true,
    inDevelopment: false,
    featured: true
  },
  {
    id: "koma",
    repo: "Koma",
    name: "Koma",
    year: "2026",
    summary: "GPU-ридер манги: MangaBuff, локальные папки и CBZ на wgpu",
    description: "Нативный GPU-ридер манги для Windows: онлайн-источник MangaBuff, локальные папки и CBZ, непрерывная лента с префетчем.",
    highlights: [
      "wgpu + winit, шейдерная обработка страниц",
      "MangaBuff, локальные папки и CBZ-архивы",
      "Статус: в разработке, интерфейс ещё не готов"
    ],
    stack: ["Rust", "wgpu", "winit", "WGSL", "egui-wgpu"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: null,
    imageAlt: "",
    imageFit: null,
    url: null,
    stars: null,
    updatedAt: null,
    language: "Rust",
    available: false,
    inDevelopment: true,
    featured: false
  },
  {
    id: "shaderlab",
    repo: "ShaderLab",
    name: "ShaderLab",
    year: "2026",
    summary: "Песочница WGSL-шейдеров с hot-reload и инспектором параметров",
    description: "Песочница WGSL-шейдеров и пружинной физики: горячая перезагрузка, инспектор uniform-параметров и захват кадров.",
    highlights: [
      "wgpu + winit, DirectX 12 / Vulkan",
      "Hot-reload .wgsl через notify без падений",
      "11 стартовых пресетов и инспектор на egui-wgpu"
    ],
    stack: ["Rust", "wgpu", "WGSL", "winit", "notify"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: "assets/projects/shader-lab.webp",
    imageAlt: "Результат работы шейдера в ShaderLab: сине-фиолетовые волны на тёмном фоне",
    imageFit: "cover",
    url: null,
    stars: null,
    updatedAt: null,
    language: "Rust",
    available: false,
    inDevelopment: true,
    featured: true
  },
  {
    id: "daypulse",
    repo: "DayPulse",
    name: "DayPulse",
    year: "2026",
    summary: "Трекер рабочего дня с GPU-таймлайном, SQLite и учётом активных окон",
    description: "Трекер активности рабочего дня с GPU-таймлайном и кольцевой диаграммой: iced/wgpu, SQLite и учёт активного окна Windows.",
    highlights: [
      "iced + wgpu: таймлайн и donut-диаграмма",
      "SQLite-хранилище и иконка в трее",
      "Win32 API: активное окно и иконки приложений"
    ],
    stack: ["Rust", "iced", "wgpu", "SQLite", "Win32"],
    category: "rust",
    categoryLabel: "Rust / Desktop",
    accent: "violet",
    image: null,
    imageAlt: "",
    imageFit: null,
    url: null,
    stars: null,
    updatedAt: null,
    language: "Rust",
    available: false,
    inDevelopment: true,
    featured: false
  },
  {
    id: "php-ex",
    repo: "php-ex",
    name: "php-ex",
    year: "2026",
    summary: "Портал обучения PHP: 100 задач, 600 тестов и автопроверка в Docker",
    description: "Портал обучения PHP в экосистеме CodeEx: 100 задач, 600 тестов и 100 экранов теории с автопроверкой в Docker.",
    highlights: [
      "100 задач, 600 тестов, 300 эталонов, 8 модулей",
      "Next.js 15 + Prisma/PostgreSQL + Redis/BullMQ",
      "Docker-раннер PHP 8.6, вердикт за ~2 секунды"
    ],
    stack: ["Next.js", "TypeScript", "React", "PostgreSQL", "Redis", "Docker"],
    category: "web",
    categoryLabel: "Web / Backend",
    accent: "azure",
    image: "assets/projects/php-ex.webp",
    imageAlt: "Главная страница php-ex: список первых задач и прогресс",
    imageFit: "cover",
    url: "https://github.com/chupuka/php-ex",
    stars: 0,
    updatedAt: "2026-12-06T16:06:16Z",
    language: "TypeScript",
    available: true,
    inDevelopment: false,
    featured: true
  },
  {
    id: "kursovaya",
    repo: "Kursovaya",
    name: "Kursovaya",
    year: "2026",
    summary: "Navigator: карта, маршруты и POI — ASP.NET Core 9, React и Flutter",
    description: "Navigator — навигатор с картой, маршрутами, POI, избранным и историей поездок: API на .NET 9, веб на React и мобильный клиент на Flutter.",
    highlights: [
      "ASP.NET Core 9 + PostGIS",
      "React-веб и Flutter/Dart клиент",
      "Маршруты, POI, избранное и история поездок"
    ],
    stack: ["React", "Flutter", "Dart", "ASP.NET Core", "PostGIS"],
    category: "web",
    categoryLabel: "Web / Backend",
    accent: "azure",
    image: null,
    imageAlt: "",
    imageFit: null,
    url: "https://github.com/chupuka/Kursovaya",
    stars: 0,
    updatedAt: "2026-05-28T10:11:06Z",
    language: "Dart",
    available: true,
    inDevelopment: false,
    featured: false
  },
  {
    id: "zarechnoe",
    repo: "zarechnoe",
    name: "zarechnoe",
    year: "2026",
    summary: "WEB_Ferma: учёт хозяйства — 61 таблица, RBAC на 45 прав, 94 API-метода",
    description: "WEB_Ferma — учёт фермерского хозяйства «Заречное»: 61 таблица, RBAC на 45 прав, 94 API-метода, отчёты и адаптивный интерфейс.",
    highlights: [
      "PostgreSQL/PostGIS: 61 таблица",
      "RBAC: 45 прав, 94 API-метода",
      "Node.js + Docker, отчёты и адаптивный UI"
    ],
    stack: ["Node.js", "PostgreSQL", "PostGIS", "Docker", "JavaScript"],
    category: "web",
    categoryLabel: "Web / Backend",
    accent: "azure",
    image: null,
    imageAlt: "",
    imageFit: null,
    url: "https://github.com/chupuka/zarechnoe",
    stars: 0,
    updatedAt: "2026-11-24T11:05:57Z",
    language: "JavaScript",
    available: true,
    inDevelopment: false,
    featured: true
  }
];

export const ABOUT = {
  lead: "Системный и веб-разработчик. Делаю нативные приложения для Windows на Rust и прикладные веб-сервисы на TypeScript и PostgreSQL.",
  approach: [
    "Начинаю с задачи и ограничений: что должно работать быстро, сколько памяти допустимо и какие данные хранятся. Затем выбираю минимальный стек, который закрывает требования без лишних слоёв.",
    "В десктопе использую Rust, egui/glow или wgpu и Win32 API напрямую. В вебе — TypeScript, React/Next.js, Node.js и PostgreSQL с миграциями, RBAC и контейнеризованными проверками."
  ],
  stack: [
    { id: "desktop", label: "Desktop & Systems", accent: "violet", items: ["Rust", "egui/glow", "wgpu / WGSL", "Win32 API", "cpal / RNNoise", "yt-dlp / ffmpeg"] },
    { id: "backend", label: "Backend & Data", accent: "azure", items: ["TypeScript", "Node.js", "Next.js", "PostgreSQL / PostGIS", "Redis / BullMQ", "ASP.NET Core"] },
    { id: "frontend", label: "Frontend & Mobile", accent: "mixed", items: ["React", "Next.js", "Flutter / Dart", "Адаптивная вёрстка", "Playwright"] },
    { id: "delivery", label: "Инструменты", accent: "mixed", items: ["Git", "GitHub Actions", "Docker", "Prisma", "Cargo", "CMake"] }
  ],
  principles: [
    { title: "Без Electron и WebView", text: "Нативный рендер и системные API: один exe, предсказуемое поведение и никаких тяжёлых обёрток." },
    { title: "Минимальный вес и RAM", text: "Десктоп-приложения укладываются в < 50 МБ RAM; в сборку попадает только необходимое." },
    { title: "Данные — в PostgreSQL", text: "Реляционные схемы, миграции, RBAC и отчёты; для геоданных — PostGIS." },
    { title: "Проверяемость", text: "Docker-раннеры, тесты, E2E и CI: результат должен воспроизводиться на чистой машине." }
  ]
};