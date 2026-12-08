const crypto = require('crypto');
const db = require('../config/database');
const {
  VILLAGER_ROLES, VILLAGER_NAMES, VILLAGER_PROFESSION, VILLAGER_TRAITS, BUILDINGS,
} = require('../../../shared/gameConfig');
const {
  matchesProfession, villagerContribution, starsForXp,
} = require('./villagerBonus');

// Fractional production accumulators: villagerId:resource → sub-integer remainder
const villagerAccumulators = {};

const villagerService = {
  async getVillagers(playerId) {
    const rows = await db('villagers').where('player_id', playerId);
    if (rows.length === 0) return rows;
    const buildings = await db('player_buildings').where('player_id', playerId);
    const bMap = new Map(buildings.map((b) => [b.id, b.building_id]));
    return rows.map((v) => {
      const traitCfg = v.trait ? VILLAGER_TRAITS[v.trait] : null;
      const bType = v.assigned_building_id ? bMap.get(v.assigned_building_id) : null;
      const contrib = bType ? villagerContribution(v, bType) : 0;
      return {
        ...v,
        stars: Number(v.stars) || 0,
        xp: Number(v.xp) || 0,
        traitName: traitCfg ? traitCfg.name : null,
        traitLore: traitCfg ? traitCfg.lore : null,
        officeBonusPct: Math.round(contrib * 100),
      };
    });
  },

  async spawnVillager(playerId, role = 'farmer') {
    const roleConfig = VILLAGER_ROLES[role];
    if (!roleConfig) throw new Error('Rol de aldeano no válido');

    // Pick a random name and trait
    const name = VILLAGER_NAMES[Math.floor(crypto.randomInt(0, VILLAGER_NAMES.length))];
    const traitKeys = Object.keys(VILLAGER_TRAITS);
    const trait = traitKeys[crypto.randomInt(0, traitKeys.length)];

    const now = new Date().toISOString();
    await db('villagers').insert({
      player_id: playerId,
      name,
      role,
      trait,
      stars: 0,
      xp: 0,
      state: 'idle',
      hunger: 100,
      happiness: 100,
      age: 18 + crypto.randomInt(0, 20),
      born_at: now,
      created_at: now,
    });

    return { success: true, message: `${roleConfig.icon} ${name} se ha unido a tu bastión como ${roleConfig.name}` };
  },

  async assignToBuilding(playerId, villagerId, buildingId) {
    const villager = await db('villagers')
      .where({ id: villagerId, player_id: playerId })
      .first();

    if (!villager) throw new Error('Aldeano no encontrado');

    // Verify building belongs to player
    if (buildingId) {
      const building = await db('player_buildings')
        .where({ id: buildingId, player_id: playerId })
        .first();
      if (!building) throw new Error('Edificio no encontrado');
    }

    await db('villagers').where('id', villagerId).update({
      assigned_building_id: buildingId || null,
      state: buildingId ? 'walking_to_work' : 'idle',
    });

    return { success: true, message: `${villager.name} asignado correctamente` };
  },

  async unassign(playerId, villagerId) {
    return this.assignToBuilding(playerId, villagerId, null);
  },

  /**
   * Simulate villager behavior for one tick (called from gameTick every 5 minutes).
   * Hunger/state/happiness updated in a single batch SQL for all villagers of this player.
   * Resource production loop only runs for villagers already in 'working' state.
   */
  async simulateTick(playerId) {
    // Single UPDATE for all N villagers — replaces N individual updates
    await db.raw(`
      UPDATE "villagers" SET
        "hunger" = MAX(0, "hunger" - 1),
        "happiness" = CASE
          WHEN ("hunger" - 1) <= 20 THEN MAX(0, "happiness" - 1)
          ELSE "happiness"
        END,
        "state" = CASE
          WHEN ("hunger" - 1) <= 20 THEN 'resting'
          WHEN "assigned_building_id" IS NOT NULL AND "state" = 'idle' THEN 'walking_to_work'
          WHEN "state" = 'walking_to_work' THEN 'working'
          WHEN "state" = 'resting' AND ("hunger" - 1) > 50 AND "assigned_building_id" IS NOT NULL THEN 'walking_to_work'
          WHEN "state" = 'resting' AND ("hunger" - 1) > 50 THEN 'idle'
          ELSE "state"
        END
      WHERE "player_id" = ?
    `, [playerId]);

    // Resource production: only for working villagers (smaller loop after batch state update)
    const workingVillagers = await db('villagers')
      .where({ player_id: playerId, state: 'working' })
      .whereNotNull('assigned_building_id');

    for (const v of workingVillagers) {
      const building = await db('player_buildings').where('id', v.assigned_building_id).first();
      const config = building ? BUILDINGS[building.building_id] : null;

      // F18: progresión de experiencia y estrellas cuando trabaja en un edificio de su oficio
      if (building && matchesProfession(v, building.building_id)) {
        const nextXp = (Number(v.xp) || 0) + VILLAGER_PROFESSION.xpPerWorkTick;
        const nextStars = Math.max(Number(v.stars) || 0, starsForXp(nextXp));
        await db('villagers').where('id', v.id).update({ xp: nextXp, stars: nextStars });
      }

      if (!config?.produces) continue;

      for (const [resource, ratePerHour] of Object.entries(config.produces)) {
        const key = `${v.id}:${resource}`;
        villagerAccumulators[key] = (villagerAccumulators[key] || 0) + (ratePerHour * 0.5) / 60;
        const intAmount = Math.floor(villagerAccumulators[key]);
        if (intAmount > 0) {
          villagerAccumulators[key] -= intAmount;
          const res = await db.raw(
            'UPDATE "player_resources" SET "amount" = MIN("amount" + ?, "capacity") WHERE "player_id" = ? AND "resource_id" = ?',
            [intAmount, playerId, resource]
          );
          if (res.count === 0) {
            await db('player_resources').insert({
              player_id: playerId, resource_id: resource, amount: intAmount, capacity: 1000,
            });
          }
        }
      }
    }
  },

  /**
   * Auto-spawn initial villagers when first house is built
   */
  async checkAndSpawnInitial(playerId) {
    const existing = await db('villagers').where('player_id', playerId);
    if (existing.length === 0) {
      await this.spawnVillager(playerId, 'farmer');
      await this.spawnVillager(playerId, 'builder');
      await this.spawnVillager(playerId, 'soldier');
    }
  },

  /**
   * Aging system — called each game day (from gameTick when world_day increments)
   */
  async processAging(playerId) {
    const villagers = await db('villagers').where('player_id', playerId);

    for (const v of villagers) {
      // Age by 1 year per game day
      const newAge = v.age + 1;

      if (newAge >= 70) {
        // Old age death (probability increases with age, capped at 95%)
        const deathChance = Math.min((newAge - 70) * 0.05, 0.95);
        if (crypto.randomInt(0, 10000) / 10000 < deathChance) {
          await db('villagers').where('id', v.id).delete();
          continue;
        }
      }

      await db('villagers').where('id', v.id).update({ age: newAge });
    }
  },

  /**
   * Family formation — try to pair up idle adults
   */
  async processRelationships(playerId) {
    const villagers = await db('villagers').where('player_id', playerId);
    if (villagers.length === 0) return;
    const existingFamilies = await db('villager_families')
      .whereIn('villager_a_id', villagers.map(v => v.id))
      .orWhereIn('villager_b_id', villagers.map(v => v.id));

    const pairedIds = new Set();
    for (const f of existingFamilies) {
      pairedIds.add(f.villager_a_id);
      pairedIds.add(f.villager_b_id);
    }

    // Find unpaired adults (age 18-50)
    const singles = villagers.filter(v => !pairedIds.has(v.id) && v.age >= 18 && v.age <= 50);

    // Pair them up if there are at least 2 and happiness is decent
    if (singles.length >= 2) {
      const happySingles = singles.filter(v => v.happiness >= 60);
      if (happySingles.length >= 2 && crypto.randomInt(0, 10000) / 10000 < 0.1) {
        const a = happySingles[0];
        const b = happySingles[1];
        await db('villager_families').insert({
          villager_a_id: a.id,
          villager_b_id: b.id,
          children_count: 0,
          formed_at: new Date().toISOString(),
        });
      }
    }

    // Existing families may have children
    for (const family of existingFamilies) {
      if (family.children_count >= 3) continue;

      const parentA = villagers.find(v => v.id === family.villager_a_id);
      const parentB = villagers.find(v => v.id === family.villager_b_id);
      if (!parentA || !parentB) continue;
      if (parentA.age > 45 || parentB.age > 45) continue;
      if (parentA.happiness < 50 || parentB.happiness < 50) continue;

      // Check housing capacity
      const houses = await db('player_buildings')
        .where({ player_id: playerId, building_id: 'house', is_building: false });
      const capacity = houses.reduce((sum, h) => sum + h.level * 2, 0);
      if (villagers.length >= capacity) continue;

      // 5% chance per tick of having a child
      if (crypto.randomInt(0, 10000) / 10000 < 0.05) {
        const roles = ['farmer', 'builder', 'woodcutter', 'miner'];
        const role = roles[crypto.randomInt(0, roles.length)];
        await this.spawnVillager(playerId, role);
        // Set child's age to 0 — they'll grow up via aging
        const child = await db('villagers').where('player_id', playerId).orderBy('id', 'desc').first();
        if (child) {
          await db('villagers').where('id', child.id).update({ age: 0 });
        }
        await db('villager_families').where('id', family.id).update({
          children_count: family.children_count + 1,
        });
      }
    }
  },
};

module.exports = villagerService;
