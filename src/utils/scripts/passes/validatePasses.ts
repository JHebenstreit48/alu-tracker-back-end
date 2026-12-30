import type { PassDoc, Track } from '@/types/scripts/passes';

const PASS_TYPES = ['legend', 'spotlight', 'bonus'];

const REWARD_TYPES = [
  'blueprint',
  'epicImportPart',
  'wildCard',
  'currency',
  'boost',
  'pack',
  'discount',
  'emoticon',
  'decal',
];

const CAR_REWARDS = ['blueprint', 'epicImportPart', 'decal'];

function checkTrack(label: string, track: Track | undefined, tierCount?: number): string[] {
  if (!track) return [];
  const problems: string[] = [];

  if (tierCount !== undefined && track.tiers.length !== tierCount) {
    problems.push(`${label}: has ${track.tiers.length} tiers, expected ${tierCount}`);
  }

  track.tiers.forEach((tier, index) => {
    if (tier.tier !== index + 1) {
      problems.push(`${label}: tier ${tier.tier} is in position ${index + 1}`);
    }
    for (const reward of tier.rewards) {
      if (!REWARD_TYPES.includes(reward.type)) {
        problems.push(`${label} tier ${tier.tier}: unknown reward type "${reward.type}"`);
      }
      if (CAR_REWARDS.includes(reward.type) && !reward.normalizedKey) {
        problems.push(`${label} tier ${tier.tier}: ${reward.type} has no normalizedKey`);
      }
    }
  });

  return problems;
}

export function validatePasses(passes: PassDoc[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const pass of passes) {
    const label = pass.id || pass.name || '(no id)';

    if (!pass.id) problems.push(`${label}: missing id`);
    if (!pass.name) problems.push(`${label}: missing name`);
    if (!PASS_TYPES.includes(pass.passType)) {
      problems.push(`${label}: unknown passType "${pass.passType}"`);
    }
    if (seen.has(pass.id)) problems.push(`${label}: id is used more than once`);
    seen.add(pass.id);

    problems.push(
      ...checkTrack(`${label} freeTrack`, pass.freeTrack, pass.tierCount),
      ...checkTrack(`${label} paidTrack`, pass.paidTrack, pass.tierCount)
    );
  }

  return problems;
}