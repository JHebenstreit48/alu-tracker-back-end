import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/firebase/firebaseAdmin';
import type { ShopDoc } from '@/types/scripts/shops';

const COLLECTION = 'shops';

export async function writeShops(shops: ShopDoc[]): Promise<number> {
  const batch = adminDb.batch();

  for (const shop of shops) {
    const ref = adminDb.collection(COLLECTION).doc(shop.id);
    batch.set(ref, { ...shop, updatedAt: FieldValue.serverTimestamp() });
  }

  await batch.commit();
  return shops.length;
}

export async function pruneShops(seedIds: Set<string>): Promise<number> {
  const snap = await adminDb.collection(COLLECTION).get();
  const stale = snap.docs.filter((doc) => !seedIds.has(doc.id));
  if (!stale.length) return 0;

  const batch = adminDb.batch();
  stale.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  return stale.length;
}