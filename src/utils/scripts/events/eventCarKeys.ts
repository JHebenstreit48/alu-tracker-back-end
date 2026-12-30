import { adminDb } from '@/firebase/firebaseAdmin';
import type { EventDoc } from '@/types/scripts/events';
import { getEventRewards } from '@/utils/scripts/events/eventRewards';

function collectCarKeys(event: EventDoc): string[] {
  const keys = [
    event.mainCar,
    ...(event.supportCars ?? []),
    ...(event.stages ?? []).map((stage) => stage.car),
    ...getEventRewards(event).map((reward) => reward.normalizedKey),
  ];

  return keys.filter((key): key is string => Boolean(key));
}

export async function findUnknownEventCars(events: EventDoc[]): Promise<string[]> {
  const keys = [...new Set(events.flatMap(collectCarKeys))];
  if (!keys.length) return [];

  const refs = keys.map((key) => adminDb.collection('cars').doc(key));
  const snaps = await adminDb.getAll(...refs);

  return snaps.filter((snap) => !snap.exists).map((snap) => snap.id);
}