import type { DateMove, ViaGroup, ViaMethod } from '@/types/scripts/carData/obtainableVia/obtainableDates';

const RESET_HOUR_UTC = 9;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATED_STATUSES = ['upcoming', 'current'];
const STATUS_ORDER = ['upcoming', 'current', 'removed', 'inactive', 'obsolete', 'original'];

export function getGameDay(): string {
  const sinceReset = new Date(Date.now() - RESET_HOUR_UTC * 60 * 60 * 1000);
  return sinceReset.toISOString().slice(0, 10);
}

function getTargetStatus(status: string, method: ViaMethod, gameDay: string): string {
  if (!DATED_STATUSES.includes(status)) return status;

  const { start, end } = method;
  if (end && ISO_DATE.test(end) && end < gameDay) return 'inactive';
  if (start && ISO_DATE.test(start) && start <= gameDay) return 'current';
  return status;
}

export function findMoves(groups: ViaGroup[], gameDay: string): DateMove[] {
  return groups.flatMap((group) =>
    group.methods.flatMap((method) => {
      if (typeof method === 'string') return [];
      const to = getTargetStatus(group.status, method, gameDay);
      return to === group.status ? [] : [{ method, from: group.status, to }];
    })
  );
}

function statusRank(status: string): number {
  const index = STATUS_ORDER.indexOf(status);
  return index === -1 ? STATUS_ORDER.length : index;
}

function getStart(method: ViaMethod | string): string {
  return typeof method === 'string' ? '' : (method.start ?? '');
}

function sortNewestFirst(methods: ViaGroup['methods']): ViaGroup['methods'] {
  return [...methods].sort((a, b) => getStart(b).localeCompare(getStart(a)));
}

export function applyMoves(groups: ViaGroup[], moves: DateMove[]): ViaGroup[] {
  const moved = new Set<ViaMethod | string>(moves.map((move) => move.method));
  const next = groups.map((group) => ({
    ...group,
    methods: group.methods.filter((method) => !moved.has(method)),
  }));

  new Set(moves.map((move) => move.to)).forEach((status) => {
    const incoming = moves.filter((move) => move.to === status).map((move) => move.method);
    const target = next.find((group) => group.status === status);

    if (target) target.methods = sortNewestFirst([...incoming, ...target.methods]);
    else next.push({ status, methods: sortNewestFirst(incoming) });
  });

  return next
    .filter((group) => group.methods.length > 0)
    .sort((a, b) => statusRank(a.status) - statusRank(b.status));
}