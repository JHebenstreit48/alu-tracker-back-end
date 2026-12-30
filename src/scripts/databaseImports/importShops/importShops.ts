import 'dotenv/config';

import allShops from '@/seeds/shop';
import { selectShops } from '@/scripts/databaseImports/importShops/importShopsSelected';
import type { ShopDoc } from '@/types/scripts/shops';
import {
  findUnknownShopCars,
  pruneShops,
  validateShops,
  writeShops,
} from '@/utils/scripts/shops';

(async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry') || process.env.SEED_DRY_RUN === '1';
  const all = allShops as unknown as ShopDoc[];
  const { shops, isSelected } = selectShops(all);

  console.log(`🌱 Seeding ${isSelected ? 'SELECTED' : 'all'} shops: ${shops.length}`);
  shops.forEach((shop) => console.log(`📦 ${shop.shopType} → ${shop.id}`));

  if (!shops.length) {
    console.error('❌ No shops matched.');
    process.exit(1);
  }

  const unknownCars = await findUnknownShopCars(shops);
  const problems = [
    ...validateShops(all),
    ...unknownCars.map((key) => `car not found in Firestore: ${key}`),
  ];

  if (problems.length) {
    problems.forEach((problem) => console.error(`⚠️ ${problem}`));
    console.error(`❌ ${problems.length} problem(s) found. Nothing written.`);
    process.exit(1);
  }

  if (dryRun) {
    console.log('🧪 Dry run: no problems found, nothing written.');
    process.exit(0);
  }

  const written = await writeShops(shops);
  const pruned = isSelected ? 0 : await pruneShops(new Set(all.map((shop) => shop.id)));

  console.log(`📊 Written: ${written} | Pruned: ${pruned}`);
  console.log('✅ Shop import complete.');
  process.exit(0);
})().catch((err) => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});