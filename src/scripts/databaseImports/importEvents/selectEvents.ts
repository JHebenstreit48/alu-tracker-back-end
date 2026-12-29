import type { EventDoc } from '@/types/scripts/events';
import { getListArg } from '@/utils/scripts/events';

function stopIfUnknown(label: string, wanted: string[], known: string[]): void {
  const unknown = wanted.filter((item) => !known.includes(item));
  if (!unknown.length) return;
  console.error(`❌ Unknown ${label}: ${unknown.join(', ')} (use ${known.join(', ')})`);
  process.exit(1);
}

export function selectEvents(all: EventDoc[]): { events: EventDoc[]; isSelected: boolean } {
  const ids = getListArg('id');
  const types = getListArg('type');

  stopIfUnknown('id', ids, all.map((event) => event.id));
  stopIfUnknown('type', types, [...new Set(all.map((event) => event.eventType))]);

  const events = all
    .filter((event) => !ids.length || ids.includes(event.id))
    .filter((event) => !types.length || types.includes(event.eventType));

  return { events, isSelected: ids.length > 0 || types.length > 0 };
}