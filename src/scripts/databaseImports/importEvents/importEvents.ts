import 'dotenv/config';

import allEvents from '@/seeds/events';
import { selectEvents } from '@/scripts/databaseImports/importEvents/selectEvents';
import type { EventDoc } from '@/types/scripts/events';
import {
  findUnknownEventCars,
  pruneEvents,
  validateEvents,
  writeEvents,
} from '@/utils/scripts/events';

(async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry') || process.env.SEED_DRY_RUN === '1';
  const all = allEvents as unknown as EventDoc[];
  const { events, isSelected } = selectEvents(all);

  console.log(`🌱 Seeding ${isSelected ? 'SELECTED' : 'all'} events: ${events.length}`);
  events.forEach((event) => console.log(`📦 ${event.eventType} → ${event.id}`));

  if (!events.length) {
    console.error('❌ No events matched.');
    process.exit(1);
  }

  const unknownCars = await findUnknownEventCars(events);
  const problems = [
    ...validateEvents(all),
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

  const written = await writeEvents(events);
  const pruned = isSelected ? 0 : await pruneEvents(new Set(all.map((event) => event.id)));

  console.log(`📊 Written: ${written} | Pruned: ${pruned}`);
  console.log('✅ Event import complete.');
  process.exit(0);
})().catch((err) => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});