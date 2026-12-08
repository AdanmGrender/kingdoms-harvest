// ========================================
// KINGDOMS HARVEST - Configuración del Juego
// Constantes y balanceo compartido entre cliente y servidor
//
// TEMA: grimdark gótico-industrial (rework 2026-07-03, docs/art-style.md).
// ⚠️ Los IDs internos conservan sus nombres medievales originales (wheat,
// throne_room, cavalry...) A PROPÓSITO: están persistidos en la DB de
// jugadores. Solo se re-tematizan name/icon/description/effect.
// ========================================

const SEASONS = {
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
  WINTER: 'winter',
};

// Duración de cada estación en milisegundos (1 semana real = 1 estación)
const SEASON_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

// ---- RECURSOS ----
const RESOURCES = {
  // Básicos
  WHEAT: { id: 'wheat', name: 'Trigo Votivo', icon: '🌾', category: 'basic' },
  WOOD: { id: 'wood', name: 'Madera', icon: '⚙️', category: 'basic' },
  STONE: { id: 'stone', name: 'Piedra', icon: '🪨', category: 'basic' },
  IRON: { id: 'iron', name: 'Hierro', icon: '⛏️', category: 'basic' },
  WATER: { id: 'water', name: 'Agua de Pozo', icon: '💧', category: 'basic' },
  GOLD: { id: 'gold', name: 'Coronas', icon: '🪙', category: 'currency' },

  // Procesados
  BREAD: { id: 'bread', name: 'Pan Negro', icon: '🥫', category: 'processed', recipe: { wheat: 3 } },
  PLANKS: { id: 'planks', name: 'Tablones', icon: '🔳', category: 'processed', recipe: { wood: 2 } },
  INGOTS: { id: 'ingots', name: 'Lingotes', icon: '🔩', category: 'processed', recipe: { iron: 2 } },
  FLOUR: { id: 'flour', name: 'Harina', icon: '🌫️', category: 'processed', recipe: { wheat: 2 } },
  CHEESE: { id: 'cheese', name: 'Queso Curado', icon: '🧫', category: 'processed', recipe: { milk: 2 } },

  // Raros (solo por misiones/conquista)
  CRYSTAL: { id: 'crystal', name: 'Ascua de Faro', icon: '💎', category: 'rare' },
  RELIC: { id: 'relic', name: 'Reliquia Sagrada', icon: '⚱️', category: 'rare' },
  BLUEPRINT: { id: 'blueprint', name: 'Tratado de Ingenios', icon: '📜', category: 'rare' },
};

// ---- CULTIVOS ----
const CROPS = {
  wheat: {
    id: 'wheat',
    name: 'Trigo Votivo',
    icon: '🌾',
    growthTime: 30 * 60 * 1000, // 30 min
    yield: { min: 3, max: 6 },
    season: [SEASONS.SPRING, SEASONS.SUMMER, SEASONS.AUTUMN],
    seedCost: 5,
    sellPrice: 8,
    xp: 10,
  },
  carrot: {
    id: 'carrot',
    name: 'Nabo Amargo',
    icon: '🥕',
    growthTime: 20 * 60 * 1000, // 20 min
    yield: { min: 2, max: 5 },
    season: [SEASONS.SPRING, SEASONS.AUTUMN],
    seedCost: 8,
    sellPrice: 12,
    xp: 12,
  },
  potato: {
    id: 'potato',
    name: 'Papa Negra',
    icon: '🥔',
    growthTime: 45 * 60 * 1000, // 45 min
    yield: { min: 4, max: 8 },
    season: [SEASONS.SPRING, SEASONS.SUMMER],
    seedCost: 10,
    sellPrice: 15,
    xp: 15,
  },
  tomato: {
    id: 'tomato',
    name: 'Manzana de Horca',
    icon: '🍅',
    growthTime: 60 * 60 * 1000, // 1 hora
    yield: { min: 3, max: 7 },
    season: [SEASONS.SUMMER],
    seedCost: 15,
    sellPrice: 22,
    xp: 20,
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Calabaza Hinchada',
    icon: '🍄',
    growthTime: 120 * 60 * 1000, // 2 horas
    yield: { min: 2, max: 4 },
    season: [SEASONS.AUTUMN],
    seedCost: 25,
    sellPrice: 45,
    xp: 35,
  },
  corn: {
    id: 'corn',
    name: 'Centeno Retorcido',
    icon: '🌽',
    growthTime: 90 * 60 * 1000, // 1.5 horas
    yield: { min: 3, max: 6 },
    season: [SEASONS.SUMMER, SEASONS.AUTUMN],
    seedCost: 18,
    sellPrice: 28,
    xp: 25,
  },
  grape: {
    id: 'grape',
    name: 'Uva de Lagar',
    icon: '🍇',
    growthTime: 180 * 60 * 1000, // 3 horas
    yield: { min: 4, max: 8 },
    season: [SEASONS.AUTUMN],
    seedCost: 30,
    sellPrice: 50,
    xp: 40,
  },
};

// ---- ANIMALES ----
const ANIMALS = {
  chicken: {
    id: 'chicken',
    name: 'Gallina Flaca',
    icon: '🐔',
    product: 'egg',
    productName: 'Huevo',
    productIcon: '🥚',
    productionTime: 30 * 60 * 1000, // 30 min
    yield: { min: 1, max: 3 },
    cost: 100,
    feedCost: { wheat: 1 },
    sellPrice: 6,
    xp: 8,
  },
  cow: {
    id: 'cow',
    name: 'Buey de Tiro',
    icon: '🐄',
    product: 'milk',
    productName: 'Nutrileche',
    productIcon: '🥛',
    productionTime: 60 * 60 * 1000, // 1 hora
    yield: { min: 1, max: 2 },
    cost: 300,
    feedCost: { wheat: 3 },
    sellPrice: 15,
    xp: 15,
  },
  sheep: {
    id: 'sheep',
    name: 'Oveja Sarnosa',
    icon: '🐑',
    product: 'wool',
    productName: 'Fibra',
    productIcon: '🧶',
    productionTime: 120 * 60 * 1000, // 2 horas
    yield: { min: 1, max: 2 },
    cost: 250,
    feedCost: { wheat: 2 },
    sellPrice: 20,
    xp: 18,
  },
};

// ---- EDIFICIOS ----
const BUILDINGS = {
  // Zona Agrícola
  farm_plot: {
    id: 'farm_plot',
    name: 'Huerto Votivo',
    icon: '🌱',
    zone: 'agricultural',
    maxLevel: 10,
    baseCost: { wood: 10, stone: 5 },
    costMultiplier: 1.5,
    buildTime: 5 * 60 * 1000, // 5 min
    buildTimeMultiplier: 1.3,
    effect: 'Permite plantar cultivos',
    tileWidth: 2,
    tileHeight: 2,
    produces: { wheat: 5 }, // per hour when worked by villager
  },
  barn: {
    id: 'barn',
    name: 'Granero',
    icon: '📦',
    zone: 'agricultural',
    maxLevel: 10,
    baseCost: { wood: 30, stone: 15 },
    costMultiplier: 1.6,
    buildTime: 15 * 60 * 1000,
    buildTimeMultiplier: 1.4,
    effect: 'Almacena recursos (+500 capacidad por nivel)',
    storagePerLevel: 500,
    tileWidth: 2,
    tileHeight: 2,
  },
  mill: {
    id: 'mill',
    name: 'Molino',
    icon: '🏭',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 50, stone: 30, iron: 10 },
    costMultiplier: 1.8,
    buildTime: 30 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Convierte trigo en harina y pan',
    tileWidth: 2,
    tileHeight: 2,
    produces: { bread: 3 },
  },
  sawmill: {
    id: 'sawmill',
    name: 'Aserradero',
    icon: '♻️',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 40, stone: 20, iron: 15 },
    costMultiplier: 1.8,
    buildTime: 30 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Produce madera',
    tileWidth: 2,
    tileHeight: 2,
    produces: { wood: 10 },
  },
  smithy: {
    id: 'smithy',
    name: 'Herrería',
    icon: '⚒️',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 30, stone: 50, iron: 25 },
    costMultiplier: 2.0,
    buildTime: 45 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Produce lingotes de hierro',
    tileWidth: 2,
    tileHeight: 2,
    produces: { iron: 6 },
  },
  stable: {
    id: 'stable',
    name: 'Establo',
    icon: '🐾',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 60, stone: 20 },
    costMultiplier: 1.7,
    buildTime: 20 * 60 * 1000,
    buildTimeMultiplier: 1.4,
    effect: 'Aloja animales (+2 espacios por nivel)',
    slotsPerLevel: 2,
    tileWidth: 2,
    tileHeight: 2,
  },
  house: {
    id: 'house',
    name: 'Casa de Vecinos',
    icon: '🏢',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 20, stone: 10 },
    costMultiplier: 1.4,
    buildTime: 10 * 60 * 1000,
    buildTimeMultiplier: 1.3,
    effect: 'Aloja aldeanos (+2 por nivel)',
    villagersPerLevel: 2,
    tileWidth: 2,
    tileHeight: 2,
  },
  mine: {
    id: 'mine',
    name: 'Mina de la Colina',
    icon: '⛏️',
    zone: 'agricultural',
    maxLevel: 5,
    baseCost: { wood: 30, stone: 40 },
    costMultiplier: 1.7,
    buildTime: 25 * 60 * 1000,
    buildTimeMultiplier: 1.4,
    effect: 'Produce piedra y hierro',
    tileWidth: 2,
    tileHeight: 2,
    produces: { stone: 8, iron: 4 },
  },

  // Zona Defensiva
  wall: {
    id: 'wall',
    name: 'Muralla',
    icon: '🧱',
    zone: 'defensive',
    maxLevel: 15,
    baseCost: { stone: 50, wood: 20 },
    costMultiplier: 1.6,
    buildTime: 30 * 60 * 1000,
    buildTimeMultiplier: 1.4,
    effect: 'Aumenta defensa del bastión (+100 HP por nivel)',
    hpPerLevel: 100,
    tileWidth: 2,
    tileHeight: 2,
  },
  tower: {
    id: 'tower',
    name: 'Torre de Cañones',
    icon: '🗼',
    zone: 'defensive',
    maxLevel: 10,
    baseCost: { stone: 80, iron: 20 },
    costMultiplier: 1.8,
    buildTime: 60 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Daño a atacantes (+15 ATK por nivel)',
    atkPerLevel: 15,
    tileWidth: 2,
    tileHeight: 2,
  },
  barracks: {
    id: 'barracks',
    name: 'Cuartel',
    icon: '🪖',
    zone: 'defensive',
    maxLevel: 10,
    baseCost: { wood: 60, stone: 40, iron: 20 },
    costMultiplier: 1.7,
    buildTime: 45 * 60 * 1000,
    buildTimeMultiplier: 1.4,
    effect: 'Entrena tropas (+5 capacidad por nivel)',
    troopCapPerLevel: 5,
    tileWidth: 3,
    tileHeight: 3,
  },
  trap: {
    id: 'trap',
    name: 'Foso de Estacas',
    icon: '💣',
    zone: 'defensive',
    maxLevel: 8,
    baseCost: { wood: 20, iron: 30 },
    costMultiplier: 1.5,
    buildTime: 20 * 60 * 1000,
    buildTimeMultiplier: 1.3,
    effect: 'Daño al inicio del combate defensivo',
    trapDamage: 25,
    tileWidth: 1,
    tileHeight: 1,
  },

  // Zona Social
  tavern: {
    id: 'tavern',
    name: 'Taberna',
    icon: '🍺',
    zone: 'social',
    maxLevel: 5,
    baseCost: { wood: 40, stone: 20 },
    costMultiplier: 1.8,
    buildTime: 20 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Desbloquea misiones de venta (+1 misión por nivel)',
    missionsPerLevel: 1,
    tileWidth: 2,
    tileHeight: 2,
    produces: { gold: 5 },
  },
  market: {
    id: 'market',
    name: 'Mercado Negro',
    icon: '🏪',
    zone: 'social',
    maxLevel: 5,
    baseCost: { wood: 50, stone: 30 },
    costMultiplier: 1.8,
    buildTime: 25 * 60 * 1000,
    buildTimeMultiplier: 1.5,
    effect: 'Desbloquea comercio con caravanas y rutas',
    tileWidth: 3,
    tileHeight: 2,
    produces: { gold: 10 },
  },
  embassy: {
    id: 'embassy',
    name: 'Casa del Emisario',
    icon: '📡',
    zone: 'social',
    maxLevel: 3,
    baseCost: { stone: 100, iron: 30, gold: 200 },
    costMultiplier: 2.0,
    buildTime: 120 * 60 * 1000,
    buildTimeMultiplier: 2.0,
    effect: 'Permite unirse a facciones y alianzas',
    tileWidth: 3,
    tileHeight: 3,
  },

  // Zona Noble
  throne_room: {
    id: 'throne_room',
    name: 'Torre del Señor',
    icon: '🎖️',
    zone: 'noble',
    maxLevel: 10,
    baseCost: { stone: 100, iron: 50, gold: 100 },
    costMultiplier: 2.0,
    buildTime: 60 * 60 * 1000,
    buildTimeMultiplier: 1.8,
    effect: 'Nivel del bastión, desbloquea todo lo demás',
    tileWidth: 4,
    tileHeight: 4,
  },
  library: {
    id: 'library',
    name: 'Scriptorium',
    icon: '📚',
    zone: 'noble',
    maxLevel: 8,
    baseCost: { wood: 40, stone: 60, gold: 50 },
    costMultiplier: 1.9,
    buildTime: 45 * 60 * 1000,
    buildTimeMultiplier: 1.6,
    effect: 'Investigación y tech tree',
    tileWidth: 2,
    tileHeight: 2,
  },
};

// ---- TROPAS ----
const TROOPS = {
  militia: {
    id: 'militia',
    name: 'Recluta',
    icon: '🔫',
    atk: 10,
    def: 8,
    hp: 50,
    speed: 10,
    carryCapacity: 20,
    trainTime: 10 * 60 * 1000, // 10 min
    cost: { gold: 20, bread: 1 },
    strongVs: [],
    weakVs: ['cavalry'],
  },
  archer: {
    id: 'archer',
    name: 'Arcabucero',
    icon: '🎯',
    atk: 15,
    def: 5,
    hp: 35,
    speed: 8,
    carryCapacity: 10,
    trainTime: 15 * 60 * 1000,
    cost: { gold: 35, bread: 1, wood: 5 },
    strongVs: ['militia'],
    weakVs: ['cavalry'],
  },
  cavalry: {
    id: 'cavalry',
    name: 'Caballería Pesada',
    icon: '🏍️',
    atk: 20,
    def: 12,
    hp: 80,
    speed: 15,
    carryCapacity: 30,
    trainTime: 30 * 60 * 1000,
    cost: { gold: 80, bread: 3, ingots: 2 },
    strongVs: ['archer', 'militia'],
    weakVs: ['spearman'],
  },
  spearman: {
    id: 'spearman',
    name: 'Alabardero',
    icon: '💥',
    atk: 12,
    def: 15,
    hp: 60,
    speed: 7,
    carryCapacity: 15,
    trainTime: 12 * 60 * 1000,
    cost: { gold: 30, bread: 1, ingots: 1 },
    strongVs: ['cavalry'],
    weakVs: ['archer'],
  },
  siege_ram: {
    id: 'siege_ram',
    name: 'Ariete',
    icon: '🚛',
    atk: 50,
    def: 5,
    hp: 150,
    speed: 3,
    carryCapacity: 0,
    trainTime: 60 * 60 * 1000,
    cost: { gold: 150, planks: 10, ingots: 5 },
    strongVs: ['wall'],
    weakVs: ['archer', 'cavalry'],
    siegeBonus: 3.0, // multiplicador vs edificios
  },
};

// ---- TECH TREE ----
const TECH_BRANCHES = {
  agriculture: {
    id: 'agriculture',
    name: 'Labranza',
    icon: '🧬',
    techs: {
      fertile_soil: { name: 'Estiércol Bendecido', effect: '+20% rendimiento cultivos', cost: { gold: 100 }, level: 1 },
      irrigation: { name: 'Acequias', effect: '-15% tiempo de cultivo', cost: { gold: 200, stone: 50 }, level: 2 },
      selective_breeding: { name: 'Cría Selectiva', effect: '+1 producto animal', cost: { gold: 300 }, level: 3 },
      greenhouse: { name: 'Invernadero de Vidrio', effect: 'Cultivos de cualquier estación', cost: { gold: 500, crystal: 1 }, level: 5 },
    },
  },
  commerce: {
    id: 'commerce',
    name: 'Intercambio',
    icon: '💰',
    techs: {
      haggling: { name: 'Negociación Dura', effect: '+10% precio de venta', cost: { gold: 100 }, level: 1 },
      trade_routes: { name: 'Rutas de Caravana', effect: '+10% precio de venta adicional', cost: { gold: 250 }, level: 2 },
      caravan_master: { name: 'Maestro de Caravanas', effect: '+50% de cupo de venta a la caravana', cost: { gold: 400 }, level: 3 },
      merchant_guild: { name: 'Gremio de Mercaderes', effect: '+2 misiones simultáneas', cost: { gold: 600, relic: 1 }, level: 5 },
    },
  },
  military: {
    id: 'military',
    name: 'Arte de la Guerra',
    icon: '🪖',
    techs: {
      sharp_blades: { name: 'Pólvora Fina', effect: '+10% ATK tropas', cost: { gold: 150, ingots: 5 }, level: 1 },
      reinforced_armor: { name: 'Coraza Templada', effect: '+10% DEF tropas', cost: { gold: 200, ingots: 8 }, level: 2 },
      tactics: { name: 'Tácticas de Pica', effect: '+15% en combate defensivo', cost: { gold: 350 }, level: 3 },
      elite_training: { name: 'Adiestramiento Veterano', effect: 'Desbloquea tropas élite', cost: { gold: 700, blueprint: 1 }, level: 5 },
    },
  },
};

// ---- FACCIONES ----
const FACTIONS = {
  knights_of_dawn: {
    id: 'knights_of_dawn',
    name: 'Cruzada del Alba',
    icon: '☀️',
    color: '#FFD700',
    bonus: { def: 0.1 }, // +10% defensa
    description: 'Orden fanática que jura defender los últimos bastiones. Bonus: +10% defensa.',
  },
  shadow_merchants: {
    id: 'shadow_merchants',
    name: 'Sindicato de la Sombra',
    icon: '🌙',
    color: '#4B0082',
    bonus: { commerce: 0.15 }, // +15% comercio
    description: 'Red de traficantes que prospera en la ruina. Bonus: +15% ganancias comerciales.',
  },
  iron_legion: {
    id: 'iron_legion',
    name: 'Legión de Hierro',
    icon: '🛡️',
    color: '#8B0000',
    bonus: { atk: 0.1 }, // +10% ataque
    description: 'Veteranos implacables forjados en guerra eterna. Bonus: +10% ataque.',
  },
  green_wardens: {
    id: 'green_wardens',
    name: 'Custodios del Páramo',
    icon: '☣️',
    color: '#228B22',
    bonus: { farming: 0.15 }, // +15% producción agrícola
    description: 'Herbolarios de seto que arrancan vida al suelo muerto. Bonus: +15% producción agrícola.',
  },
};

// ---- NIVELES Y XP ----
const LEVEL_XP_TABLE = Array.from({ length: 50 }, (_, i) => ({
  level: i + 1,
  xpRequired: Math.floor(100 * Math.pow(1.5, i)),
}));

// ---- CALIDAD DE ITEMS ----
const QUALITY = {
  NORMAL: { id: 'normal', name: 'Normal', multiplier: 1.0, color: '#FFFFFF', chance: 0.6 },
  GOOD: { id: 'good', name: 'Bueno', multiplier: 1.25, color: '#4CAF50', chance: 0.3 },
  EXCELLENT: { id: 'excellent', name: 'Excelente', multiplier: 1.75, color: '#9C27B0', chance: 0.1 },
};

// Recursos iniciales para nuevos jugadores
const STARTER_RESOURCES = {
  gold: 200,
  wood: 100,
  stone: 50,
  iron: 20,
  wheat: 30,
  water: 50,
};

// ---- ALDEANOS (Villager AI) ----
const VILLAGER_ROLES = {
  farmer: { id: 'farmer', name: 'Labriego', icon: '🧑‍🌾', workBuildings: ['farm_plot', 'stable'] },
  woodcutter: { id: 'woodcutter', name: 'Leñador', icon: '🪓', workBuildings: ['sawmill'] },
  miner: { id: 'miner', name: 'Minero', icon: '⛏️', workBuildings: ['mine', 'smithy'] },
  soldier: { id: 'soldier', name: 'Guardia', icon: '🪖', workBuildings: ['barracks', 'tower', 'wall'] },
  merchant: { id: 'merchant', name: 'Buhonero', icon: '💰', workBuildings: ['market', 'tavern'] },
  builder: { id: 'builder', name: 'Maestro de Obras', icon: '🔨', workBuildings: [] }, // builds any building
};

const VILLAGER_NAMES = [
  'Kastor', 'Moria', 'Dagan', 'Sela', 'Brakk', 'Ilya',
  'Rukh', 'Thessa', 'Orlan', 'Vada', 'Crux', 'Nyra',
  'Solon', 'Edda', 'Varek', 'Lysa', 'Torvin', 'Ashka',
  'Remus', 'Zora', 'Halix', 'Mira', 'Oskan', 'Yeva',
];

// F18 (aldeanos_oficio): bonus de producción por oficio, estrellas y rasgos.
const VILLAGER_PROFESSION = {
  baseOfficeBonus: 0.10,
  perStarBonus: 0.05,
  maxStars: 3,
  xpPerStar: [0, 100, 300, 600],
  xpPerWorkTick: 10,
  maxBuildingBonus: 0.50,
};

const VILLAGER_TRAITS = {
  diligent: { id: 'diligent', name: 'Incansable', bonus: 0.05, lore: 'Trabaja del alba al toque de queda sin soltar la herramienta.' },
  meticulous: { id: 'meticulous', name: 'Meticuloso', bonus: 0.04, lore: 'No deja grano perdido ni veta sin apurar.' },
  frugal: { id: 'frugal', name: 'Sobrio', bonus: 0.03, lore: 'Saca provecho donde otros solo ven ceniza.' },
  veteran: { id: 'veteran', name: 'Curtido', bonus: 0.05, lore: 'Sobrevivió a dos asedios; el frío ya no le frena las manos.' },
  stoic: { id: 'stoic', name: 'Estoico', bonus: 0.02, lore: 'Calla ante la tormenta y mantiene el ritmo del taller.' },
  apprentice: { id: 'apprentice', name: 'Aprendiz', bonus: 0.00, lore: 'Aún mide el pulso del oficio, pero aprende con cada jornada.' },
};

// Day cycle: 10 real minutes = 1 game day
const DAY_CYCLE = {
  dayDurationMs: 10 * 60 * 1000,
  periods: {
    dawn:    { start: 0.00, end: 0.15 },
    morning: { start: 0.15, end: 0.35 },
    midday:  { start: 0.35, end: 0.55 },
    evening: { start: 0.55, end: 0.70 },
    night:   { start: 0.70, end: 1.00 },
  },
};

// ---- SIEGE ABILITIES ----
const SIEGE_ABILITIES = {
  arrow_rain: {
    id: 'arrow_rain',
    name: 'Salva de Arcabuces',
    icon: '🎯',
    description: 'Reduce defensa enemiga un 20% por 1 turno',
    cooldown: 120000, // 2 min
    effect: { type: 'debuff_defense', value: 0.20 },
    requires: { archer: 5 },
  },
  battering_ram: {
    id: 'battering_ram',
    name: 'Golpe de Ariete',
    icon: '💣',
    description: 'Inflige daño masivo a muros',
    cooldown: 180000,
    effect: { type: 'wall_damage', value: 100 },
    requires: { siege_ram: 1 },
  },
  rally: {
    id: 'rally',
    name: 'Reagrupar',
    icon: '📯',
    description: 'Aumenta ataque de tropas un 15% por 1 turno',
    cooldown: 150000,
    effect: { type: 'buff_attack', value: 0.15 },
    requires: {},
  },
  shield_wall: {
    id: 'shield_wall',
    name: 'Muro de Escudos',
    icon: '🛡️',
    description: 'Aumenta defensa un 25% por 1 turno',
    cooldown: 150000,
    effect: { type: 'buff_defense', value: 0.25 },
    requires: { spearman: 3 },
  },
};

// ---- SIEGE CONFIG ----
const SIEGE_CONFIG = {
  marchSpeedPerTile: 2000, // 2 sec per tile distance
  baseMarchTime: 60000, // minimum 1 min march
  maxMarchTime: 300000, // max 5 min march
  lootRate: 0.15, // steal 15% of defender's resources
  resourceShield: 50, // can't steal below this per resource
};

// ---- SEASONAL EVENTS ----
// Server-wide rotating buffs. gameTick activates one at a time and rotates
// when its window expires. Each event lasts `durationMs`. Multipliers are
// added to existing faction + tech stacks in the relevant service paths.
const SEASONAL_EVENT_DURATION_MS = 24 * 60 * 60 * 1000; // 24h per event
const SEASONAL_EVENTS = {
  spring_bloom: {
    id: 'spring_bloom',
    name: 'Fiesta de la Siembra',
    icon: '🧪',
    color: '#7ee87e',
    description: '+25% rendimiento de cultivos durante 24h',
    durationMs: SEASONAL_EVENT_DURATION_MS,
    multipliers: { farming: 0.25 },
  },
  harvest_festival: {
    id: 'harvest_festival',
    name: 'Feria de la Cosecha',
    icon: '📦',
    color: '#ffac30',
    description: '+20% precio de venta a caravanas y mercado',
    durationMs: SEASONAL_EVENT_DURATION_MS,
    multipliers: { commerce: 0.20 },
  },
  battle_frenzy: {
    id: 'battle_frenzy',
    name: 'Frenesí de Guerra',
    icon: '💥',
    color: '#ff6060',
    description: '+15% botín en PvP y PvE',
    durationMs: SEASONAL_EVENT_DURATION_MS,
    multipliers: { battle_loot: 0.15 },
  },
  golden_caravan: {
    id: 'golden_caravan',
    name: 'Caravana Dorada',
    icon: '🪙',
    color: '#ffd750',
    description: '+10% recompensa KH en cosecha + venta',
    durationMs: SEASONAL_EVENT_DURATION_MS,
    multipliers: { kh_bonus: 0.10 },
  },
};
// Order in which events rotate. Change to taste; dropping one unschedules.
const SEASONAL_EVENT_ROTATION = ['spring_bloom', 'harvest_festival', 'battle_frenzy', 'golden_caravan'];

// ---- TOURNAMENTS ----
// Timed competitions layered over the existing leaderboards. tournamentService
// rotates through TOURNAMENT_ROTATION on a fixed cadence (one active per type
// at a time). Each entry declares:
//   metric  — column on `players` (or derived) used for the score
//   prizes  — KH tokens awarded to top 3
const TOURNAMENT_DURATION_MS = 24 * 60 * 60 * 1000; // 24h per tournament
const TOURNAMENTS = {
  kh_rush: {
    id: 'kh_rush',
    name: 'Carrera KH',
    icon: '💎',
    description: 'Quien gane más KH tokens en 24h',
    durationMs: TOURNAMENT_DURATION_MS,
    metric: 'kh',          // computed from player_tokens.total_earned
    prizes: { 1: 100, 2: 60, 3: 30 },
  },
  xp_grind: {
    id: 'xp_grind',
    name: 'Sed de XP',
    icon: '⭐',
    description: 'Quien gane más XP en 24h',
    durationMs: TOURNAMENT_DURATION_MS,
    metric: 'xp',          // computed from players.xp + level synthesis
    prizes: { 1: 80, 2: 50, 3: 25 },
  },
  faction_glory: {
    id: 'faction_glory',
    name: 'Gloria de Facción',
    icon: '🛡️',
    description: 'Quien sume más puntos de facción en 24h',
    durationMs: TOURNAMENT_DURATION_MS,
    metric: 'faction_points', // players.faction_points
    prizes: { 1: 90, 2: 55, 3: 28 },
  },
};
const TOURNAMENT_ROTATION = ['kh_rush', 'xp_grind', 'faction_glory'];

// ---- ACHIEVEMENTS ----
// `event` matches the verb passed to achievementService.checkAndUnlock(player, event, payload).
// `goal` is the running counter target (e.g. 10 harvests). For one-shot
// achievements (e.g. "first conquest") goal=1 and the trigger always passes 1.
// `reward.kh` is paid out via tokenService when the player claims.
const ACHIEVEMENTS = {
  first_harvest:      { id: 'first_harvest',      name: 'Primera Cosecha',     icon: '🌾', desc: 'Cosechá tu primer cultivo',                event: 'harvest',     goal: 1,   reward: { kh: 5  } },
  green_thumb:        { id: 'green_thumb',        name: 'Mano Verde',      icon: '🧪', desc: 'Cosechá 25 cultivos',                       event: 'harvest',     goal: 25,  reward: { kh: 30 } },
  farm_master:        { id: 'farm_master',        name: 'Maestro de Huertos',     icon: '🧬', desc: 'Cosechá 100 cultivos',                      event: 'harvest',     goal: 100, reward: { kh: 100 } },
  builder_novice:     { id: 'builder_novice',     name: 'Aprendiz de Albañil',  icon: '🔨', desc: 'Construí 5 edificios',                      event: 'build',       goal: 5,   reward: { kh: 15 } },
  city_planner:       { id: 'city_planner',       name: 'Arquitecto del Bastión', icon: '🏗️', desc: 'Construí 15 edificios',                  event: 'build',       goal: 15,  reward: { kh: 60 } },
  first_battle:       { id: 'first_battle',       name: 'Primer Combate',      icon: '💥', desc: 'Ganá tu primera batalla PvE',               event: 'battle_win',  goal: 1,   reward: { kh: 10 } },
  warlord:            { id: 'warlord',            name: 'Señor de la Guerra',  icon: '🛡️', desc: 'Ganá 10 batallas (PvE o PvP)',              event: 'battle_win',  goal: 10,  reward: { kh: 50 } },
  conqueror:          { id: 'conqueror',          name: 'Conquistador',        icon: '🏴', desc: 'Conquistá tu primer territorio',            event: 'conquest',    goal: 1,   reward: { kh: 25 } },
  empire:             { id: 'empire',             name: 'Imperio',             icon: '🎖️', desc: 'Conquistá 5 territorios',                    event: 'conquest',    goal: 5,   reward: { kh: 150 } },
  scholar:            { id: 'scholar',            name: 'Erudito del Scriptorium',        icon: '🔬', desc: 'Completá 3 investigaciones',                event: 'research',    goal: 3,   reward: { kh: 40 } },
  rich_merchant:      { id: 'rich_merchant',      name: 'Mercader Rico',     icon: '💰', desc: 'Hacé 20 ventas a caravanas',                 event: 'sell',        goal: 20,  reward: { kh: 35 } },
  level_5:            { id: 'level_5',            name: 'Veterano',            icon: '⭐', desc: 'Alcanzá nivel 5',                           event: 'level_up',    goal: 5,   reward: { kh: 25 } },
  level_10:           { id: 'level_10',           name: 'Leyenda',             icon: '🌟', desc: 'Alcanzá nivel 10',                          event: 'level_up',    goal: 10,  reward: { kh: 100 } },
};

// ---- TORMENTAS DISFORMES (F2 idle) ----
// Sucesos aleatorios globales. stormService las programa con jitter (sin
// rotación fija): al no haber tormenta activa, cada tick tira un dado; la
// media de aparición es ~1 cada STORM_MEAN_GAP_MS. `modifiers` son deltas
// aditivos consumidos junto a eventService.getMultiplier en los mismos hot
// paths. `sealsConvoys` bloquea el comercio de convoyes mientras dura.
const STORM_MEAN_GAP_MS = 4 * 60 * 60 * 1000;   // media: una tormenta cada ~4h
const WARP_STORMS = {
  velo_estatico: {
    id: 'velo_estatico',
    name: 'Niebla Sorda',
    icon: '🌫️',
    color: '#7a5a8a',
    description: 'Niebla sorda: −25% producción y caravanas perdidas.',
    weight: 30,
    durationMs: [45, 90],          // minutos [min, max]
    modifiers: { farming: -0.25 },
    sealsConvoys: true,
  },
  marea_carmesi: {
    id: 'marea_carmesi',
    name: 'Marea Carmesí',
    icon: '🩸',
    color: '#b32821',
    description: 'La Mácula hierve: +30% ATK para todos… y algo se acerca.',
    weight: 20,
    durationMs: [30, 60],
    modifiers: { atk: 0.30 },
    spawnsWave: true,              // F3: dispara una defensa de oleada gratis
  },
  lluvia_de_energia: {
    id: 'lluvia_de_energia',
    name: 'Lluvia de Ascuas',
    icon: '⚡',
    color: '#4fd8c8',
    description: 'Pavesas de los viejos Faros: +50% KH en cosecha y venta.',
    weight: 20,
    durationMs: [30, 60],
    modifiers: { kh_bonus: 0.50 },
  },
  susurros_del_vacio: {
    id: 'susurros_del_vacio',
    name: 'Susurros de la Mácula',
    icon: '👁️',
    color: '#4a4550',
    description: 'Voces en los pozos: los aldeanos sufren, la investigación se acelera +50%.',
    weight: 20,
    durationMs: [60, 120],
    modifiers: { research_speed: 0.50, happiness: -10 },
  },
  calma_falsa: {
    id: 'calma_falsa',
    name: 'Calma Falsa',
    icon: '🕯️',
    color: '#d9a441',
    description: 'Nada ocurre. Eso es exactamente lo que preocupa a los augures…',
    weight: 10,
    durationMs: [20, 40],
    modifiers: {},
    hastensNext: true,             // la siguiente tormenta llega antes (½ gap)
  },
};

// ---- MAREA DISFORME (F3 idle — defensa por oleadas, 100% automática) ----
// El jugador PREPARA (muros, torres, trampas, guarnición, escuadra) y el
// server resuelve el run por rondas. Boss cada BOSS_EVERY oleadas = puerta
// de progresión con recompensas mayores.
const WAVE_CONFIG = {
  wavesPerRun: 3,            // oleadas por desafío
  bossEvery: 5,              // oleada jefe cada N
  roundCap: 30,              // rondas máximas por oleada (corta empates)
  basePower: 60,             // presupuesto de poder de la oleada 1
  powerGrowth: 1.18,         // crecimiento exponencial suave por oleada
  bossMultiplier: 2.2,       // poder extra del jefe
  garrisonLossOnDefeat: 0.06,// fracción de guarnición perdida al caer
  heroEnergyPerRound: 25,    // energía que gana cada héroe por ronda (skill a 100)
  rewards: {
    goldPerPower: 0.8,       // créditos por punto de poder derrotado
    khBase: 2,               // KH por oleada superada (vía awardTokens)
    khBossBonus: 6,          // KH extra por jefe derribado
    heroXpPerWave: 12,
    itemDropChance: 0.08,    // drop de HERO_ITEMS al superar un jefe
  },
};

// Horrores de la Marea — composición por peso; el presupuesto de poder de la
// oleada se gasta comprando unidades (power = coste). Nombres 100% originales.
const WAVE_ENEMIES = {
  carroneros: { id: 'carroneros', name: 'Carroñeros del Velo', icon: '🐀', power: 4,  hp: 12,  atk: 3,  weight: 50 },
  brutos:     { id: 'brutos',     name: 'Brutos Cornudos',   icon: '🧟', power: 12, hp: 45,  atk: 8,  weight: 30 },
  aullador:   { id: 'aullador',   name: 'Aullador del Vacío',  icon: '👁️', power: 25, hp: 70,  atk: 18, weight: 15 },
  coloso:     { id: 'coloso',     name: 'Coloso de Ceniza',    icon: '🗿', power: 60, hp: 220, atk: 30, weight: 5 },
  // Jefes (solo en oleadas boss, elegido por rotación de oleada)
  boss_devorador: { id: 'boss_devorador', name: 'Devorador de Faros', icon: '💀', power: 0, hp: 500, atk: 45, boss: true },
  boss_heraldo:   { id: 'boss_heraldo',   name: 'Heraldo de la Tormenta', icon: '🌩️', power: 0, hp: 380, atk: 60, boss: true },
};

// ---- ESCALA SISTEMA (G1 idle — meta-mapa de planetas) ----
// La escala Sistema se abre cuando el Torre del Señor (throne_room) llega a
// SYSTEM_UNLOCK_LEVEL. Planeta 1 = tu mundo natal (auto-reclamado). Los demás
// se desbloquean en orden (cada uno pide el anterior reclamado). Mandás la Nave
// → viaje idle (travelMin) + costo → al llegar, tributo pasivo por hora para
// siempre (reusa el cron horario de tributo de territorios). Nombres 100%
// propios (nada de mundos de Games Workshop).
const SYSTEM_UNLOCK_LEVEL = 3; // nivel de throne_room para abrir la escala
const SYSTEM_PLANETS = [
  {
    id: 'cadmion', name: 'Bastión Cadmion', icon: '🏰', type: 'homeworld',
    homeworld: true, desc: 'Tu villa amurallada. El corazón de tu dominio.',
    travelMin: 0, cost: {}, tribute: {},
  },
  {
    id: 'ferryn', name: 'Ferryn', icon: '⚙️', type: 'forge',
    desc: 'Ciudad-fragua sofocada por el humo de mil chimeneas.',
    travelMin: 30, cost: { gold: 200, iron: 20 }, tribute: { iron: 8 },
  },
  {
    id: 'cineria', name: 'Cineria', icon: '🌋', type: 'ash',
    desc: 'Comarca de ceniza volcánica; la piedra abunda entre las brasas.',
    travelMin: 45, cost: { gold: 400, stone: 40 }, tribute: { stone: 12 },
  },
  {
    id: 'saltus', name: 'Saltus', icon: '🏜️', type: 'salt',
    desc: 'Salinas donde el agua de pozo vale más que el oro.',
    travelMin: 60, cost: { gold: 600, water: 30 }, tribute: { water: 15 },
  },
  {
    id: 'umbral', name: 'Umbral', icon: '🌑', type: 'dark',
    desc: 'Ciudad oscura y rica; sus mercados nunca duermen.',
    travelMin: 90, cost: { gold: 1000 }, tribute: { gold: 20 },
  },
  {
    id: 'nexo7', name: 'Priorato de Nexo', icon: '🛰️', type: 'station',
    desc: 'Monasterio olvidado cuyos monjes destilan ascuas de faro del Velo.',
    travelMin: 120, cost: { gold: 2000, iron: 100 }, tribute: { crystal: 1 },
  },
];

// ---- ESCALA GALAXIA (G2 idle — surcar la Disformidad entre sistemas) ----
// Se abre al DOMINAR la escala Sistema (todos los planetas no-natales
// reclamados). El Crucero Disforme viaja entre sistemas: viajes de HORAS a
// través de la Disformidad. Si hay una Tormenta Disforme activa al zarpar, la
// travesía se vuelve turbulenta y tarda WARP_TURBULENCE_MULT más. Sistema 1 =
// tu sistema natal (auto-reclamado). Nombres 100% propios.
const WARP_TURBULENCE_MULT = 1.5; // ×tiempo si zarpás con tormenta activa
const GALAXY_SYSTEMS = [
  {
    id: 'natal', name: 'Marca de Cadmion', icon: '⭐', type: 'home',
    homeSystem: true, desc: 'Tu marca natal, donde se asienta tu dominio.',
    warpMin: 0, cost: {}, tribute: {},
  },
  {
    id: 'verglobo', name: 'Valles de Verglobo', icon: '🌱', type: 'verdant',
    desc: 'Valles-jardín del viejo imperio; sus cosechas alimentaban ejércitos enteros.',
    warpMin: 180, cost: { gold: 3000, crystal: 2 }, tribute: { wheat: 40, gold: 25 },
  },
  {
    id: 'kthar', name: 'Abismo de Kthar', icon: '🕳️', type: 'abyss',
    desc: 'Grieta en el mundo, rica en ascuas de faro… y en malos augurios.',
    warpMin: 300, cost: { gold: 6000, crystal: 5 }, tribute: { crystal: 3, gold: 30 },
  },
  {
    id: 'vok', name: 'Fragua Hundida de Vok', icon: '🔥', type: 'forge',
    desc: 'Fundición hundida en la montaña que escupe hierro y piedra sin fin.',
    warpMin: 420, cost: { gold: 10000, crystal: 8 }, tribute: { iron: 50, stone: 50 },
  },
  {
    id: 'ojo_muerto', name: 'El Ojo Muerto', icon: '💀', type: 'warpscar',
    desc: 'Reino devorado por la Mácula; quien lo domina, domina la ruina.',
    warpMin: 600, cost: { gold: 20000, crystal: 15 }, tribute: { gold: 80, relic: 1 },
  },
];

// ---- HÉROES ----
// Restaurado tras el merge iso-rework (venía de la rama WiFOf; el merge lo perdió).
// heroService indexa por id: HEROES[hero_id]. `sprite` mapea a CharacterSprite.
const HERO_RARITIES = {
  common:    { name: 'Común',      color: '#9ca3af', border: '#6b7280', statMultiplier: 1.0, summonCost: 200,  weight: 55 },
  rare:      { name: 'Raro',       color: '#3b82f6', border: '#2563eb', statMultiplier: 1.3, summonCost: 500,  weight: 30 },
  epic:      { name: 'Épico',      color: '#a855f7', border: '#7c3aed', statMultiplier: 1.7, summonCost: 1000, weight: 12 },
  legendary: { name: 'Legendario', color: '#f59e0b', border: '#d97706', statMultiplier: 2.5, summonCost: 2000, weight: 3  },
};

const HEROES = {
  aria:   { id: 'aria',   name: 'Aria, Sargento Veterana',  class: 'warrior', rarity: 'common',    sprite: 'warrior',    baseStats: { atk: 14, def: 12, hp: 90,  spd: 8,  mgk: 2  }, passive: 'Fuego Certero: +15% ATK al atacar con ventaja numérica' },
  thorin: { id: 'thorin', name: 'Torgan Escudo de Acero',   class: 'warrior', rarity: 'epic',      sprite: 'knight',     baseStats: { atk: 18, def: 20, hp: 120, spd: 5,  mgk: 1  }, passive: 'Bastión: +30% DEF cuando HP < 50%' },
  lyra:   { id: 'lyra',   name: 'Lyra, Bruja de Aldea',     class: 'mage',    rarity: 'common',    sprite: 'mage',       baseStats: { atk: 8,  def: 5,  hp: 55,  spd: 7,  mgk: 18 }, passive: 'Don Brujo: sus hechizos ignoran 10% de DEF enemiga' },
  zara:   { id: 'zara',   name: 'Zara, Bruja del Vacío',    class: 'mage',    rarity: 'legendary', sprite: 'wizard',     baseStats: { atk: 10, def: 6,  hp: 65,  spd: 9,  mgk: 30 }, passive: 'Maldición del Vacío: −20% ATK al enemigo objetivo durante 2 turnos' },
  finn:   { id: 'finn',   name: 'Finn el Explorador',       class: 'ranger',  rarity: 'common',    sprite: 'ranger',     baseStats: { atk: 12, def: 7,  hp: 65,  spd: 14, mgk: 3  }, passive: 'Tiro Preciso: +20% ATK contra enemigos a distancia' },
  elena:  { id: 'elena',  name: 'Elena, Tiradora de Arcabuz',    class: 'ranger',  rarity: 'rare',      sprite: 'explorer',   baseStats: { atk: 15, def: 8,  hp: 70,  spd: 18, mgk: 4  }, passive: 'Evasión: 15% de esquivar ataques cuerpo a cuerpo' },
  viktor: { id: 'viktor', name: 'Viktor el Custodio',       class: 'paladin', rarity: 'common',    sprite: 'guard',      baseStats: { atk: 10, def: 16, hp: 100, spd: 6,  mgk: 8  }, passive: 'Aura Protectora: aliados adyacentes +10% DEF' },
  seraph: { id: 'seraph', name: 'Serafín, Capellán de Guerra', class: 'paladin', rarity: 'epic',   sprite: 'adventurer', baseStats: { atk: 12, def: 20, hp: 130, spd: 7,  mgk: 14 }, passive: 'Letanía de Hierro: restaura 8% HP al inicio de cada ronda' },
  shadow: { id: 'shadow', name: 'Sombra, Infiltradora',     class: 'rogue',   rarity: 'common',    sprite: 'traveler',   baseStats: { atk: 16, def: 5,  hp: 55,  spd: 16, mgk: 5  }, passive: 'Golpe Silencioso: primer ataque hace +40% daño' },
  vex:    { id: 'vex',    name: 'Vex el Veloz',             class: 'rogue',   rarity: 'rare',      sprite: 'farmer',     baseStats: { atk: 20, def: 6,  hp: 60,  spd: 20, mgk: 6  }, passive: 'Ráfaga Doble: 25% de golpear dos veces por turno' },
  // ── Segunda camada (arquetipos grimdark originales, 2026-07-07) ──
  varok:    { id: 'varok',    name: 'Varok, Puño del Bastión',    class: 'warrior', rarity: 'epic',      sprite: 'knight',     baseStats: { atk: 21, def: 16, hp: 115, spd: 7,  mgk: 1  }, passive: 'Asalto Imparable: +25% ATK durante la primera ronda de cada combate' },
  morghal:  { id: 'morghal',  name: 'Morghal el Putrefacto',      class: 'warrior', rarity: 'rare',      sprite: 'guard',      baseStats: { atk: 16, def: 15, hp: 105, spd: 5,  mgk: 2  }, passive: 'Carne Putrefacta: regenera 5% HP por ronda; quien lo golpea queda envenenado (−5% ATK)' },
  azyra:    { id: 'azyra',    name: 'Azyra, Vidente del Vacío',   class: 'mage',    rarity: 'epic',      sprite: 'wizard',     baseStats: { atk: 9,  def: 6,  hp: 60,  spd: 10, mgk: 24 }, passive: 'Presciencia del Vacío: prevé los golpes — 20% de esquivar y +10% de probabilidad de crítico' },
  fenn:     { id: 'fenn',     name: 'Fenn Colmillo Gris',         class: 'rogue',   rarity: 'rare',      sprite: 'warrior',    baseStats: { atk: 19, def: 6,  hp: 62,  spd: 18, mgk: 3  }, passive: 'Frenesí Feral: +8% ATK acumulativo por ronda de combate (máx +40%)' },
  kryx:     { id: 'kryx',     name: 'Kryx, Fraguador Rúnico',         class: 'mage',    rarity: 'rare',      sprite: 'mage',       baseStats: { atk: 10, def: 7,  hp: 58,  spd: 8,  mgk: 21 }, passive: 'Fragua al Rojo: cada 3 rondas su siguiente descarga hace +60% daño' },
  serafina: { id: 'serafina', name: 'Serafina, Vestal de Guerra', class: 'paladin', rarity: 'legendary', sprite: 'adventurer', baseStats: { atk: 14, def: 24, hp: 150, spd: 8,  mgk: 18 }, passive: 'Fe Inquebrantable: escudo de fe grupal que absorbe 15% del daño recibido cada ronda' },
  gorr:     { id: 'gorr',     name: 'Gorr el Demoledor',          class: 'warrior', rarity: 'common',    sprite: 'guard',      baseStats: { atk: 15, def: 10, hp: 95,  spd: 6,  mgk: 1  }, passive: 'Golpe Aplastante: 20% de aturdir al objetivo, que pierde su siguiente ataque' },
  nyx:      { id: 'nyx',      name: 'Nyx, Hoja del Silencio',     class: 'rogue',   rarity: 'legendary', sprite: 'traveler',   baseStats: { atk: 24, def: 7,  hp: 70,  spd: 20, mgk: 8  }, passive: 'Sentencia Silenciosa: ejecuta enemigos bajo 15% HP y hace +50% daño a objetivos heridos' },
};

// Habilidades activas por clase (F4 idle). 100% automáticas: en la simulación
// de oleadas cada héroe gana energía por ronda y dispara su skill al llegar a
// 100. `mult` multiplica el ATK efectivo del héroe para el golpe.
const HERO_SKILLS = {
  warrior: { id: 'golpe_sismico',     name: 'Golpe Sísmico',      icon: '💢', type: 'damage',  mult: 2.2 },
  mage:    { id: 'descarga_psiquica', name: 'Descarga Arcana',  icon: '🧠', type: 'damage',  mult: 3.5 },
  ranger:  { id: 'disparo_perforante',name: 'Disparo Perforante', icon: '🎯', type: 'damage',  mult: 2.8 },
  paladin: { id: 'escudo_grupal',     name: 'Escudo Grupal',      icon: '🛡️', type: 'shield',  mult: 0.30 }, // reduce 30% el golpe de la ronda siguiente
  rogue:   { id: 'ejecucion',         name: 'Ejecución',          icon: '🗡️', type: 'execute', mult: 4.0 },  // ×4 contra jefes, ×2 al resto
};

const HERO_ITEMS = {
  iron_sword:    { id: 'iron_sword',    name: 'Espada de Munición',   slot: 'weapon',    icon: '⚔️', bonuses: { atk: 6 },                    rarity: 'common', description: 'Hoja de munición sin gracia, forjada a martillazos en la herrería del bastión' },
  magic_staff:   { id: 'magic_staff',   name: 'Báculo de Tormenta',       slot: 'weapon',    icon: '🪄', bonuses: { mgk: 10, atk: 2 },           rarity: 'rare',   description: 'Una rama de roble partida por un rayo que todavía no se olvidó de él' },
  hunters_bow:   { id: 'hunters_bow',   name: 'Arcabuz del Cazador',     slot: 'weapon',    icon: '🔫', bonuses: { atk: 5, spd: 3 },            rarity: 'common', description: 'Culata gastada por tres generaciones de cazadores furtivos' },
  shadow_dagger: { id: 'shadow_dagger', name: 'Daga Sombría',          slot: 'weapon',    icon: '🗡️', bonuses: { atk: 8, spd: 4 },            rarity: 'rare',   description: 'Acero negro que absorbe la luz del portador' },
  leather_armor: { id: 'leather_armor', name: 'Peto de Cuero',         slot: 'armor',     icon: '🧥', bonuses: { def: 6, hp: 15 },            rarity: 'common', description: 'Ligero y flexible, no entorpece el movimiento' },
  chainmail:     { id: 'chainmail',     name: 'Cota de Malla',    slot: 'armor',     icon: '🛡️', bonuses: { def: 14, hp: 30 },           rarity: 'rare',   description: 'Mil anillas remachadas a mano por un herrero con mucha paciencia' },
  mage_robe:     { id: 'mage_robe',     name: 'Manto del Brujo',        slot: 'armor',     icon: '👘', bonuses: { def: 4, mgk: 8, hp: 20 },    rarity: 'rare',   description: 'Bordado con runas por una abuela que nadie se atrevió a contradecir' },
  speed_boots:   { id: 'speed_boots',   name: 'Botas de Correo',  slot: 'accessory', icon: '👢', bonuses: { spd: 6 },                    rarity: 'common', description: 'Las usaban los correos del viejo imperio; todavía huelen a camino' },
  power_ring:    { id: 'power_ring',    name: 'Anillo de Poder',       slot: 'accessory', icon: '💍', bonuses: { atk: 4, mgk: 4 },            rarity: 'rare',   description: 'Forjado en las fraguas de los señores de antaño' },
  lucky_charm:   { id: 'lucky_charm',   name: 'Amuleto de Fortuna',    slot: 'accessory', icon: '🍀', bonuses: { atk: 2, def: 2, hp: 10, spd: 2, mgk: 2 }, rarity: 'common', description: 'Talismán de hueso bendecido por un capellán errante' },
};

// ── CAMPAÑA (acto 1) — cadena de nodos que reemplaza el mundo paseable ──────
// Tipos alternan sobre un riel; boss cada ~5 nodos. Números placeholder,
// se afinan con playtest. Contenido 100% original (regla IP).
const CAMPAIGN = [
  { id: 'a1n1', act: 1, type: 'manage', name: 'Despertar del Bastión',
    requires: [], unlocks: ['a1n2'],
    manage: { type: 'building_level', min: 2, hint: 'Mejorá cualquier edificio a nivel 2', panel: 'building' },
    rewards: { kh: 2, resources: { gold: 100 } } },
  { id: 'a1n2', act: 1, type: 'collect', name: 'Cosecha en la Niebla',
    requires: ['a1n1'], unlocks: ['a1n3'], rewards: { kh: 2, resources: { gold: 80 } } },
  { id: 'a1n3', act: 1, type: 'combat', name: 'Merodeadores del Páramo',
    requires: ['a1n2'], unlocks: ['a1n4'], enemy: { hp: 400, dps: 22 }, maxRounds: 8,
    rewards: { kh: 3, resources: { gold: 150 } } },
  { id: 'a1n4', act: 1, type: 'wave', name: 'Marea Menor',
    requires: ['a1n3'], unlocks: ['a1n5'], enemy: { hp: 650, dps: 30 }, maxRounds: 10,
    rewards: { kh: 4, resources: { crystal: 1 } } },
  { id: 'a1n5', act: 1, type: 'boss', name: 'El Heraldo Putrefacto',
    requires: ['a1n4'], unlocks: ['a1n6'], enemy: { hp: 1200, dps: 45 }, maxRounds: 12, isBoss: true,
    rewards: { kh: 10, resources: { relic: 1 } } },
  { id: 'a1n6', act: 1, type: 'manage', name: 'Reforzar Murallas',
    requires: ['a1n5'], unlocks: ['a1n7'],
    manage: { type: 'building_level', min: 3, hint: 'Mejorá cualquier edificio a nivel 3', panel: 'building' },
    rewards: { kh: 3 } },
  { id: 'a1n7', act: 1, type: 'combat', name: 'Carroñeros',
    requires: ['a1n6'], unlocks: ['a1n8'], enemy: { hp: 900, dps: 40 }, maxRounds: 9,
    rewards: { kh: 5, resources: { gold: 300 } } },
  { id: 'a1n8', act: 1, type: 'wave', name: 'Marea Creciente',
    requires: ['a1n7'], unlocks: ['a1n9'], enemy: { hp: 1400, dps: 55 }, maxRounds: 11,
    rewards: { kh: 6, resources: { crystal: 2 } } },
  { id: 'a1n9', act: 1, type: 'boss', name: 'Devorador de Almas',
    requires: ['a1n8'], unlocks: ['a2n1'], enemy: { hp: 2400, dps: 70 }, maxRounds: 14, isBoss: true,
    rewards: { kh: 20, resources: { relic: 2, blueprint: 1 } } },
  // Acto 2 (F5 ganchos de retención): 10 nodos, stats escalados (hp 3000→9500,
  // dps 80→200), 2 bosses. Pensado para escuadras con héroes epic+.
  { id: 'a2n1', act: 2, type: 'manage', name: 'Cimientos Quebrados',
    requires: ['a1n9'], unlocks: ['a2n2'],
    manage: { type: 'building_level', min: 4, hint: 'Mejorá un edificio a nivel 4', panel: 'building' },
    rewards: { kh: 6, resources: { gold: 400 } } },
  { id: 'a2n2', act: 2, type: 'combat', name: 'Jauría del Umbral',
    requires: ['a2n1'], unlocks: ['a2n3'], enemy: { hp: 3000, dps: 80 }, maxRounds: 10,
    rewards: { kh: 8, resources: { gold: 600 } } },
  { id: 'a2n3', act: 2, type: 'collect', name: 'Descenso a las Cenizas',
    requires: ['a2n2'], unlocks: ['a2n4'], rewards: { kh: 6, resources: { crystal: 3 } } },
  { id: 'a2n4', act: 2, type: 'wave', name: 'Marea de Cenizas',
    requires: ['a2n3'], unlocks: ['a2n5'], enemy: { hp: 4200, dps: 110 }, maxRounds: 11,
    rewards: { kh: 10, resources: { crystal: 4 } } },
  { id: 'a2n5', act: 2, type: 'boss', name: 'Coloso de Ceniza',
    requires: ['a2n4'], unlocks: ['a2n6'], enemy: { hp: 6000, dps: 140 }, maxRounds: 12, isBoss: true,
    rewards: { kh: 16, resources: { relic: 2 } } },
  { id: 'a2n6', act: 2, type: 'manage', name: 'Vigilia de los Sin Rostro',
    requires: ['a2n5'], unlocks: ['a2n7'],
    manage: { type: 'building_level', min: 5, hint: 'Mejorá un edificio a nivel 5', panel: 'building' },
    rewards: { kh: 8 } },
  { id: 'a2n7', act: 2, type: 'combat', name: 'Los Sin Rostro',
    requires: ['a2n6'], unlocks: ['a2n8'], enemy: { hp: 5200, dps: 130 }, maxRounds: 10,
    rewards: { kh: 12, resources: { gold: 900 } } },
  { id: 'a2n8', act: 2, type: 'wave', name: 'Marea del Velo',
    requires: ['a2n7'], unlocks: ['a2n9'], enemy: { hp: 7000, dps: 160 }, maxRounds: 12,
    rewards: { kh: 14, resources: { crystal: 5 } } },
  { id: 'a2n9', act: 2, type: 'combat', name: 'Guardia del Umbral Roto',
    requires: ['a2n8'], unlocks: ['a2n10'], enemy: { hp: 8000, dps: 180 }, maxRounds: 11,
    rewards: { kh: 16, resources: { gold: 1400 } } },
  { id: 'a2n10', act: 2, type: 'boss', name: 'La Voz del Velo',
    requires: ['a2n9'], unlocks: [], enemy: { hp: 9500, dps: 200 }, maxRounds: 14, isBoss: true,
    rewards: { kh: 30, resources: { relic: 3, blueprint: 2 } } },
];

// F1 Sweep de nodos ("Asalto rápido"): re-farmear nodos combat/wave/boss YA
// limpiados con un tap. Cupo GLOBAL 5/día (reset UTC), recompensa reducida
// (60% de los recursos del nodo, redondeo floor, mínimo 1) + 1 KH vía
// awardTokens (cap diario aplica). Sin unlock, sin XP de héroes.
const SWEEP = { perDay: 5, resourcePct: 0.6, kh: 1 };

// F2 Calendario de login 7 días: ciclo reclamable UNA vez por día UTC (si se
// saltea un día no se rompe — el ciclo simplemente avanza al reclamar).
// Índice 0 = día 1 ... índice 6 = día 7 (gemas promocionales, ver
// gemService.grantPromo). KH del día 3 vía awardTokens (cap diario aplica).
const LOGIN_CALENDAR = [
  { day: 1, gold: 200 },
  { day: 2, wood: 150 },
  { day: 3, kh: 3 },
  { day: 4, crystal: 2 },
  { day: 5, gold: 500 },
  { day: 6, relic: 1 },
  { day: 7, gems: 20 },
];

// F4 Pase de temporada (battle pass, retención): temporada de 30 días, 20
// tiers × 50 pts. Puntos: nodo de campaña limpiado +10, tarea diaria +5,
// oleada ganada +5 (passService.addPoints, hooks try/catch no críticos en
// campaignService._clearNode / dailyTaskService.claimTaskReward /
// waveDefenseService.startRun).
//
// Riel FREE (recursos/KH chico, siempre accesible) + riel PREMIUM (gemas
// promocionales vía gemService.grantPromo — moneda de un solo sentido, ver
// CLAUDE.md §7.2b). El premium se desbloquea gastando `premiumCostGems`
// gemas (gemService.spend/decrementIfEnough — sink neto positivo, jamás
// convierte gemas en KH). rewards[i] es el tier i+1.
const SEASON_PASS = {
  days: 30,
  tiers: 20,
  ptsPerTier: 50,
  premiumCostGems: 1440,
  points: { node_clear: 10, daily_task: 5, wave_win: 5 },
  rewards: [
    { free: { gold: 100 },    premium: { gems: 5 } },   // tier 1
    { free: { wood: 100 },    premium: { gems: 5 } },   // tier 2
    { free: { kh: 1 },        premium: { gems: 6 } },   // tier 3
    { free: { gold: 150 },    premium: { gems: 6 } },   // tier 4
    { free: { crystal: 1 },   premium: { gems: 8 } },   // tier 5
    { free: { gold: 200 },    premium: { gems: 8 } },   // tier 6
    { free: { kh: 2 },        premium: { gems: 10 } },  // tier 7
    { free: { wood: 200 },    premium: { gems: 10 } },  // tier 8
    { free: { gold: 250 },    premium: { gems: 10 } },  // tier 9
    { free: { relic: 1 },     premium: { gems: 15 } },  // tier 10
    { free: { gold: 300 },    premium: { gems: 10 } },  // tier 11
    { free: { kh: 2 },        premium: { gems: 10 } },  // tier 12
    { free: { crystal: 2 },   premium: { gems: 12 } },  // tier 13
    { free: { gold: 350 },    premium: { gems: 12 } },  // tier 14
    { free: { blueprint: 1 }, premium: { gems: 15 } },  // tier 15
    { free: { gold: 400 },    premium: { gems: 12 } },  // tier 16
    { free: { kh: 3 },        premium: { gems: 15 } },  // tier 17
    { free: { crystal: 3 },   premium: { gems: 15 } },  // tier 18
    { free: { gold: 500 },    premium: { gems: 15 } },  // tier 19
    { free: { relic: 2 },     premium: { gems: 60 } },  // tier 20
  ],
};

// F6 (retención): Códice de colección. Bono pasivo de ATK de escuadra por cada
// `heroesPerStep` héroes ÚNICOS poseídos (hero_id distinto), hasta `maxSteps`.
// Con 3/héroes = +1% ATK, cap +6% (18 únicos). Aplicado server-side en el
// snapshot de combate (campaignService._buildCombatState).
const CODEX = { heroesPerStep: 3, atkPerStep: 0.01, maxSteps: 6 };

// Motor de combate de campaña. engineVersion 1 = campaignSim.js (v1); 2 = combat/engine.js.
// Pasar a 2 es decisión del owner, en commit propio. Volver a 1 revierte para runs nuevos.
const COMBAT = {
  engineVersion: 2,
  defK: 100,                                   // daño = raw × K/(K+DEF)
  threat: { warrior: 1.5, paladin: 1.3, rogue: 1.0, ranger: 0.7, mage: 0.5 },
};

// F14 (combate_pasivas_estados): las 18 pasivas de HEROES como DATOS para el motor v2
// (combat/effects.js). El texto `passive` de HEROES no se toca; esto lo hace ejecutable.
// Efecto: { trigger, cond?, effect, value?, type?, chance?, dur?, mode?, scope?, cap? }
//   trigger: 'stat' | 'attack' | 'defend' | 'roundStart'
//   cond: { k, v? } o array de condiciones (todas deben cumplirse); ausente = siempre
//   scope: 'self' (por defecto) | 'allies' | 'adjacent' | 'target' | 'attacker'
// Todo número de balance de las pasivas vive acá (nada hardcodeado en el motor).
const HERO_PASSIVE_FX = {
  aria:     [{ trigger: 'stat', cond: { k: 'numAdvantage' }, effect: 'atkMod', value: 0.15 }],
  thorin:   [{ trigger: 'stat', cond: { k: 'selfHpBelow', v: 0.5 }, effect: 'defMod', value: 0.30 }],
  lyra:     [{ trigger: 'attack', cond: { k: 'isSkill' }, effect: 'ignoreDef', value: 0.10 }],
  zara:     [{ trigger: 'attack', effect: 'applyStatus', type: 'atkDown', value: 0.20, dur: 2, scope: 'target' }],
  finn:     [{ trigger: 'stat', cond: { k: 'targetRanged' }, effect: 'atkMod', value: 0.20 }],
  elena:    [{ trigger: 'defend', cond: { k: 'attackerMelee' }, effect: 'dodge', chance: 0.15 }],
  viktor:   [{ trigger: 'stat', cond: { k: 'allyAdjacent' }, effect: 'defMod', value: 0.10, scope: 'adjacent' }],
  seraph:   [{ trigger: 'roundStart', effect: 'heal', value: 0.08, scope: 'self' }],
  shadow:   [{ trigger: 'attack', cond: { k: 'firstAttack' }, effect: 'dmgMult', value: 1.40 }],
  vex:      [{ trigger: 'attack', effect: 'extraHit', chance: 0.25 }],
  varok:    [{ trigger: 'stat', cond: { k: 'roundEq', v: 1 }, effect: 'atkMod', value: 0.25 }],
  morghal:  [
    { trigger: 'roundStart', effect: 'heal', value: 0.05, scope: 'self' },
    { trigger: 'defend', effect: 'applyStatus', type: 'atkDown', value: 0.05, dur: 2, scope: 'attacker' },
  ],
  azyra:    [
    { trigger: 'defend', effect: 'dodge', chance: 0.20 },
    { trigger: 'attack', effect: 'crit', chance: 0.10 },
  ],
  fenn:     [{ trigger: 'stat', effect: 'atkModPerRound', value: 0.08, cap: 0.40 }],
  kryx:     [
    { trigger: 'roundStart', cond: { k: 'roundMultiple', v: 3 }, effect: 'charge' },
    { trigger: 'attack', cond: [{ k: 'isSkill' }, { k: 'charged' }], effect: 'dmgMult', value: 1.60 },
  ],
  serafina: [{ trigger: 'roundStart', effect: 'applyStatus', type: 'shield', mode: 'pct', value: 0.15, dur: 1, scope: 'allies' }],
  gorr:     [{ trigger: 'attack', effect: 'applyStatus', type: 'stun', value: 1, dur: 1, chance: 0.20, scope: 'target' }],
  nyx:      [
    { trigger: 'attack', cond: { k: 'targetHpBelow', v: 0.15 }, effect: 'execute' },
    { trigger: 'attack', cond: { k: 'targetWounded' }, effect: 'dmgMult', value: 1.50 },
  ],
};

// F14: constantes de los estados con duración (combat/effects.js).
const COMBAT_FX = {
  statusTypes: ['stun', 'burn', 'poison', 'defDown', 'atkDown', 'shield', 'immune'],
  controlTypes: ['stun'],         // los que bloquea la inmunidad a control
  critMult: 1.5,                  // multiplicador de crítico
  dotMinDamage: 1,                // piso del daño por tick de burn/poison
  rangedValue: 'ranged',          // valor de enemy.range que cuenta como "a distancia"
};

// F15 (combate_sinergias): facción por héroe (usa ids de FACTIONS) y constantes de
// triángulo de clases, bonus por composición, apoyo del paladín y pronóstico.
// Exports separados de HEROES/COMBAT/COMBAT_FX para preservar R-ND8 y tests existentes.
const HERO_FACTIONS = {
  thorin: 'knights_of_dawn', viktor: 'knights_of_dawn', seraph: 'knights_of_dawn',
  serafina: 'knights_of_dawn', aria: 'knights_of_dawn',
  varok: 'iron_legion', gorr: 'iron_legion', kryx: 'iron_legion', morghal: 'iron_legion',
  shadow: 'shadow_merchants', vex: 'shadow_merchants', nyx: 'shadow_merchants',
  zara: 'shadow_merchants', azyra: 'shadow_merchants',
  finn: 'green_wardens', elena: 'green_wardens', lyra: 'green_wardens', fenn: 'green_wardens',
};

const COMBAT_SYNERGIES = {
  classTriangle: {
    beats: { warrior: 'ranger', ranger: 'mage', mage: 'warrior' },
    advantageTakenMult: 0.80,
  },
  compositionBonus: {
    sameClass:   { 2: 0.05, 3: 0.10, 4: 0.15, 5: 0.20 },
    sameFaction: { 2: 0.05, 3: 0.10, 4: 0.15, 5: 0.20 },
  },
  balancedBonus: {
    tanks: ['warrior', 'paladin'],
    damage: ['rogue', 'ranger', 'mage'],
    support: ['paladin'],
    minHeroes: 3,
    bonus: 0.08,
  },
  paladinSupport: {
    chance: 0.50,
    atkBonus: 0.15,
    dur: 2,
  },
  extraStatusTypes: ['atkUp'],
  forecast: {
    advantageMinRatio: 1.15,
    evenMinRatio: 0.85,
  },
};

module.exports = {
  SEASONS,
  SEASON_DURATION_MS,
  RESOURCES,
  CROPS,
  ANIMALS,
  BUILDINGS,
  TROOPS,
  TECH_BRANCHES,
  FACTIONS,
  LEVEL_XP_TABLE,
  QUALITY,
  STARTER_RESOURCES,
  VILLAGER_ROLES,
  VILLAGER_NAMES,
  VILLAGER_PROFESSION,
  VILLAGER_TRAITS,
  DAY_CYCLE,
  SIEGE_ABILITIES,
  SIEGE_CONFIG,
  ACHIEVEMENTS,
  SEASONAL_EVENTS,
  SEASONAL_EVENT_ROTATION,
  SEASONAL_EVENT_DURATION_MS,
  TOURNAMENTS,
  TOURNAMENT_ROTATION,
  TOURNAMENT_DURATION_MS,
  HERO_RARITIES,
  HEROES,
  HERO_ITEMS,
  WARP_STORMS,
  STORM_MEAN_GAP_MS,
  WAVE_CONFIG,
  WAVE_ENEMIES,
  HERO_SKILLS,
  CAMPAIGN,
  SWEEP,
  LOGIN_CALENDAR,
  SEASON_PASS,
  CODEX,
  SYSTEM_PLANETS,
  SYSTEM_UNLOCK_LEVEL,
  GALAXY_SYSTEMS,
  WARP_TURBULENCE_MULT,
  COMBAT,
  HERO_PASSIVE_FX,
  COMBAT_FX,
  HERO_FACTIONS,
  COMBAT_SYNERGIES,
};
