# Design — `combate_sinergias` (feature 15)

## 1. Resumen de arquitectura

F15 completa el núcleo estratégico del motor de combate v2 antes de activar `COMBAT.engineVersion = 2`. Toda la lógica pura vive en un módulo nuevo (`server/src/services/combat/synergies.js`) consumido tanto por el motor/builder de combate como por el endpoint de pronóstico, garantizando **una única fuente de verdad** entre lo que se predice antes de entrar y lo que se aplica durante el combate.

## 2. Datos nuevos en `shared/gameConfig.js` (R-ND8)

Para respetar `heroPassives.test.js` (que fija `Object.keys(COMBAT)` y `Object.keys(HEROES[id])`), los datos nuevos se exportan como dos constantes independientes:

```js
const HERO_FACTIONS = {
  // Cruzada del Alba (knights_of_dawn)
  thorin: 'knights_of_dawn', viktor: 'knights_of_dawn', seraph: 'knights_of_dawn',
  serafina: 'knights_of_dawn', aria: 'knights_of_dawn',
  // Legión de Hierro (iron_legion)
  varok: 'iron_legion', gorr: 'iron_legion', kryx: 'iron_legion', morghal: 'iron_legion',
  // Sindicato de la Sombra (shadow_merchants)
  shadow: 'shadow_merchants', vex: 'shadow_merchants', nyx: 'shadow_merchants',
  zara: 'shadow_merchants', azyra: 'shadow_merchants',
  // Custodios del Páramo (green_wardens)
  finn: 'green_wardens', elena: 'green_wardens', lyra: 'green_wardens', fenn: 'green_wardens',
};

const COMBAT_SYNERGIES = {
  classTriangle: {
    beats: { warrior: 'ranger', ranger: 'mage', mage: 'warrior' },
    advantageTakenMult: 0.80, // −20% daño recibido cuando el defensor vence al atacante
  },
  compositionBonus: {
    // Umbrales por cantidad de héroes de la misma clase o misma facción
    sameClass:   { 2: 0.05, 3: 0.10, 4: 0.15, 5: 0.20 },
    sameFaction: { 2: 0.05, 3: 0.10, 4: 0.15, 5: 0.20 },
  },
  balancedBonus: {
    // Al menos 1 tanque + 1 daño + 1 apoyo
    tanks: ['warrior', 'paladin'],
    damage: ['rogue', 'ranger', 'mage'],
    support: ['paladin'],
    minHeroes: 3,
    bonus: 0.08, // +8% HP, ATK, DEF
  },
  paladinSupport: {
    chance: 0.50,  // 50% por aliado vivo al activar skill 'shield'
    atkBonus: 0.15, // +15% ATK
    dur: 2,        // 2 rondas
  },
  forecast: {
    advantageMinRatio: 1.15, // >= 1.15 → 'ventaja'
    evenMinRatio: 0.85,      // [0.85, 1.15) → 'parejo'; < 0.85 → 'desventaja'
  },
};
```

Regla de acumulación de composición: se evalúa el mayor bonus de `sameClass`, el mayor de `sameFaction` y `balancedBonus` (si aplica); se toma `max` entre ellos (sin sumar con el bonus global de `FACTIONS` fuera de combate) y se aplica a `hp`, `maxHp`, `atk` y `def` de los héroes con `heroId != null`.

## 3. Archivos creados y modificados

### Nuevos
- `server/src/services/combat/synergies.js`: funciones puras:
  - `classDamageMult(attackerClass, defenderClass)` → `0.80` o `1.0`
  - `computeComposition(heroes)` → `{ mult: { hp, atk, def }, activeBonuses: [{ kind, key, count, bonus }] }`
  - `applyCompositionToHeroes(heroes, comp)` → muta stats de héroes reales (`heroId != null`)
  - `computeForecast(heroes, node, codexMult)` → `{ nodeId, verdict, powerRatio, classAdvantage, activeBonuses, enemyClasses }`
- `server/tests/combatSynergies.test.js`: matriz del triángulo, umbrales de composición, buff del paladín (determinismo + expiración), coherencia pronóstico↔combate, embudo v2 intacto.
- `server/tests/campaignForecastRoute.test.js`: tests HTTP de `GET /api/campaign/forecast/:nodeId`.
- `client/src/tests/campaignForecast.test.jsx`: tests Vitest del chip de pronóstico en `OperationsMap`.

### Modificados (enganches mínimos)
- `shared/gameConfig.js`: agregar `HERO_FACTIONS`, `COMBAT_SYNERGIES` y sus exports (sin tocar literales existentes).
- `server/src/services/combat/effects.js`: reconocer estado `atkUp` en `attackMods` (`mul *= (1 + status.value)`) y exponer helper `applyPaladinSupport(caster)` invocado desde `engine.js` cuando `sk.type === 'shield'`.
- `server/src/services/combat/engine.js`:
  - Multiplicar daño de ataques/skills de héroe por `classDamageMult(hero.class, target.class)`.
  - Multiplicar daño entrante de enemigo por `classDamageMult(enemy.class, targetHero.class)`.
  - Llamar `fx.applyPaladinSupport(hero)` en la rama `sk.type === 'shield'`.
- `server/src/services/campaignService.js`:
  - En `_buildCombatState` (solo rama v2): copiar `e.class` si existe, calcular `computeComposition(state.heroes)`, aplicar multiplicadores y adjuntar `synergies: comp` al estado.
  - Nuevo método `getForecast(playerId, nodeId)` usando `computeForecast`.
- `server/src/routes/campaignRoutes.js`: nueva ruta `GET /forecast/:nodeId` con `telegramAuth` y validación de `nodeId`.
- `client/src/store/gameStore.js`: estado `campaignForecasts: {}` y acción `loadForecast(nodeId)`.
- `client/src/components/campaign/OperationsMap.jsx`: chip compacto (`Ventaja` / `Parejo` / `Desventaja`) en el nodo de combate disponible usando tokens `kh-macula` / `kh-brass` / `kh-seal`.

## 4. Alternativas descartadas

1. **Agregar `classTriangle` y `compositionBonus` dentro de `COMBAT` y `faction` dentro de `HEROES[id]`:** descartado porque `server/tests/heroPassives.test.js` fija exactamente las claves de `COMBAT` y `HEROES[id]` (violaría R-ND6 y R-ND8). Usar exports dedicados (`COMBAT_SYNERGIES`, `HERO_FACTIONS`) sigue el mismo patrón que F14 (`HERO_PASSIVE_FX`, `COMBAT_FX`).
2. **Simular el combate completo en `GET /api/campaign/forecast/:nodeId`:** descartado por costo de CPU y varianza por semilla; un cálculo determinista de poder efectivo (`Σ(hero.atk * rounds * triangleMult)` vs `Σ(enemy.hp)` y supervivencia) con exactamente los mismos multiplicadores de `synergies.js` es O(n), instantáneo y transparente para el jugador.
3. **Activar `COMBAT.engineVersion = 2` dentro de F15:** descartado por R-ND3; la activación va en un commit dedicado posterior una vez cerrado F15.

## 5. Decisiones para el owner (defaults propuestos)

- **D1 (Acumulación de composición):** se toma el **máximo** entre misma clase, misma facción y equipo balanceado (no se suman entre sí) para evitar escalado explosivo.
- **D2 (Paladín `atkUp`):** 50% de probabilidad por aliado vivo, +15% ATK por 2 rondas.
- **D3 (Umbrales de pronóstico):** `powerRatio >= 1.15` → `ventaja`, `[0.85, 1.15)` → `parejo`, `< 0.85` → `desventaja`.
