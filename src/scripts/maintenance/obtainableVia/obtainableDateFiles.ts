import fs from 'fs';
import path from 'path';

import { findCarFiles } from '@/scripts/diagnosing/obtainableVia/obtainableViaCarUtils';
import { applyMoves, findMoves } from '@/scripts/maintenance/obtainableVia/obtainableDateRules';

import type {
  CarDates,
  ViaFile,
  ViaGroup,
  ViaMethod,
} from '@/types/scripts/carData/obtainableVia/obtainableDates';

const FROM_ARRAY = /"from": \[[^\]]*\]/g;

function parseJson<T>(file: string, text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new Error(`Unable to parse ${file}: ${String(error)}`);
  }
}

function findToConfirm(groups: ViaGroup[]): CarDates['toConfirm'] {
  return groups.flatMap(({ status, methods }) =>
    methods
      .map((method): ViaMethod => (typeof method === 'string' ? { name: method } : method))
      .filter(({ name, objective }) => `${name} ${objective}`.toLowerCase().includes('to confirm'))
      .map(({ name, section }) => ({ name: name ?? section ?? 'Unnamed method', status }))
  );
}

function readCarDates(carFile: string, seedsDir: string, gameDay: string): CarDates[] {
  const folder = path.dirname(carFile);
  const file = path.join(folder, 'obtainableVia.json');
  if (!fs.existsSync(file)) return [];

  const text = fs.readFileSync(file, 'utf8');
  const data = parseJson<ViaFile>(file, text);
  const car = parseJson<Record<string, unknown>>(carFile, fs.readFileSync(carFile, 'utf8'));
  const groups = (Array.isArray(data.obtainableVia) ? data.obtainableVia : []).filter((group) =>
    Array.isArray(group?.methods)
  );

  return [
    {
      title: `${car.brand} ${car.model} [${car.normalizedKey}]`,
      folder: path.relative(seedsDir, folder),
      file,
      text,
      data,
      moves: findMoves(groups, gameDay),
      toConfirm: findToConfirm(groups),
    },
  ];
}

export function readAllCarDates(seedsDir: string, gameDay: string): CarDates[] {
  return findCarFiles(seedsDir)
    .flatMap((carFile) => readCarDates(carFile, seedsDir, gameDay))
    .sort((a, b) => a.title.localeCompare(b.title));
}

function getFromKey(field: string): string {
  return JSON.stringify(JSON.parse(`{${field}}`));
}

function formatLikeOriginal(data: ViaFile, original: string): string {
  const oneLine = new Map<string, string>();
  (original.match(FROM_ARRAY) ?? [])
    .filter((field) => !field.includes('\n'))
    .forEach((field) => oneLine.set(getFromKey(field), field));

  const text = JSON.stringify(data, null, 2).replace(
    FROM_ARRAY,
    (field) => oneLine.get(getFromKey(field)) ?? field
  );

  return original.includes('\r\n') ? text.replace(/\n/g, '\r\n') : text;
}

export function writeMoves(car: CarDates): void {
  const groups = applyMoves(car.data.obtainableVia ?? [], car.moves);
  const text = formatLikeOriginal({ ...car.data, obtainableVia: groups }, car.text);
  fs.writeFileSync(car.file, text, 'utf8');
}