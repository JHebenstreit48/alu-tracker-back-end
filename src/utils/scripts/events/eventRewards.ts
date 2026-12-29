import type { EventDoc, EventReward } from '@/types/scripts/events';

export function getEventRewards(event: EventDoc): EventReward[] {
  const stages = event.stages ?? [];

  return [
    ...stages.flatMap((stage) => (stage.conditions ?? []).map((condition) => condition.reward)),
    ...stages.flatMap((stage) => (stage.leaderboard ?? []).flatMap((row) => row.rewards)),
    ...(event.progression ?? []).flatMap((step) => step.rewards),
    ...(event.milestones ?? []).flatMap((milestone) => milestone.rewards),
  ];
}