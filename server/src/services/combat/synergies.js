// Sinergias de combate v2 (F15): triángulo de clases, bonus por composición/facción
// y pronóstico previo al combate. PURO: sin DB, sin I/O, sin azar.
// Todos los números de balance viven en shared/gameConfig.js (COMBAT_SYNERGIES, HERO_FACTIONS).
const { COMBAT_SYNERGIES, HERO_FACTIONS } = require('../../../../shared/gameConfig');

// Multiplicador de daño recibido por `defenderClass` frente a `attackerClass`.
// Si el defensor vence al atacante en el triángulo, recibe advantageTakenMult (0.80); si no, 1.0.
function classDamageMult(attackerClass, defenderClass) {
  if (!attackerClass || !defenderClass) return 1.0;
  const tri = COMBAT_SYNERGIES.classTriangle;
  if (tri.beats[defenderClass] === attackerClass) return tri.advantageTakenMult;
  return 1.0;
}

function thresholdBonus(table, count) {
  let best = 0;
  for (const [k, v] of Object.entries(table)) {
    if (count >= Number(k) && v > best) best = v;
  }
  return best;
}

// Calcula el bonus de composición para una lista de héroes (excluye guarnición: heroId == null).
// Aplica el mayor entre: misma clase, misma facción o equipo balanceado (no se suman entre sí).
function computeComposition(heroes) {
  const real = (Array.isArray(heroes) ? heroes : []).filter((h) => h && h.heroId != null);
  if (real.length === 0) {
    return { mult: { hp: 1, atk: 1, def: 1 }, activeBonuses: [] };
  }

  const classCounts = {};
  const factionCounts = {};
  for (const h of real) {
    if (h.class) classCounts[h.class] = (classCounts[h.class] || 0) + 1;
    const fac = HERO_FACTIONS[h.heroId];
    if (fac) factionCounts[fac] = (factionCounts[fac] || 0) + 1;
  }

  const candidates = [];
  for (const [cls, count] of Object.entries(classCounts)) {
    const bonus = thresholdBonus(COMBAT_SYNERGIES.compositionBonus.sameClass, count);
    if (bonus > 0) candidates.push({ kind: 'sameClass', key: cls, count, bonus });
  }
  for (const [fac, count] of Object.entries(factionCounts)) {
    const bonus = thresholdBonus(COMBAT_SYNERGIES.compositionBonus.sameFaction, count);
    if (bonus > 0) candidates.push({ kind: 'sameFaction', key: fac, count, bonus });
  }

  const bal = COMBAT_SYNERGIES.balancedBonus;
  if (real.length >= bal.minHeroes) {
    const classes = real.map((h) => h.class);
    const hasTank = classes.some((c) => bal.tanks.includes(c));
    const hasDamage = classes.some((c) => bal.damage.includes(c));
    const hasSupport = classes.some((c) => bal.support.includes(c));
    if (hasTank && hasDamage && hasSupport) {
      candidates.push({ kind: 'balanced', key: 'balanced', count: real.length, bonus: bal.bonus });
    }
  }

  if (candidates.length === 0) {
    return { mult: { hp: 1, atk: 1, def: 1 }, activeBonuses: [] };
  }

  let best = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    if (candidates[i].bonus > best.bonus) best = candidates[i];
  }
  const m = 1 + best.bonus;
  return {
    mult: { hp: m, atk: m, def: m },
    activeBonuses: [best],
  };
}

// Aplica multiplicadores de HP/ATK al estado inicial; `def` se aplica dinámicamente en effects.js#incoming
// para preservar el `def` base de computeStats en el snapshot inicial del héroe.
function applyCompositionToHeroes(heroes, comp) {
  if (!comp || !comp.mult) return;
  const { hp, atk } = comp.mult;
  if (hp === 1 && atk === 1) return;
  for (const h of heroes) {
    if (h.heroId == null) continue;
    h.atk = Math.round(h.atk * atk);
    h.hp = Math.round(h.hp * hp);
    h.maxHp = Math.round((h.maxHp ?? h.hp) * hp);
  }
}

// Pronóstico previo al combate usando las mismas reglas puras que el motor activo.
function computeForecast(heroes, node, opts = {}) {
  const applySynergies = opts.applySynergies !== false;
  const comp = applySynergies ? computeComposition(heroes) : { mult: { hp: 1, atk: 1, def: 1 }, activeBonuses: [] };
  const src = Array.isArray(node.enemies) && node.enemies.length > 0 ? node.enemies : [node.enemy];
  const enemyClasses = src.map((e) => e.class || null);
  const mainEnemyClass = enemyClasses[0] || null;
  const maxRounds = node.maxRounds || 8;

  let totalHeroAtk = 0;
  let totalHeroHp = 0;
  let incomingMultSum = 0;
  let outgoingMultSum = 0;
  let realOrAny = 0;

  for (const h of heroes) {
    const isReal = h.heroId != null;
    const effAtk = isReal ? Math.round(h.atk * comp.mult.atk) : h.atk;
    const effHp = isReal ? Math.round(h.hp * comp.mult.hp) : h.hp;
    const outMult = applySynergies ? classDamageMult(h.class, mainEnemyClass) : 1;
    const inMult = applySynergies ? classDamageMult(mainEnemyClass, h.class) : 1;
    totalHeroAtk += effAtk * outMult;
    totalHeroHp += effHp;
    outgoingMultSum += outMult;
    incomingMultSum += inMult;
    realOrAny += 1;
  }

  const totalEnemyHp = src.reduce((acc, e) => acc + (e.hp || 0), 0);
  const totalEnemyDps = src.reduce((acc, e) => acc + (e.dps || 0), 0);
  const avgInMult = realOrAny > 0 ? incomingMultSum / realOrAny : 1;
  const avgOutMult = realOrAny > 0 ? outgoingMultSum / realOrAny : 1;

  const offenseRatio = totalEnemyHp > 0 ? (totalHeroAtk * maxRounds) / totalEnemyHp : 2;
  const roundsToKill = totalHeroAtk > 0 ? Math.min(maxRounds, totalEnemyHp / totalHeroAtk) : maxRounds;
  const expectedDamageTaken = totalEnemyDps * avgInMult * roundsToKill;
  const survivalRatio = expectedDamageTaken > 0 ? totalHeroHp / expectedDamageTaken : 2;

  const powerRatio = Math.round(Math.min(offenseRatio, survivalRatio) * 100) / 100;
  const { advantageMinRatio, evenMinRatio } = COMBAT_SYNERGIES.forecast;
  let verdict = 'desventaja';
  if (powerRatio >= advantageMinRatio) verdict = 'ventaja';
  else if (powerRatio >= evenMinRatio) verdict = 'parejo';

  let classAdvantage = 'neutral';
  if (avgInMult < 1 && avgOutMult >= 1) classAdvantage = 'ventaja';
  else if (avgOutMult < 1 && avgInMult >= 1) classAdvantage = 'desventaja';

  return {
    nodeId: node.id,
    verdict,
    powerRatio,
    classAdvantage,
    activeBonuses: comp.activeBonuses,
    enemyClasses: enemyClasses.filter(Boolean),
  };
}

module.exports = {
  classDamageMult,
  computeComposition,
  applyCompositionToHeroes,
  computeForecast,
};
