import 'dotenv/config';

import allPasses from '@/seeds/passes';
import { selectPasses } from '@/scripts/databaseImports/importPasses/selectPasses';
import type { PassDoc } from '@/types/scripts/passes';
import {
  findUnknownCars,
  prunePasses,
  validatePasses,
  writePasses,
} from '@/utils/scripts/passes';

(async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry') || process.env.SEED_DRY_RUN === '1';
  const all = allPasses as unknown as PassDoc[];
  const { passes, isSelected } = selectPasses(all);

  console.log(`🌱 Seeding ${isSelected ? 'SELECTED' : 'all'} passes: ${passes.length}`);
  passes.forEach((pass) => console.log(`📦 ${pass.passType} → ${pass.id}`));

  if (!passes.length) {
    console.error('❌ No passes matched.');
    process.exit(1);
  }

  const unknownCars = await findUnknownCars(passes);
  const problems = [
    ...validatePasses(all),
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

  const written = await writePasses(passes);
  const pruned = isSelected ? 0 : await prunePasses(new Set(all.map((pass) => pass.id)));

  console.log(`📊 Written: ${written} | Pruned: ${pruned}`);
  console.log('✅ Pass import complete.');
  process.exit(0);
})().catch((err) => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});