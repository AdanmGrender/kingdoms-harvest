# Requirements — `aldeanos_oficio` (feature 18)

## Contexto y alcance

Feature 18 del roadmap (`docs/ROADMAP_combate_y_ciudad.md` §3). Convierte a los aldeanos asignados en un multiplicador real de producción de edificios según su oficio (`VILLAGER_ROLES[role].workBuildings`), su rasgo (`trait`), sus estrellas (`stars`) y su experiencia (`xp`), agregando una frase de carácter acorde al lore grimdark renacentista sin alterar la producción de ningún jugador que no tenga aldeanos asignados.

Queda **fuera de alcance**:
- Minijuego de enfermería y oficio sanador (pertenece a F22 `enfermeria_flujo`).
- Cambios en economía KH/TON o tasas base de `BUILDINGS[*].produces`.
- Rediseño visual completo de `VillagerPanel` o nuevos sprites/arte IA.

---

## Requisitos de no destrucción (R-ND)

- **R-ND1 (Sin cambios en tasas base):** El sistema NO DEBE modificar los valores base de `BUILDINGS[*].produces` ni eliminar/renombrar claves de `VILLAGER_ROLES` o `VILLAGER_NAMES`.
- **R-ND2 (Identidad sin aldeanos):** SI un edificio no tiene ningún aldeano asignado de oficio compatible, `villagerBonusForBuilding` DEBE devolver exactamente `1.0`, de modo que `gameTick` e `idleService` produzcan cifras idénticas a hoy.
- **R-ND3 (Migración estrictamente aditiva):** La migración `035_villager_profession.js` SOLO DEBE agregar columnas aditivas en `villagers` (`trait TEXT DEFAULT NULL`, `stars INTEGER NOT NULL DEFAULT 0`, `xp INTEGER NOT NULL DEFAULT 0`), probando con `PRAGMA table_info("villagers")` para compatibilidad con `sql.js`.
- **R-ND4 (Compatibilidad de filas existentes):** Aldeanos ya existentes en DB con `trait = NULL`, `stars = 0`, `xp = 0` DEBEN funcionar sin migración de datos obligatoria ni errores `null`/`undefined`.
- **R-ND5 (Contratos HTTP existentes intactos):** `GET /api/villagers`, `POST /api/villagers/spawn`, `POST /api/villagers/assign` y `POST /api/villagers/unassign` DEBEN mantener su ruta, autenticación (`telegramAuth`), validación (`validate()`) y claves de respuesta actuales (solo pueden añadir campos aditivos).
- **R-ND6 (Tests existentes intactos):** El sistema NO DEBE modificar ni borrar ningún test existente (`gameTick.test.js`, `idleService.test.js`, etc.); toda verificación nueva va en archivos de test nuevos.
- **R-ND7 (Fuente única de cálculo):** `gameTick.js` e `idleService.js` DEBEN reutilizar la misma función pura `villagerBonusForBuilding` para que la producción online y el catch-up offline nunca diverjan.
- **R-ND8 (Datos configurables, no mágicos):** Los porcentajes por oficio, rasgo, estrellas y umbrales de XP DEBEN vivir en `shared/gameConfig.js` (`VILLAGER_TRAITS` y `VILLAGER_PROFESSION`).
- **R-ND9 (Alcance cliente acotado):** En cliente solo se toca `client/src/components/overlay/VillagerPanel.jsx` (y su test nuevo) para mostrar rasgo, estrellas, frase de lore y el bonus activo del edificio asignado.
- **R-ND10 (Lore y estilo):** Toda frase de carácter y etiqueta de rasgo DEBE respetar el tono grimdark renacentista del canon (`docs/lore.md`) y NO usar emojis ni referencias a franquicias ajenas.

---

## Requisitos funcionales (EARS)

- **R1 (Catálogo de rasgos y configuración de oficio):** El sistema DEBE exportar `VILLAGER_TRAITS` (al menos 6 rasgos con `id`, `name`, `bonus`, `lore`) y `VILLAGER_PROFESSION` (`baseOfficeBonus`, `perStarBonus`, `maxStars`, `xpPerStar`, `xpPerWorkTick`, `maxBuildingBonus`) en `shared/gameConfig.js`.
- **R2 (Asignación de rasgo al crear aldeano):** CUANDO `villagerService.spawnVillager` crea un aldeano, el sistema DEBE asignarle un `trait` válido de `VILLAGER_TRAITS` usando `crypto.randomInt`, junto con `stars = 0` y `xp = 0`.
- **R3 (Cálculo puro de bonus por edificio):** DADO un edificio `building` (`id`, `building_id`) y la lista de aldeanos del jugador, `villagerBonusForBuilding(building, villagers)`:
  - SI ningún aldeano está asignado a `building.id` con oficio compatible (`VILLAGER_ROLES[v.role].workBuildings.includes(building.building_id)`), DEBE devolver `1.0`.
  - SI un aldeano asignado tiene un oficio cuyo `workBuildings` NO incluye `building.building_id` (oficio equivocado), ese aldeano DEBE aportar `0` de bonus.
  - SI un aldeano está hambriento/descansando (`state === 'resting'`), ese aldeano NO DEBE aportar bonus hasta volver a trabajar.
  - POR CADA aldeano elegible asignado a `building.id`, su aporte DEBE ser `baseOfficeBonus + (stars * perStarBonus) + traitBonus`, y el total acumulado del edificio DEBE toparse en `maxBuildingBonus` (`1 + Math.min(sum, maxBuildingBonus)`).
- **R4 (Integración en `gameTick`):** CUANDO `gameTick` calcula la producción por minuto de cada edificio con `config.produces`, el sistema DEBE multiplicar `(ratePerHour * levelMultiplier)` por `villagerBonusForBuilding(building, playerVillagers)` cargando los aldeanos en una sola consulta agrupada por jugador (sin N+1).
- **R5 (Integración en `idleService`):** CUANDO `idleService.computeHourlyRates(playerId)` calcula las tasas por hora para el reporte offline / catch-up, el sistema DEBE multiplicar cada edificio por `villagerBonusForBuilding(building, playerVillagers)`.
- **R6 (Progresión de XP y estrellas):** CUANDO `villagerService.simulateTick(playerId)` procesa aldeanos en `state === 'working'` asignados a un edificio compatible con su oficio, el sistema DEBE sumar `xpPerWorkTick` a su `xp` y ascender `stars` hasta `maxStars` según `xpPerStar` (sin retroceder estrellas nunca).
- **R7 (Datos enriquecidos en `GET /api/villagers`):** CUANDO el cliente consulta `GET /api/villagers`, cada aldeano DEBE incluir sus campos persistidos (`trait`, `stars`, `xp`) más metadatos derivados no destructivos (`traitName`, `traitLore`, `officeBonusPct`) calculados desde `shared/gameConfig.js`.
- **R8 (Panel de aldeano en cliente):** CUANDO el jugador abre `VillagerPanel`, el componente DEBE mostrar el rasgo, su frase de lore, las estrellas (`0..maxStars`) y el bonus de producción activo (o indicar «Sin bonus de oficio» si está sin asignar o en un edificio incompatible), degradando sin errores si faltan los campos nuevos.
