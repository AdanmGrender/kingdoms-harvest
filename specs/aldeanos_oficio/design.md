# Design — `aldeanos_oficio` (feature 18)

## Arquitectura general

F18 introduce un módulo puro de cálculo (`server/src/services/villagerBonus.js`) consumido por `gameTick.js`, `idleService.js` y `villagerService.js`. Al mantener la fórmula en una sola función pura sin acceso a DB, garantizamos:
1. Cero divergencia entre producción online (`gameTick`) y catch-up offline (`idleService`).
2. `1.0` exacto cuando no hay aldeanos asignados o cuando el oficio no coincide con el edificio (`R-ND2`).
3. Cero regresiones en `gameTick.test.js` e `idleService.test.js` (`R-ND6`).

---

## 1. Datos compartidos (`shared/gameConfig.js`)

Se añaden dos exports nuevos sin tocar `BUILDINGS`, `VILLAGER_ROLES` ni `VILLAGER_NAMES`:

```js
const VILLAGER_PROFESSION = {
  baseOfficeBonus: 0.10,   // +10% base por oficio correcto
  perStarBonus: 0.05,      // +5% adicional por estrella (0..3 → hasta +15%)
  maxStars: 3,
  xpPerStar: [0, 100, 300, 600], // XP acumulada requerida para 0, 1, 2, 3 estrellas
  xpPerWorkTick: 10,       // XP ganada por cada simulateTick trabajando en su oficio
  maxBuildingBonus: 0.50,  // tope acumulado por edificio (+50% → multiplicador máx 1.50)
};

const VILLAGER_TRAITS = {
  diligent:    { id: 'diligent',    name: 'Incansable',    bonus: 0.05, lore: 'Trabaja del alba al toque de queda sin soltar la herramienta.' },
  meticulous:  { id: 'meticulous',  name: 'Meticuloso',    bonus: 0.04, lore: 'No deja grano perdido ni veta sin apurar.' },
  frugal:      { id: 'frugal',      name: 'Sobrio',        bonus: 0.03, lore: 'Saca provecho donde otros solo ven ceniza.' },
  veteran:     { id: 'veteran',     name: 'Curtido',       bonus: 0.05, lore: 'Sobrevivió a dos asedios; el frío ya no le frena las manos.' },
  stoic:       { id: 'stoic',       name: 'Estoico',       bonus: 0.02, lore: 'Calla ante la tormenta y mantiene el ritmo del taller.' },
  apprentice:  { id: 'apprentice',  name: 'Aprendiz',      bonus: 0.00, lore: 'Aún mide el pulso del oficio, pero aprende con cada jornada.' },
};
```

---

## 2. Migración aditiva (`server/migrations/035_villager_profession.js`)

Usa `PRAGMA table_info("villagers")` (patrón de `008_villager_throttle.js` para `sql.js`):
- `trait TEXT DEFAULT NULL`
- `stars INTEGER NOT NULL DEFAULT 0`
- `xp INTEGER NOT NULL DEFAULT 0`

`down(db)` no destructivo o `DROP COLUMN IF EXISTS` según convención del repo.

---

## 3. Módulo puro (`server/src/services/villagerBonus.js`)

```js
function matchesProfession(villager, buildingType) {
  if (!villager || !buildingType) return false;
  const role = VILLAGER_ROLES[villager.role];
  return Boolean(role && Array.isArray(role.workBuildings) && role.workBuildings.includes(buildingType));
}

function villagerContribution(villager, buildingType) {
  if (!villager || villager.state === 'resting') return 0;
  if (!matchesProfession(villager, buildingType)) return 0;
  const stars = Math.max(0, Math.min(VILLAGER_PROFESSION.maxStars, Number(villager.stars) || 0));
  const traitCfg = villager.trait ? VILLAGER_TRAITS[villager.trait] : null;
  const traitBonus = traitCfg ? traitCfg.bonus : 0;
  return VILLAGER_PROFESSION.baseOfficeBonus + stars * VILLAGER_PROFESSION.perStarBonus + traitBonus;
}

function villagerBonusForBuilding(building, villagers) {
  if (!building || !Array.isArray(villagers) || villagers.length === 0) return 1.0;
  let sum = 0;
  for (const v of villagers) {
    if (v.assigned_building_id !== building.id) continue;
    sum += villagerContribution(v, building.building_id);
  }
  if (sum <= 0) return 1.0;
  return 1 + Math.min(sum, VILLAGER_PROFESSION.maxBuildingBonus);
}

function starsForXp(xp) {
  const thresholds = VILLAGER_PROFESSION.xpPerStar;
  let stars = 0;
  for (let i = 1; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) stars = i;
  }
  return Math.min(stars, VILLAGER_PROFESSION.maxStars);
}
```

---

## 4. Integraciones

- **`gameTick.js`** (`processBuildingProduction`): antes del bucle por jugador, carga todos los aldeanos con `assigned_building_id IS NOT NULL` en una sola consulta (`db('villagers').whereNotNull('assigned_building_id')`) y los agrupa por `player_id`. En el bucle de edificios multiplica `ratePerHour * levelMultiplier * villagerBonusForBuilding(b, pVillagers)`.
- **`idleService.js`** (`computeHourlyRates`): consulta `db('villagers').where('player_id', playerId).whereNotNull('assigned_building_id')` y multiplica cada edificio por `villagerBonusForBuilding(b, villagers)`.
- **`villagerService.js`**:
  - `spawnVillager`: asigna `trait` aleatorio con `crypto.randomInt`, `stars: 0`, `xp: 0`.
  - `getVillagers`: devuelve las filas enriquecidas con `traitName`, `traitLore`, `officeBonusPct` (porcentaje entero si está asignado a edificio compatible, `0` en caso contrario).
  - `simulateTick`: cuando un aldeano en `state === 'working'` trabaja en un edificio compatible con su oficio, incrementa `xp` por `VILLAGER_PROFESSION.xpPerWorkTick` y actualiza `stars = Math.max(v.stars || 0, starsForXp(newXp))`.
- **`client/src/components/overlay/VillagerPanel.jsx`**: muestra rasgo + frase de lore, estrellas (`0/3` o `★` en texto plano con `KH` / tokens existentes, sin emojis) y el bonus de producción (`+15%` o «Sin bonus de oficio»).

---

## 5. Decisiones y defaults a confirmar

- **D1 — Base y escala del bonus:** `+10%` base por oficio correcto, `+5%` por estrella (máx. 3 estrellas = `+15%`), `0%–5%` por rasgo, con tope de `+50%` por edificio (`×1.50` máx.).
- **D2 — Estados elegibles para bonus:** un aldeano asignado a un edificio compatible aporta bonus mientras no esté en `resting` (permite que `walking_to_work` / `working` / recién asignado cuente en `idleService` y `gameTick` sin penalizar al jugador que acaba de asignarlo y cierra el juego).
- **D3 — Progresión de XP:** `+10 XP` por `simulateTick` en `state === 'working'` con oficio compatible; umbrales `100 / 300 / 600 XP` para 1 / 2 / 3 estrellas.
- **D4 — `builder` (`workBuildings: []`):** el Maestro de Obras sigue sin bonificar producción de recursos (su rol es construcción); queda intacto.
