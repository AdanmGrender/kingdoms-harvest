// F18 (aldeanos_oficio): cálculo puro del bonus de producción por oficio, rasgo y estrellas.
// Fuente única usada por gameTick.js, idleService.js y villagerService.js.
const {
  VILLAGER_ROLES,
  VILLAGER_PROFESSION,
  VILLAGER_TRAITS,
} = require('../../../shared/gameConfig');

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
  const bId = building.id;
  const bType = building.building_id || building.buildingId;
  if (bId == null || !bType) return 1.0;

  let sum = 0;
  for (const v of villagers) {
    if (!v || v.assigned_building_id !== bId) continue;
    sum += villagerContribution(v, bType);
  }
  if (sum <= 0) return 1.0;
  return 1 + Math.min(sum, VILLAGER_PROFESSION.maxBuildingBonus);
}

function starsForXp(xp) {
  const num = Number(xp) || 0;
  const thresholds = VILLAGER_PROFESSION.xpPerStar || [0];
  let stars = 0;
  for (let i = 1; i < thresholds.length; i++) {
    if (num >= thresholds[i]) stars = i;
  }
  return Math.min(stars, VILLAGER_PROFESSION.maxStars);
}

module.exports = {
  matchesProfession,
  villagerContribution,
  villagerBonusForBuilding,
  starsForXp,
};
