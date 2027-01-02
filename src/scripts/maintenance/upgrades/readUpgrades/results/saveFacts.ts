import type { CarResult, ImportReading, Rarity, StageReading, StatName } from '@/types/scripts/maintenance/upgrades';

export const slotFact = (stage: number, rarity: Rarity, stat: StatName): string => `slots ${stage} ${rarity} ${stat}`;

function saveFact(result: CarResult, name: string, value: number | null, file: string): void {
  if (value === null) return;
  const values = result.facts.get(name) ?? new Map<number, string[]>();
  values.set(value, [...(values.get(value) ?? []), file]);
  result.facts.set(name, values);
}

export function saveStageFacts(result: CarResult, reading: StageReading, file: string): void {
  if (reading.stage === null) return;
  saveFact(result, `price ${reading.stage + 1}`, reading.price, file);
  saveFact(result, `xp ${reading.stage + 1}`, reading.xp, file);
  for (const [rarity, total] of Object.entries(reading.slots)) {
    saveFact(result, slotFact(reading.stage, rarity as Rarity, reading.stat), total, file);
  }
}

export function saveImportFacts(result: CarResult, reading: ImportReading, file: string): void {
  saveFact(result, `price ${reading.rarity}`, reading.price, file);
  saveFact(result, `xp ${reading.rarity}`, reading.xp, file);
}