import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/firebase/firebaseAdmin';
import type { PassDoc } from '@/types/scripts/passes';

const COLLECTION = 'passes';

export async function writePasses(passes: PassDoc[]): Promise<number> {
  const batch = adminDb.batch();

  for (const pass of passes) {
    const ref = adminDb.collection(COLLECTION).doc(pass.id);
    batch.set(ref, { ...pass, updatedAt: FieldValue.serverTimestamp() });
  }

  await batch.commit();
  return passes.length;
}

export async function prunePasses(seedIds: Set<string>): Promise<number> {
  const snap = await adminDb.collection(COLLECTION).get();
  const stale = snap.docs.filter((doc) => !seedIds.has(doc.id));
  if (!stale.length) return 0;

  const batch = adminDb.batch();
  stale.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  return stale.length;
}