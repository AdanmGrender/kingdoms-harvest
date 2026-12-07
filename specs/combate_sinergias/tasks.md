# Tasks — `combate_sinergias` (feature 15)

- [x] T1 — Agregar `HERO_FACTIONS` y `COMBAT_SYNERGIES` en `shared/gameConfig.js` y exportarlos sin modificar literales existentes (`COMBAT`, `HEROES`, `FACTIONS`). Cubre: R-ND1, R-ND3, R-ND8, R1, R3.
  Evidencia: `shared/gameConfig.js` exporta `HERO_FACTIONS` (18 héroes → 5 facciones válidas) y `COMBAT_SYNERGIES` (`classTriangle`, `compositionBonus`, `balancedBonus`, `paladinSupport`, `forecast`, `extraStatusTypes: ['atkUp']`); `COMBAT.engineVersion === 1` y `COMBAT_FX.statusTypes` sin cambios (`combatSynergies.test.js` verde).
- [x] T2 — Crear `server/src/services/combat/synergies.js` con `classDamageMult`, `computeComposition`, `applyCompositionToHeroes` y `computeForecast`. Cubre: R1, R4, R9.
  Evidencia: módulo puro `server/src/services/combat/synergies.js` sin DB ni `Math.random`; verificado en `combatSynergies.test.js` (matriz 6×6, umbrales 2/3/4/5 clase/facción, equipo balanceado, guarnición excluida y pronóstico).
- [x] T3 — Enganchar `atkUp` y `applyPaladinSupport` en `server/src/services/combat/effects.js` usando `createRng(state)` (sin `Math.random`). Cubre: R-ND7, R6, R7.
  Evidencia: `effects.js` suma `atkUp` en `attackMods`, aplica `s.synergies.mult.def` en `incoming` (sin mutar `h.def` base) y dispara `applyPaladinSupport` con `rng.float()`; determinismo y expiración verificados en `combatSynergies.test.js`.
- [x] T4 — Enganchar `classDamageMult` y `applyPaladinSupport` en `server/src/services/combat/engine.js` (sin tocar `campaignSim.js`). Cubre: R-ND2, R2, R6.
  Evidencia: `engine.js` aplica `classDamageMult` en ataques normales, habilidades y golpes enemigos, y dispara `fx.applyPaladinSupport(hero)` en skills `shield`; `git diff origin/feat/art-direction-b -- server/src/services/campaignSim.js` vacío.
- [x] T5 — Enganchar `computeComposition` y `e.class` en `_buildCombatState` (solo rama v2) y agregar `getForecast(playerId, nodeId)` en `server/src/services/campaignService.js`. Cubre: R-ND4, R5, R9.
  Evidencia: `_buildCombatState` calcula `state.synergies` y aplica multiplicadores en rama v2; `getForecast` reutiliza `computeForecast`; coherencia verificada en `combatSynergies.test.js` y `campaignServiceV2.test.js`.
- [x] T6 — Agregar ruta `GET /api/campaign/forecast/:nodeId` con `telegramAuth` y validación de `nodeId` en `server/src/routes/campaignRoutes.js`. Cubre: R8.
  Evidencia: `campaignForecastRoute.test.js` verifica 401 sin auth, 200 con contrato completo para `a1n3` y 400 para nodo inexistente o `manage` (`a1n1`).
- [x] T7 — Agregar `campaignForecasts` / `loadForecast` en `client/src/store/gameStore.js` y chip de pronóstico en `client/src/components/campaign/OperationsMap.jsx` (tokens `kh-*`, sin emojis ni gradientes). Cubre: R-ND9, R-ND10, R10.
  Evidencia: chip `Ventaja` / `Parejo` / `Desventaja` en `OperationsMap.jsx` con paleta `KH.*` y `data-testid="forecast-chip-<id>"`; solo se tocaron `gameStore.js`, `OperationsMap.jsx` y `campaignForecast.test.jsx`.
- [x] T8 — Crear `server/tests/combatSynergies.test.js` y `server/tests/campaignForecastRoute.test.js` (matriz triángulo, composición, buff paladín determinista, coherencia pronóstico↔combate, embudo v2, rutas HTTP). Cubre: R-ND6, R1–R9.
  Evidencia: 2 suites nuevas añadidas (`??` en `git status`), 0 tests existentes modificados ni borrados.
- [x] T9 — Crear `client/src/tests/campaignForecast.test.jsx` verificando los 3 veredictos y degradación sin errores. Cubre: R10.
  Evidencia: `client/src/tests/campaignForecast.test.jsx` (5 tests verdes cubriendo `loadForecast`, 3 veredictos sin gradientes y degradación sin pronóstico).
- [x] T10 — Verificar suites completas (`cd server && npx jest --runInBand --forceExit`, `cd client && npx vitest run`, `cd client && npx vite build`) y reglas R-ND1…R-ND10 sin tocar tests existentes. Cubre: R-ND1–R-ND10.
  Evidencia: Jest `35/35 suites, 560/560 tests PASS`; Vitest `35/35 files, 1178/1178 tests PASS`; `vite build` verde (21.48s); `Math.random` en `server/src/services/combat/`: ninguno; sin migraciones ni cambios en `campaignSim.js`.
