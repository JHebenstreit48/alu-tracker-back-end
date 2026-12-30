import type { EventDoc, Stage } from '@/types/scripts/events';
import { getEventRewards } from '@/utils/scripts/events/eventRewards';

const REWARD_TYPES = [
  'blueprint',
  'epicImportPart',
  'importPart',
  'key',
  'wildCard',
  'currency',
  'boost',
  'pack',
  'emoticon',
  'decal',
];

const CAR_REWARDS = ['blueprint', 'epicImportPart', 'key', 'decal'];

function checkStages(label: string, stages: Stage[]): string[] {
  const problems: string[] = [];

  stages.forEach((stage, index) => {
    if (stage.stage !== index + 1) {
      problems.push(`${label}: stage ${stage.stage} is in position ${index + 1}`);
    }
    if (!stage.conditions?.length && !stage.leaderboard?.length) {
      problems.push(`${label} stage ${stage.stage}: has no conditions or leaderboard`);
    }
  });

  return problems;
}

function checkRewards(label: string, event: EventDoc): string[] {
  const problems: string[] = [];

  for (const reward of getEventRewards(event)) {
    if (!REWARD_TYPES.includes(reward.type)) {
      problems.push(`${label}: unknown reward type "${reward.type}"`);
    }
    if (CAR_REWARDS.includes(reward.type) && !reward.normalizedKey) {
      problems.push(`${label}: ${reward.type} "${reward.name}" has no normalizedKey`);
    }
  }

  return problems;
}

function checkOrder(label: string, values: number[]): string[] {
  const isOrdered = values.every((value, index) => index === 0 || value > values[index - 1]);
  return isOrdered ? [] : [`${label}: values are not in order from low to high`];
}

export function validateEvents(events: EventDoc[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const event of events) {
    const label = event.id || event.name || '(no id)';

    if (!event.id) problems.push(`${label}: missing id`);
    if (!event.name) problems.push(`${label}: missing name`);
    if (!event.eventType) problems.push(`${label}: missing eventType`);
    if (event.start && event.end && event.start > event.end) {
      problems.push(`${label}: ends before it starts`);
    }
    if (seen.has(event.id)) problems.push(`${label}: id is used more than once`);
    seen.add(event.id);

    problems.push(
      ...checkStages(label, event.stages ?? []),
      ...checkRewards(label, event),
      ...checkOrder(`${label} progression`, (event.progression ?? []).map((row) => row.conditions)),
      ...checkOrder(`${label} milestones`, (event.milestones ?? []).map((row) => row.points))
    );
  }

  return problems;
}