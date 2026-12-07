# Tasks — `combate_sinergias` (feature 15)

- [ ] T1 — Agregar `HERO_FACTIONS` y `COMBAT_SYNERGIES` en `shared/gameConfig.js` y exportarlos sin modificar literales existentes (`COMBAT`, `HEROES`, `FACTIONS`). Cubre: R-ND1, R-ND3, R-ND8, R1, R3.
- [ ] T2 — Crear `server/src/services/combat/synergies.js` con `classDamageMult`, `computeComposition`, `applyCompositionToHeroes` y `computeForecast`. Cubre: R1, R4, R9.
- [ ] T3 — Enganchar `atkUp` y `applyPaladinSupport` en `server/src/services/combat/effects.js` usando `createRng(state)` (sin `Math.random`). Cubre: R-ND7, R6, R7.
- [ ] T4 — Enganchar `classDamageMult` y `applyPaladinSupport` en `server/src/services/combat/engine.js` (sin tocar `campaignSim.js`). Cubre: R-ND2, R2, R6.
- [ ] T5 — Enganchar `computeComposition` y `e.class` en `_buildCombatState` (solo rama v2) y agregar `getForecast(playerId, nodeId)` en `server/src/services/campaignService.js`. Cubre: R-ND4, R5, R9.
- [ ] T6 — Agregar ruta `GET /api/campaign/forecast/:nodeId` con `telegramAuth` y validación de `nodeId` en `server/src/routes/campaignRoutes.js`. Cubre: R8.
- [ ] T7 — Agregar `campaignForecasts` / `loadForecast` en `client/src/store/gameStore.js` y chip de pronóstico en `client/src/components/campaign/OperationsMap.jsx` (tokens `kh-*`, sin emojis ni gradientes). Cubre: R-ND9, R-ND10, R10.
- [ ] T8 — Crear `server/tests/combatSynergies.test.js` y `server/tests/campaignForecastRoute.test.js` (matriz triángulo, composición, buff paladín determinista, coherencia pronóstico↔combate, embudo v2, rutas HTTP). Cubre: R-ND6, R1–R9.
- [ ] T9 — Crear `client/src/tests/campaignForecast.test.jsx` verificando los 3 veredictos y degradación sin errores. Cubre: R10.
- [ ] T10 — Verificar suites completas (`cd server && npx jest --runInBand --forceExit`, `cd client && npx vitest run`, `cd client && npx vite build`) y reglas R-ND1…R-ND10 sin tocar tests existentes. Cubre: R-ND1–R-ND10.
