import type { CarDates, DateMove, ViaMethod } from '@/types/scripts/carData/obtainableVia/obtainableDates';

function getMethodName(method: ViaMethod): string {
  const pack = method.pack ? `${method.pack} pack` : '';
  const fallback = [method.section, pack, method.from?.join(', ')].filter(Boolean).join(' · ');
  return method.name ?? (fallback || 'Unnamed method');
}

function formatMove({ method, from, to }: DateMove): string {
  const reason = to === 'inactive' ? `ended ${method.end}` : `started ${method.start}`;
  return `  - "${getMethodName(method)}" is in ${from}, ${reason} → move to ${to}`;
}

export function countMoves(cars: CarDates[]): string {
  const withMoves = cars.filter((car) => car.moves.length > 0);
  const total = withMoves.reduce((sum, car) => sum + car.moves.length, 0);
  const methods = total === 1 ? 'method' : 'methods';
  return `${total} ${methods} in ${withMoves.length} ${withMoves.length === 1 ? 'car' : 'cars'}`;
}

function carBlock(car: CarDates, lines: string[]): string[] {
  return ['', car.title, `  Path: ${car.folder}`, ...lines];
}

export function formatMoves(cars: CarDates[]): string[] {
  return cars
    .filter((car) => car.moves.length > 0)
    .flatMap((car) => carBlock(car, car.moves.map(formatMove)));
}

export function formatReport(cars: CarDates[], gameDay: string): string {
  const toConfirm = cars.filter((car) => car.toConfirm.length > 0);
  const confirmTotal = toConfirm.reduce((sum, car) => sum + car.toConfirm.length, 0);

  return [
    `OBTAINABLE VIA — OUT OF DATE (game day ${gameDay})`,
    `Total: ${countMoves(cars)}`,
    ...formatMoves(cars),
    '',
    `TO CONFIRM (${confirmTotal}) — look these up; the text is never changed`,
    ...toConfirm.flatMap((car) =>
      carBlock(
        car,
        car.toConfirm.map(({ name, status }) => `  - [${status}] "${name}"`)
      )
    ),
  ].join('\n');
}