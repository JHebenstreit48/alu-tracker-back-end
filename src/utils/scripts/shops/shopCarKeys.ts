import { adminDb } from '@/firebase/firebaseAdmin';
import type { ShopDoc } from '@/types/scripts/shops';

function collectCarKeys(shop: ShopDoc): string[] {
  const groups = shop.offerGroups ?? [];
  const keys = [
    ...(shop.items ?? []).map((item) => item.reward.normalizedKey),
    ...(shop.bundles ?? []).flatMap((bundle) =>
      (bundle.rewards ?? []).map((reward) => reward.normalizedKey)
    ),
    ...(shop.carPacks ?? []).map((pack) => pack.car),
    ...groups.flatMap((group) => (group.cars ?? []).map((car) => car.normalizedKey)),
    ...groups.flatMap((group) =>
      (group.offers ?? []).flatMap((offer) =>
        (offer.rewards ?? []).map((reward) => reward.normalizedKey)
      )
    ),
  ];

  return keys.filter((key): key is string => Boolean(key));
}

export async function findUnknownShopCars(shops: ShopDoc[]): Promise<string[]> {
  const keys = [...new Set(shops.flatMap(collectCarKeys))];
  if (!keys.length) return [];

  const refs = keys.map((key) => adminDb.collection('cars').doc(key));
  const snaps = await adminDb.getAll(...refs);

  return snaps.filter((snap) => !snap.exists).map((snap) => snap.id);
}