// F18 (aldeanos_oficio): columnas aditivas de rasgo, estrellas y experiencia en villagers.
exports.up = async function (db) {
  const cols = await db.raw('PRAGMA table_info("villagers")');
  const colRows = Array.isArray(cols) ? cols : (cols?.rows || []);
  const has = (name) => colRows.some((c) => c.name === name);

  if (!has('trait')) {
    await db.raw('ALTER TABLE "villagers" ADD COLUMN "trait" TEXT DEFAULT NULL');
  }
  if (!has('stars')) {
    await db.raw('ALTER TABLE "villagers" ADD COLUMN "stars" INTEGER NOT NULL DEFAULT 0');
  }
  if (!has('xp')) {
    await db.raw('ALTER TABLE "villagers" ADD COLUMN "xp" INTEGER NOT NULL DEFAULT 0');
  }
};

exports.down = async function (db) {
  await db.raw('ALTER TABLE "villagers" DROP COLUMN IF EXISTS "xp"');
  await db.raw('ALTER TABLE "villagers" DROP COLUMN IF EXISTS "stars"');
  await db.raw('ALTER TABLE "villagers" DROP COLUMN IF EXISTS "trait"');
};
