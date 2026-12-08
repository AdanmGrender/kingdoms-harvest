# Tasks — `aldeanos_oficio` (feature 18)

- [x] T1 — Agregar `VILLAGER_PROFESSION` y `VILLAGER_TRAITS` en `shared/gameConfig.js` y exportarlos sin modificar `BUILDINGS`, `VILLAGER_ROLES` ni `VILLAGER_NAMES`. Cubre: R-ND1, R-ND8, R-ND10, R1.
  Evidencia: `shared/gameConfig.js` exporta `VILLAGER_PROFESSION` (`baseOfficeBonus: 0.10`, `perStarBonus: 0.05`, `maxStars: 3`, `xpPerStar: [0,100,300,600]`, `xpPerWorkTick: 10`, `maxBuildingBonus: 0.50`) y 6 rasgos en `VILLAGER_TRAITS` con lore grimdark sin emojis; `BUILDINGS`, `VILLAGER_ROLES` y `VILLAGER_NAMES` intactos.
- [x] T2 — Crear migración aditiva `server/migrations/035_villager_profession.js` agregando `trait`, `stars`, `xp` en `villagers` con `PRAGMA table_info` (compatible con `sql.js`). Cubre: R-ND3, R-ND4.
  Evidencia: `server/migrations/035_villager_profession.js` ejecutada por `initTestDb()` en las 36 suites de servidor sin errores.
- [x] T3 — Crear módulo puro `server/src/services/villagerBonus.js` (`matchesProfession`, `villagerContribution`, `villagerBonusForBuilding`, `starsForXp`). Cubre: R-ND2, R-ND7, R3.
  Evidencia: `villagerProfession.test.js` verifica `1.0` exacto sin aldeanos / oficio equivocado / `resting`, escala por estrellas+rasgo, tope `1.50` y umbrales `starsForXp`.
- [x] T4 — Integrar `villagerBonusForBuilding` en `server/src/game/gameTick.js` (consulta agrupada sin N+1) y en `server/src/services/idleService.js` (`computeHourlyRates`). Cubre: R-ND2, R-ND7, R4, R5.
  Evidencia: `gameTick.js` agrupa `villagers` asignados en una sola consulta; `idleService.computeHourlyRates` reutiliza la misma función; `gameTick.test.js`, `idleService.test.js` y `villagerProfession.test.js` verdes.
- [x] T5 — Actualizar `server/src/services/villagerService.js`: asignar `trait`/`stars`/`xp` en `spawnVillager`, enriquecer `getVillagers` con `traitName`/`traitLore`/`officeBonusPct` y sumar XP/estrellas en `simulateTick`. Cubre: R-ND4, R-ND5, R2, R6, R7.
  Evidencia: `villagerProfession.test.js` verifica `spawnVillager`, metadatos en `getVillagers` y ascenso `xp: 90 → 100` (`stars: 0 → 1`) en `simulateTick`.
- [x] T6 — Actualizar `client/src/components/overlay/VillagerPanel.jsx` para mostrar rasgo, frase de lore, estrellas y bonus activo de oficio (sin emojis, degradación segura). Cubre: R-ND9, R-ND10, R8.
  Evidencia: `VillagerPanel.jsx` renderiza `villager-stars`, `villager-office-bonus` y `villager-trait` sin emojis y degrada con aldeanos legacy.
- [x] T7 — Crear `server/tests/villagerProfession.test.js` (bonus exacto `1.0` sin aldeanos, `+X%` con oficio correcto, `1.0` con oficio equivocado o `resting`, tope `maxBuildingBonus`, progresión XP→estrellas, integración con `gameTick` e `idleService`, `spawnVillager` y `getVillagers`). Cubre: R-ND6, R1–R7.
  Evidencia: `server/tests/villagerProfession.test.js` nuevo (8 tests verdes); 0 tests existentes modificados.
- [x] T8 — Crear `client/src/tests/villagerPanel.test.jsx` verificando render de rasgo, lore, estrellas, bonus activo y degradación cuando faltan campos. Cubre: R8, R-ND9, R-ND10.
  Evidencia: `client/src/tests/villagerPanel.test.jsx` nuevo (2 tests verdes).
- [x] T9 — Correr suites completas (`cd server && npx jest --runInBand --forceExit`, `cd client && npx vitest run`, `cd client && npx vite build`), verificar R-ND1…R-ND10, completar `Evidencia:` inline en `tasks.md` y actualizar `CHANGELOG.md`. Cubre: R-ND1–R-ND10.
  Evidencia: Jest `36/36 suites, 568/568 tests PASS`; Vitest `36/36 files, 1181/1181 tests PASS`; `vite build` verde (23.82s).
