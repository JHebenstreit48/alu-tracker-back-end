import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/firebase/firebaseAdmin';
import type { EventDoc } from '@/types/scripts/events';

const COLLECTION = 'events';

export async function writeEvents(events: EventDoc[]): Promise<number> {
  const batch = adminDb.batch();

  for (const event of events) {
    const ref = adminDb.collection(COLLECTION).doc(event.id);
    batch.set(ref, { ...event, updatedAt: FieldValue.serverTimestamp() });
  }

  await batch.commit();
  return events.length;
}

export async function pruneEvents(seedIds: Set<string>): Promise<number> {
  const snap = await adminDb.collection(COLLECTION).get();
  const stale = snap.docs.filter((doc) => !seedIds.has(doc.id));
  if (!stale.length) return 0;

  const batch = adminDb.batch();
  stale.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  return stale.length;
}