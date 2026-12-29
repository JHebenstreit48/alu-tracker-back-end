import { adminDb } from '@/firebase/firebaseAdmin';
import type { PassDoc, Reward } from '@/types/scripts/passes';

function collectCarKeys(pass: PassDoc): string[] {
  const tiers = [...(pass.freeTrack?.tiers ?? []), ...(pass.paidTrack?.tiers ?? [])];
  const episodes = pass.missions ?? [];

  const rewards: Reward[] = [
    ...tiers.flatMap((tier) => tier.rewards),
    ...episodes.flatMap((episode) => episode.completionRewards),
  ];

  const keys = [
    pass.mainCar,
    ...(pass.paidTrack?.ultimate?.guaranteedCars ?? []),
    ...rewards.map((reward) => reward.normalizedKey),
    ...episodes.flatMap((episode) => episode.missions.map((mission) => mission.car)),
  ];

  return keys.filter((key): key is string => Boolean(key));
}

export async function findUnknownCars(passes: PassDoc[]): Promise<string[]> {
  const keys = [...new Set(passes.flatMap(collectCarKeys))];
  if (!keys.length) return [];

  const refs = keys.map((key) => adminDb.collection('cars').doc(key));
  const snaps = await adminDb.getAll(...refs);

  return snaps.filter((snap) => !snap.exists).map((snap) => snap.id);
}