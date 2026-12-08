// F15 (combate_sinergias): triángulo de clases, composición, apoyo del paladín, pronóstico y R-ND.
const {
  HEROES, HERO_SKILLS, FACTIONS, CAMPAIGN, COMBAT, COMBAT_FX, HERO_FACTIONS, COMBAT_SYNERGIES,
} = require('../../shared/gameConfig');
const db = require('../src/config/database');
const { initTestDb, seedTestData } = require('./setup');
const campaignService = require('../src/services/campaignService');
const { simulateRoundV2 } = require('../src/services/combat/engine');
const {
  classDamageMult, computeComposition, applyCompositionToHeroes, computeForecast,
} = require('../src/services/combat/synergies');

beforeAll(async () => { await initTestDb(); await seedTestData(); });

async function withEngine(v, fn) {
  const prev = COMBAT.engineVersion;
  COMBAT.engineVersion = v;
  try { return await fn(); } finally { COMBAT.engineVersion = prev; }
}

async function freshPlayerWithSquad(id, heroIds = []) {
  await db('players').where('telegram_id', id).delete();
  await db('player_campaign_progress').where('player_id', id).delete();
  await db('player_heroes').where('player_id', id).delete();
  await db('player_squads').where('player_id', id).delete();
  await db('players').insert({
    telegram_id: id, username: 'syn', first_name: 'Syn', display_name: 'Syn',
    level: 5, xp: 0, created_at: new Date().toISOString(),
  });
  for (let i = 0; i < heroIds.length; i++) {
    const [{ id: heroDbId }] = await db('player_heroes').insert({
      player_id: id, hero_id: heroIds[i], level: 1, xp: 0,
      equipment: '{"weapon":null,"armor":null,"accessory":null}',
      obtained_at: new Date().toISOString(),
    }).returning('id');
    await db('player_squads').insert({ player_id: id, slot: i + 1, hero_db_id: heroDbId });
  }
}

describe('F15 datos e invariantes R-ND', () => {
  test('R3 + R-ND8: HERO_FACTIONS cubre los 18 héroes con facciones válidas y sin tocar COMBAT/COMBAT_FX', () => {
    expect(Object.keys(HERO_FACTIONS).sort()).toEqual(Object.keys(HEROES).sort());
    const validFactions = new Set(Object.keys(FACTIONS));
    for (const fac of Object.values(HERO_FACTIONS)) {
      expect(validFactions.has(fac)).toBe(true);
    }
    expect(COMBAT.engineVersion).toBe(2);
    expect(Object.keys(COMBAT).sort()).toEqual(['defK', 'engineVersion', 'threat']);
    expect(COMBAT_FX.statusTypes).toEqual(['stun', 'burn', 'poison', 'defDown', 'atkDown', 'shield', 'immune']);
  });
});

describe('F15 triángulo de clases (R1, R2)', () => {
  test('matriz completa 6×6: warrior>ranger>mage>warrior (−20% daño recibido), resto neutral', () => {
    const classes = ['warrior', 'ranger', 'mage', 'paladin', 'rogue', undefined];
    const advantaged = new Set(['ranger->warrior', 'mage->ranger', 'warrior->mage']);
    for (const atk of classes) {
      for (const def of classes) {
        const expected = advantaged.has(`${atk}->${def}`) ? 0.80 : 1.0;
        expect(classDamageMult(atk, def)).toBe(expected);
      }
    }
  });

  test('simulateRoundV2 aplica ×0.80 cuando el defensor vence al atacante y ×1.0 si falta enemy.class', () => {
    const baseHero = {
      slot: 1, heroId: null, class: 'warrior', name: 'G', atk: 100, hp: 500, maxHp: 500,
      def: 0, spd: 10, energy: 0, energyMax: 100, skill: HERO_SKILLS.warrior, alive: true,
    };
    const mkState = (enemyClass) => ({
      engine: 2, round: 0, maxRounds: 8, isBoss: false, shield: 0, seed: 7, rng: 7,
      heroes: [{ ...baseHero }],
      enemies: [{ id: 'e0', hp: 500, maxHp: 500, dps: 100, def: 0, spd: 5, ...(enemyClass ? { class: enemyClass } : {}) }],
      enemy: { hp: 500, maxHp: 500, dps: 100 },
      events: [], eventsVersion: 1, log: [],
    });

    // warrior vs ranger: ranger tiene desventaja al atacar a warrior (warrior recibe 80)
    const vsRanger = simulateRoundV2(mkState('ranger'), { type: 'advance' }).state;
    expect(vsRanger.heroes[0].hp).toBe(500 - 80);
    expect(vsRanger.enemies[0].hp).toBe(500 - 100);

    // warrior vs mage: mage vence a warrior (mage recibe 80; warrior recibe 100)
    const vsMage = simulateRoundV2(mkState('mage'), { type: 'advance' }).state;
    expect(vsMage.enemies[0].hp).toBe(500 - 80);
    expect(vsMage.heroes[0].hp).toBe(500 - 100);

    // sin enemy.class → neutral 1.0
    const vsNone = simulateRoundV2(mkState(null), { type: 'advance' }).state;
    expect(vsNone.enemies[0].hp).toBe(500 - 100);
    expect(vsNone.heroes[0].hp).toBe(500 - 100);
  });

  test('R-ND8: mutar COMBAT_SYNERGIES.classTriangle.advantageTakenMult cambia el daño en engine', () => {
    const prev = COMBAT_SYNERGIES.classTriangle.advantageTakenMult;
    COMBAT_SYNERGIES.classTriangle.advantageTakenMult = 0.50;
    try {
      const s = {
        engine: 2, round: 0, maxRounds: 8, isBoss: false, shield: 0, seed: 1, rng: 1,
        heroes: [{ slot: 1, heroId: null, class: 'warrior', name: 'G', atk: 100, hp: 500, maxHp: 500,
          def: 0, spd: 10, energy: 0, energyMax: 100, skill: HERO_SKILLS.warrior, alive: true }],
        enemies: [{ id: 'e0', hp: 500, maxHp: 500, dps: 100, def: 0, spd: 5, class: 'mage' }],
        enemy: { hp: 500, maxHp: 500, dps: 100 }, events: [], eventsVersion: 1, log: [],
      };
      const out = simulateRoundV2(s, { type: 'advance' }).state;
      expect(out.enemies[0].hp).toBe(450);
    } finally {
      COMBAT_SYNERGIES.classTriangle.advantageTakenMult = prev;
    }
  });
});

describe('F15 bonus por composición y facción (R4, R5)', () => {
  const mkH = (id, slot = 1) => ({
    slot, heroId: id, class: HEROES[id].class, atk: 100, hp: 100, maxHp: 100, def: 100,
  });

  test('guarnición sola y 1 héroe dan multiplicador 1.0 sin bonos', () => {
    expect(computeComposition([{ slot: 1, heroId: null, class: 'warrior' }]).mult).toEqual({ hp: 1, atk: 1, def: 1 });
    expect(computeComposition([mkH('aria', 1)]).mult).toEqual({ hp: 1, atk: 1, def: 1 });
  });

  test('umbrales 2/3/4/5 misma clase dan +5/+10/+15/+20%', () => {
    const warriors = ['aria', 'thorin', 'varok', 'morghal', 'gorr'];
    expect(computeComposition(warriors.slice(0, 2).map((id, i) => mkH(id, i + 1))).mult.atk).toBeCloseTo(1.05);
    expect(computeComposition(warriors.slice(0, 3).map((id, i) => mkH(id, i + 1))).mult.atk).toBeCloseTo(1.10);
    expect(computeComposition(warriors.slice(0, 4).map((id, i) => mkH(id, i + 1))).mult.atk).toBeCloseTo(1.15);
    expect(computeComposition(warriors.slice(0, 5).map((id, i) => mkH(id, i + 1))).mult.atk).toBeCloseTo(1.20);
  });

  test('misma facción (3 Custodios del Páramo de clases distintas) da +10%', () => {
    // finn (ranger), lyra (mage), fenn (rogue) → todos green_wardens, clases distintas
    const comp = computeComposition([mkH('finn', 1), mkH('lyra', 2), mkH('fenn', 3)]);
    expect(comp.mult.atk).toBeCloseTo(1.10);
    expect(comp.activeBonuses[0]).toMatchObject({ kind: 'sameFaction', key: 'green_wardens', count: 3, bonus: 0.10 });
  });

  test('equipo balanceado (tanque + daño + apoyo sin 3+ iguales) da +8%', () => {
    // viktor (paladin, knights_of_dawn), varok (warrior, iron_legion), finn (ranger, green_wardens)
    const comp = computeComposition([mkH('viktor', 1), mkH('varok', 2), mkH('finn', 3)]);
    expect(comp.mult.atk).toBeCloseTo(1.08);
    expect(comp.activeBonuses[0]).toMatchObject({ kind: 'balanced', bonus: 0.08 });
  });

  test('applyCompositionToHeroes escala héroes reales e ignora guarnición', () => {
    const heroes = [mkH('aria', 1), mkH('thorin', 2), { slot: 3, heroId: null, class: 'warrior', atk: 60, hp: 200, maxHp: 200, def: 0 }];
    const comp = computeComposition(heroes);
    applyCompositionToHeroes(heroes, comp);
    expect(heroes[0].atk).toBe(105);
    expect(heroes[2].atk).toBe(60);
  });

  test('R5 + R9: _buildCombatState (v2) aplica composición y coincide con getForecast; v1 no acredita bonos inactivos', async () => {
    const P = 881501;
    await freshPlayerWithSquad(P, ['finn', 'lyra', 'fenn']); // 3 green_wardens → +10%
    const node = CAMPAIGN.find((n) => n.id === 'a1n3');
    const forecastV1 = await withEngine(1, () => campaignService.getForecast(P, 'a1n3'));
    expect(forecastV1.activeBonuses).toEqual([]);
    const [forecastV2, state] = await withEngine(2, () => Promise.all([
      campaignService.getForecast(P, 'a1n3'),
      campaignService._buildCombatState(P, node),
    ]));
    expect(state.synergies.activeBonuses).toEqual(forecastV2.activeBonuses);
    expect(state.synergies.mult.atk).toBeCloseTo(1.10);
  });
});

describe('F15 apoyo del paladín (R6, R7, R-ND7)', () => {
  test('paladín real al tirar shield aplica atkUp determinista, aumenta daño y expira tras dur rondas', () => {
    const mkPaladinState = (seed) => ({
      engine: 2, round: 0, maxRounds: 8, isBoss: false, shield: 0, seed, rng: seed,
      heroes: [
        { slot: 1, heroId: 'viktor', class: 'paladin', name: 'Viktor', atk: 100, hp: 500, maxHp: 500,
          def: 0, spd: 10, energy: 100, energyMax: 100, skill: HERO_SKILLS.paladin, alive: true },
        { slot: 2, heroId: 'finn', class: 'ranger', name: 'Finn', atk: 100, hp: 500, maxHp: 500,
          def: 0, spd: 12, energy: 0, energyMax: 100, skill: HERO_SKILLS.ranger, alive: true },
      ],
      enemies: [{ id: 'e0', hp: 5000, maxHp: 5000, dps: 10, def: 0, spd: 5 }],
      enemy: { hp: 5000, maxHp: 5000, dps: 10 }, events: [], eventsVersion: 1, log: [],
    });

    // Buscar una semilla determinista donde h2 (Finn) reciba atkUp
    let winningSeed = null;
    for (let seed = 1; seed <= 50; seed++) {
      const r = simulateRoundV2(mkPaladinState(seed), { type: 'skill', slot: 1 }).state;
      if (r.events.some((e) => e.kind === 'status' && e.status === 'atkUp' && e.target === 'h2')) {
        winningSeed = seed;
        break;
      }
    }
    expect(winningSeed).not.toBeNull();

    // Determinismo (R-ND7): misma semilla => idéntico estado y eventos
    const runA = simulateRoundV2(mkPaladinState(winningSeed), { type: 'skill', slot: 1 }).state;
    const runB = simulateRoundV2(mkPaladinState(winningSeed), { type: 'skill', slot: 1 }).state;
    expect(runA).toEqual(runB);

    // En ronda 1 Finn pega con +15% ATK = 115
    const finnHitR1 = runA.events.find((e) => e.round === 1 && e.actor === 'h2' && e.kind === 'hit');
    expect(finnHitR1.value).toBe(115);

    // Ronda 2: todavía tiene atkUp (dur=1 al empezar R2, expira al terminar R2)
    const runR2 = simulateRoundV2(runA, { type: 'advance' }).state;
    const finnHitR2 = runR2.events.find((e) => e.round === 2 && e.actor === 'h2' && e.kind === 'hit');
    expect(finnHitR2.value).toBe(115);
    expect(runR2.events.some((e) => e.round === 2 && e.kind === 'status' && e.status === 'atkUp' && e.op === 'expire' && e.target === 'h2')).toBe(true);

    // Ronda 3: ya expiró → vuelve a 100
    const runR3 = simulateRoundV2(runR2, { type: 'advance' }).state;
    const finnHitR3 = runR3.events.find((e) => e.round === 3 && e.actor === 'h2' && e.kind === 'hit');
    expect(finnHitR3.value).toBe(100);
  });
});

describe('F15 pronóstico puro (R9)', () => {
  test('computeForecast clasifica ventaja / parejo / desventaja según powerRatio', () => {
    const hero = [{ slot: 1, heroId: 'aria', class: 'warrior', atk: 100, hp: 500, maxHp: 500, def: 10 }];
    expect(computeForecast(hero, { id: 't1', maxRounds: 8, enemy: { hp: 300, dps: 10 } }).verdict).toBe('ventaja');
    expect(computeForecast(hero, { id: 't2', maxRounds: 8, enemy: { hp: 800, dps: 10 } }).verdict).toBe('parejo');
    expect(computeForecast(hero, { id: 't3', maxRounds: 8, enemy: { hp: 5000, dps: 200 } }).verdict).toBe('desventaja');
  });
});
