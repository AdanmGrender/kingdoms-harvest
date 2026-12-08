// F18 (aldeanos_oficio): bonus por oficio, rasgo, estrellas, XP e integración con idleService/gameTick.
const {
  BUILDINGS, VILLAGER_ROLES, VILLAGER_PROFESSION, VILLAGER_TRAITS,
} = require('../../shared/gameConfig');
const db = require('../src/config/database');
const { initTestDb, seedTestData } = require('./setup');
const {
  matchesProfession, villagerContribution, villagerBonusForBuilding, starsForXp,
} = require('../src/services/villagerBonus');
const villagerService = require('../src/services/villagerService');
const idleService = require('../src/services/idleService');

beforeAll(async () => {
  await initTestDb();
  await seedTestData();
});

async function freshPlayer(id) {
  await db('villagers').where('player_id', id).delete();
  await db('player_buildings').where('player_id', id).delete();
  await db('player_resources').where('player_id', id).delete();
  await db('players').where('telegram_id', id).delete();
  await db('players').insert({
    telegram_id: id, username: 'vil', first_name: 'Vil', display_name: 'Vil',
    level: 3, xp: 0, created_at: new Date().toISOString(),
  });
}

describe('F18 datos y lógica pura (R1, R3, R-ND2, R-ND8)', () => {
  test('VILLAGER_TRAITS tiene >=6 rasgos con lore sin emojis y VILLAGER_PROFESSION es válido', () => {
    const keys = Object.keys(VILLAGER_TRAITS);
    expect(keys.length).toBeGreaterThanOrEqual(6);
    for (const t of Object.values(VILLAGER_TRAITS)) {
      expect(typeof t.name).toBe('string');
      expect(typeof t.bonus).toBe('number');
      expect(typeof t.lore).toBe('string');
      expect(t.lore.length).toBeGreaterThan(10);
    }
    expect(VILLAGER_PROFESSION.baseOfficeBonus).toBe(0.10);
    expect(VILLAGER_PROFESSION.maxBuildingBonus).toBe(0.50);
  });

  test('sin aldeanos o con oficio equivocado/resting el multiplicador es exactamente 1.0', () => {
    const sawmill = { id: 10, building_id: 'sawmill' };
    expect(villagerBonusForBuilding(sawmill, [])).toBe(1.0);
    expect(villagerBonusForBuilding(sawmill, [
      { id: 1, role: 'farmer', trait: 'diligent', stars: 3, state: 'working', assigned_building_id: 10 },
    ])).toBe(1.0);
    expect(villagerBonusForBuilding(sawmill, [
      { id: 2, role: 'woodcutter', trait: 'diligent', stars: 2, state: 'resting', assigned_building_id: 10 },
    ])).toBe(1.0);
    expect(villagerBonusForBuilding(sawmill, [
      { id: 3, role: 'builder', trait: 'diligent', stars: 3, state: 'working', assigned_building_id: 10 },
    ])).toBe(1.0);
  });

  test('oficio correcto suma base + estrellas + rasgo y respeta tope maxBuildingBonus', () => {
    const sawmill = { id: 10, building_id: 'sawmill' };
    // 0 estrellas + apprentice (0%) = +10%
    expect(villagerBonusForBuilding(sawmill, [
      { id: 1, role: 'woodcutter', trait: 'apprentice', stars: 0, state: 'working', assigned_building_id: 10 },
    ])).toBeCloseTo(1.10);

    // 2 estrellas (+10%) + diligent (+5%) + base (+10%) = +25%
    expect(villagerBonusForBuilding(sawmill, [
      { id: 2, role: 'woodcutter', trait: 'diligent', stars: 2, state: 'working', assigned_building_id: 10 },
    ])).toBeCloseTo(1.25);

    // 3 aldeanos topean en +50% (1.50)
    expect(villagerBonusForBuilding(sawmill, [
      { id: 1, role: 'woodcutter', trait: 'diligent', stars: 3, state: 'working', assigned_building_id: 10 },
      { id: 2, role: 'woodcutter', trait: 'veteran', stars: 3, state: 'working', assigned_building_id: 10 },
      { id: 3, role: 'woodcutter', trait: 'diligent', stars: 3, state: 'working', assigned_building_id: 10 },
    ])).toBeCloseTo(1.50);
  });

  test('starsForXp sigue los umbrales configurados', () => {
    expect(starsForXp(0)).toBe(0);
    expect(starsForXp(99)).toBe(0);
    expect(starsForXp(100)).toBe(1);
    expect(starsForXp(300)).toBe(2);
    expect(starsForXp(600)).toBe(3);
    expect(starsForXp(9999)).toBe(3);
  });

  test('matchesProfession y villagerContribution toleran filas legacy sin trait/stars', () => {
    expect(matchesProfession({ role: 'miner' }, 'mine')).toBe(true);
    expect(matchesProfession({ role: 'miner' }, 'sawmill')).toBe(false);
    expect(villagerContribution({ role: 'miner', state: 'working', trait: null, stars: null }, 'mine')).toBeCloseTo(0.10);
  });
});

describe('F18 integración con villagerService e idleService (R2, R4, R5, R6, R7)', () => {
  test('spawnVillager asigna trait válido, stars=0 y xp=0; getVillagers enriquece metadatos', async () => {
    const P = 881801;
    await freshPlayer(P);
    await villagerService.spawnVillager(P, 'woodcutter');
    const list = await villagerService.getVillagers(P);
    expect(list).toHaveLength(1);
    expect(VILLAGER_TRAITS[list[0].trait]).toBeDefined();
    expect(list[0].stars).toBe(0);
    expect(list[0].xp).toBe(0);
    expect(list[0].traitName).toBe(VILLAGER_TRAITS[list[0].trait].name);
    expect(list[0].traitLore).toBe(VILLAGER_TRAITS[list[0].trait].lore);
    expect(list[0].officeBonusPct).toBe(0);
  });

  test('idleService.computeHourlyRates: idéntico sin aldeanos, +X% con oficio correcto, sin bonus con oficio equivocado', async () => {
    const P = 881802;
    await freshPlayer(P);
    const [{ id: sawmillId }] = await db('player_buildings').insert({
      player_id: P, building_id: 'sawmill', level: 1, is_building: false,
    }).returning('id');

    const baseWood = BUILDINGS.sawmill.produces.wood; // 10/h
    const ratesNoVillager = await idleService.computeHourlyRates(P);
    expect(ratesNoVillager.wood).toBeCloseTo(baseWood);

    // Asignar un farmer (oficio equivocado para sawmill) → sigue en 1.0
    const [{ id: wrongId }] = await db('villagers').insert({
      player_id: P, name: 'Kastor', role: 'farmer', trait: 'diligent', stars: 2, xp: 300,
      state: 'working', assigned_building_id: sawmillId, hunger: 100, happiness: 100, age: 25,
    }).returning('id');
    const ratesWrong = await idleService.computeHourlyRates(P);
    expect(ratesWrong.wood).toBeCloseTo(baseWood);

    // Cambiar a woodcutter (oficio correcto): +10% base +10% (2★) +5% (diligent) = +25%
    await db('villagers').where('id', wrongId).update({ role: 'woodcutter' });
    const ratesRight = await idleService.computeHourlyRates(P);
    expect(ratesRight.wood).toBeCloseTo(baseWood * 1.25);

    const enriched = await villagerService.getVillagers(P);
    expect(enriched[0].officeBonusPct).toBe(25);
  });

  test('simulateTick suma XP y sube estrellas cuando trabaja en edificio compatible', async () => {
    const P = 881803;
    await freshPlayer(P);
    const [{ id: mineId }] = await db('player_buildings').insert({
      player_id: P, building_id: 'mine', level: 1, is_building: false,
    }).returning('id');
    const [{ id: vId }] = await db('villagers').insert({
      player_id: P, name: 'Torvin', role: 'miner', trait: 'stoic', stars: 0, xp: 90,
      state: 'working', assigned_building_id: mineId, hunger: 90, happiness: 90, age: 30,
    }).returning('id');

    await villagerService.simulateTick(P);
    const after = await db('villagers').where('id', vId).first();
    expect(after.xp).toBe(100);
    expect(after.stars).toBe(1);
  });
});
