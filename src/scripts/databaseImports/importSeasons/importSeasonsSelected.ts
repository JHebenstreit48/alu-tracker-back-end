import type { SeasonDoc } from '@/types/scripts/seasons';
import { getListArg, getSeasonYears } from '@/utils/scripts/seasons';

function matchesName(season: SeasonDoc, wanted: string): boolean {
  const name = wanted.toLowerCase();
  return season.id.toLowerCase() === name || season.name.toLowerCase() === name;
}

function stopIfUnknown(label: string, unknown: string[], known: string[]): void {
  if (!unknown.length) return;
  console.error(`❌ Unknown ${label}: ${unknown.join(', ')} (use ${known.join(', ')})`);
  process.exit(1);
}

export function selectSeasons(all: SeasonDoc[]): { seasons: SeasonDoc[]; isSelected: boolean } {
  const names = getListArg('name');
  const years = getListArg('year');
  const knownYears = [...new Set(all.flatMap(getSeasonYears))].sort().reverse();

  stopIfUnknown(
    'name',
    names.filter((name) => !all.some((season) => matchesName(season, name))),
    all.map((season) => season.id)
  );
  stopIfUnknown(
    'year',
    years.filter((year) => !knownYears.includes(year)),
    knownYears
  );

  const seasons = all
    .filter((season) => !names.length || names.some((name) => matchesName(season, name)))
    .filter((season) => !years.length || getSeasonYears(season).some((year) => years.includes(year)));

  return { seasons, isSelected: names.length > 0 || years.length > 0 };
}