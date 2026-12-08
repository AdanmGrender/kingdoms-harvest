# Requirements — `combate_sinergias` (feature 15)

> Alcance: `server/`, `shared/gameConfig.js` (exports nuevos) y adaptador mínimo de pronóstico en `client/` (`OperationsMap.jsx` + `gameStore.js`). Sin arte nuevo, sin migraciones.
> Fuente: `docs/ROADMAP_combate_y_ciudad.md` §1 (ND1–ND10) y §2 "Feature 15". Depende de F13 `combate_motor_v2` y F14 `combate_pasivas_estados` (ambas en `feat/art-direction-b`).
> Convenciones: **v1** = `server/src/services/campaignSim.js`; **v2** = `server/src/services/combat/engine.js` (`simulateRoundV2`).
> Suites de referencia: `cd server && npx jest --runInBand --forceExit` y `cd client && npx vitest run`.

## A. Reglas de no destrucción (R-ND1 … R-ND10)

## R-ND1
El sistema NO DEBE borrar ni renombrar código, tablas, columnas, claves de `gameConfig` ni endpoints existentes; los únicos cambios en archivos existentes son los enganches de `design.md` §3.
- Verificación: `git diff --numstat <base>..HEAD` sobre `shared/gameConfig.js` muestra 0 líneas eliminadas salvo `module.exports`; endpoints `/api/campaign/{map,enter,step,sweep}` sin cambios de firma ni comportamiento.

## R-ND2
El sistema NO DEBE modificar `server/src/services/campaignSim.js`, y un run con `engine: 1` o sin `state.engine` DEBE resolverse sin aplicar triángulo de clases, bonus de composición ni buff del paladín.
- Verificación: `git diff <base>..HEAD -- server/src/services/campaignSim.js` vacío; test de regresión v1 verde.

## R-ND3
El sistema NO DEBE cambiar el valor de `COMBAT.engineVersion` (permanece en `1`).
- Verificación: `COMBAT.engineVersion === 1` y `Object.keys(COMBAT).sort()` igual a `['defK', 'engineVersion', 'threat']`.

## R-ND4
El sistema DEBE conservar el contrato `{ state, roundLog, result, unlocked }` de `campaignService.resolveStep`, conservar `state.enemy` como alias del enemigo principal y NO DEBE alterar las claves de `state.enemy`, `state.heroes[i]` ni `state.log[i]`.
- Verificación: `campaignServiceV2.test.js` y `combatV2.engine.test.js` verdes sin cambios; todo dato nuevo de sinergias en el run vive en `state.synergies` (opcional).

## R-ND5
El sistema NO DEBE agregar migraciones ni columnas de base de datos.
- Verificación: `git diff --name-only <base>..HEAD -- server/migrations` vacío.

## R-ND6
El sistema NO DEBE modificar, borrar ni saltear ningún test existente; los tests nuevos van en archivos nuevos y el embudo de balance (guarnición sin héroes gana `a1n3` y pierde `a1n4` en v2) DEBE seguir verde.
- Verificación: `git diff --name-status <base>..HEAD -- server/tests client/src/tests` lista solo archivos nuevos (`A`); suites completas server + client en verde.

## R-ND7
El sistema DEBE derivar la probabilidad del buff de apoyo del paladín exclusivamente de `createRng(state)` (`state.rng`, semilla `state.seed`) y NO DEBE usar `Math.random` en `server/src/services/combat/`.
- Verificación: `grep -rn "Math.random" server/src/services/combat/` vacío; test de determinismo con misma semilla produce idéntico resultado y secuencia de eventos.

## R-ND8
El sistema DEBE definir todos los números de balance y asignaciones en exports nuevos de `shared/gameConfig.js` (`COMBAT_SYNERGIES` y `HERO_FACTIONS`), SIN modificar los literales `COMBAT`, `HEROES` ni `FACTIONS` ni codificar números de balance en `server/src/services/combat/`.
- Verificación: `heroPassives.test.js` (que valida `Object.keys(COMBAT)` y `Object.keys(HEROES[id])`) verde sin cambios; test de datos verifica que mutar `COMBAT_SYNERGIES` cambia los multiplicadores aplicados.

## R-ND9
El sistema DEBE aislar la feature en la rama `feature/combate_sinergias`, tocando en `client/` únicamente el adaptador mínimo de pronóstico (`gameStore.js`, `OperationsMap.jsx` y su test nuevo).
- Verificación: `git diff --name-only <base>..HEAD -- client/` solo contiene los archivos declarados en `design.md` §3.

## R-ND10
El sistema DEBE usar nombres de facciones, clases y etiquetas en español acordes a `docs/lore.md` y `docs/lore-glosario.md` para cualquier texto visible, y componentes/tokens de `ui_kit_b` sin emojis ni gradientes en el chip de pronóstico.
- Verificación: inspección + test de UI sobre el chip de pronóstico.

---

## B. Triángulo de clases

## R1
El sistema DEBE definir en `COMBAT_SYNERGIES.classTriangle` la relación `warrior > ranger > mage > warrior` con reducción de daño recibido del 20% (`advantageTakenMult: 0.80`) cuando el defensor tiene ventaja de clase sobre el atacante, y multiplicador `1.0` en cualquier otro par (incluyendo `paladin`, `rogue` o clase ausente/desconocida).
- Verificación: test de matriz completa 6×6 (5 clases + `null`/`undefined`) en `server/tests/combatSynergies.test.js`.

## R2
CUANDO una unidad (héroe o enemigo) recibe daño directo o de habilidad en `simulateRoundV2`, el sistema DEBE aplicar el multiplicador del triángulo de clases de `R1` usando la clase del atacante y la clase del defensor; SI la clase del enemigo está ausente, el multiplicador DEBE ser `1.0`.
- Verificación: test en `simulateRoundV2` verificando daño exacto con ventaja (`×0.80`), neutral (`×1.0`) y enemigo sin `class` (`×1.0`).

---

## C. Bonus por composición y facción

## R3
El sistema DEBE definir en `HERO_FACTIONS` una facción válida de `FACTIONS` para cada uno de los 18 héroes de `HEROES`, y NO DEBE asignar facción a la guarnición (`heroId: null`).
- Verificación: test verifica `Object.keys(HERO_FACTIONS).sort()` === `Object.keys(HEROES).sort()` y cada valor pertenece a `Object.keys(FACTIONS)`.

## R4
El sistema DEBE calcular el bonus de composición de una escuadra a partir de `COMBAT_SYNERGIES.compositionBonus` (umbrales 2, 3, 4 y 5 héroes de la misma clase o de la misma facción) y `COMBAT_SYNERGIES.balancedBonus` (escuadra con al menos 1 tanque [`warrior`/`paladin`], 1 daño [`rogue`/`ranger`/`mage`] y 1 apoyo [`paladin`]), tomando el mejor bonus aplicable sin acumularlo con el bonus global de facción fuera de combate.
- Verificación: tests unitarios de todos los umbrales (0/1/2/3/4/5 misma clase, 2/3/4/5 misma facción, equipo balanceado, guarnición sola = multiplicadores `1.0`).

## R5
CUANDO `_buildCombatState` construye un estado v2 (`COMBAT.engineVersion === 2`), el sistema DEBE aplicar los multiplicadores de composición (`hp`, `atk`, `def`) a los héroes de la escuadra y guardar el resumen de sinergias activas en `state.synergies`; SI la escuadra es la guarnición (`heroId: null`), los multiplicadores DEBEN ser `1.0` (balance del embudo intacto).
- Verificación: test de `_buildCombatState` con escuadra con sinergia vs guarnición + test de embudo `a1n3`/`a1n4` verde.

---

## D. Apoyo del paladín que potencia

## R6
CUANDO un héroe con habilidad `type === 'shield'` (paladín) dispara su habilidad en `simulateRoundV2`, el sistema DEBE evaluar con `createRng(state)` la probabilidad `COMBAT_SYNERGIES.paladinSupport.chance` por cada aliado vivo; SI acierta, DEBE aplicar un estado de aumento de ATK (`atkUp`, valor `COMBAT_SYNERGIES.paladinSupport.atkBonus`, duración `COMBAT_SYNERGIES.paladinSupport.dur` rondas) y emitir un evento `{ kind: 'status', status: 'atkUp' }`.
- Verificación: test determinista con semilla fija verificando activación, aumento real de daño del aliado bufado en la ronda siguiente, expiración tras `dur` rondas y evento emitido.

## R7
MIENTRAS un héroe tiene activo el estado `atkUp`, el sistema DEBE multiplicar su ATK efectivo por `(1 + value)` en `effects.attackMods`.
- Verificación: test unitario y de integración en `simulateRoundV2`.

---

## E. Pronóstico previo al combate (`GET /api/campaign/forecast/:nodeId`)

## R8
CUANDO un cliente autenticado solicita `GET /api/campaign/forecast/:nodeId`, el sistema DEBE validar `telegramAuth` y el parámetro `nodeId` (maxLength 40), rechazar nodos inexistentes o no-combate con HTTP 400 (`safeErrorMessage`), y devolver HTTP 200 con `{ nodeId, verdict, powerRatio, classAdvantage, activeBonuses, enemyClasses }` donde `verdict` ∈ `['ventaja', 'parejo', 'desventaja']`.
- Verificación: tests de ruta HTTP (auth requerida, nodo válido, nodo inexistente → 400, nodo `manage`/`collect` → 400, forma exacta del JSON).

## R9
El sistema DEBE calcular el pronóstico de `R8` reutilizando exactamente las mismas funciones puras de `combat/synergies.js` (triángulo de clases + bonus de composición) que usa `_buildCombatState` y `simulateRoundV2`, garantizando que los multiplicadores reportados coincidan con los aplicados en combate.
- Verificación: test de coherencia comparando `forecast.activeBonuses` y `forecast.classAdvantage` con `state.synergies` generado por `_buildCombatState` para la misma escuadra y nodo.

---

## F. Adaptador mínimo en cliente

## R10
CUANDO el jugador abre `OperationsMap`, el sistema DEBE poder consultar el pronóstico para el nodo de combate disponible actual mediante `gameStore.loadForecast(nodeId)` y mostrar un chip compacto con el veredicto (`Ventaja` / `Parejo` / `Desventaja`) estilizado con tokens `kh-*` (sin emojis ni gradientes).
- Verificación: test Vitest en `client/src/tests/campaignForecast.test.jsx` verificando render del chip para los 3 veredictos y degradación limpia si el endpoint falla o aún no responde.
