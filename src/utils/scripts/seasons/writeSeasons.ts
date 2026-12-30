import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/firebase/firebaseAdmin';
import type { SeasonDoc } from '@/types/scripts/seasons';

const COLLECTION = 'seasons';

export async function writeSeasons(seasons: SeasonDoc[]): Promise<number> {
  const batch = adminDb.batch();

  for (const season of seasons) {
    const ref = adminDb.collection(COLLECTION).doc(season.id);
    batch.set(ref, { ...season, updatedAt: FieldValue.serverTimestamp() });
  }

  await batch.commit();
  return seasons.length;
}

export async function pruneSeasons(seedIds: Set<string>): Promise<number> {
  const snap = await adminDb.collection(COLLECTION).get();
  const stale = snap.docs.filter((doc) => !seedIds.has(doc.id));
  if (!stale.length) return 0;

  const batch = adminDb.batch();
  stale.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  return stale.length;
}