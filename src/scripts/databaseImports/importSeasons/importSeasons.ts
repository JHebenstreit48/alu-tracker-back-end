import 'dotenv/config';

import allSeasons from '@/seeds/seasons';
import { selectSeasons } from '@/scripts/databaseImports/importSeasons/importSeasonsSelected';
import type { SeasonDoc } from '@/types/scripts/seasons';
import {
  getSeasonYears,
  pruneSeasons,
  validateSeasons,
  writeSeasons,
} from '@/utils/scripts/seasons';

(async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry') || process.env.SEED_DRY_RUN === '1';
  const all = allSeasons as SeasonDoc[];
  const { seasons, isSelected } = selectSeasons(all);

  console.log(`🌱 Seeding ${isSelected ? 'SELECTED' : 'all'} seasons: ${seasons.length}`);
  seasons.forEach((season) => console.log(`📦 ${getSeasonYears(season).join('/')} → ${season.id}`));

  if (!seasons.length) {
    console.error('❌ No seasons matched.');
    process.exit(1);
  }

  const problems = validateSeasons(all);

  if (problems.length) {
    problems.forEach((problem) => console.error(`⚠️ ${problem}`));
    console.error(`❌ ${problems.length} problem(s) found. Nothing written.`);
    process.exit(1);
  }

  if (dryRun) {
    console.log('🧪 Dry run: no problems found, nothing written.');
    process.exit(0);
  }

  const written = await writeSeasons(seasons);
  const pruned = isSelected ? 0 : await pruneSeasons(new Set(all.map((season) => season.id)));

  console.log(`📊 Written: ${written} | Pruned: ${pruned}`);
  console.log('✅ Season import complete.');
  process.exit(0);
})().catch((err) => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});