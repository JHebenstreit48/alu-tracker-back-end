import type { PassDoc } from '@/types/scripts/passes';
import { getListArg } from '@/utils/scripts/passes';

function stopIfUnknown(label: string, wanted: string[], known: string[]): void {
  const unknown = wanted.filter((item) => !known.includes(item));
  if (!unknown.length) return;
  console.error(`❌ Unknown ${label}: ${unknown.join(', ')} (use ${known.join(', ')})`);
  process.exit(1);
}

export function selectPasses(all: PassDoc[]): { passes: PassDoc[]; isSelected: boolean } {
  const ids = getListArg('id');
  const types = getListArg('type');

  stopIfUnknown('id', ids, all.map((pass) => pass.id));
  stopIfUnknown('type', types, [...new Set(all.map((pass) => pass.passType as string))]);

  const passes = all
    .filter((pass) => !ids.length || ids.includes(pass.id))
    .filter((pass) => !types.length || types.includes(pass.passType));

  return { passes, isSelected: ids.length > 0 || types.length > 0 };
}