import { enterCar } from '@/scripts/maintenance/upgrades/enterUpgrades/enterCar';
import { createCarMatcher } from '@/scripts/maintenance/upgrades/readUpgrades/cars/matchCar';
import { readPictureCars } from '@/scripts/maintenance/upgrades/readUpgrades/cars/readPictureCars';
import { readUpgradeCars } from '@/scripts/maintenance/upgrades/readUpgrades/cars/readUpgradeCars';
import { findPictures, readPictureFilters } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import { buildResults } from '@/scripts/maintenance/upgrades/readUpgrades/results/buildResults';
import { readSavedPictures } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readAllPictures';

function readCarKeys(args: string[]): string[] {
  const keys = args.find((arg) => arg.startsWith('--cars='))?.slice('--cars='.length) ?? '';
  return keys.split(',').map((key) => key.trim().toLowerCase()).filter(Boolean);
}

function main(): void {
  const args = process.argv.slice(2);
  const options = { isDryRun: args.includes('--dry'), replace: args.includes('--replace') };
  const keys = readCarKeys(args);
  if (keys.length === 0) throw new Error('Choose the cars, for example: --cars=pagani_huayra_bc,glickenhaus_007s');

  console.log(options.isDryRun ? 'ENTER UPGRADES · DRY RUN (nothing is saved)\n' : 'ENTER UPGRADES · SAVING\n');
  const cars = readUpgradeCars();
  const pictures = readSavedPictures(findPictures(readPictureFilters(args)));
  const results = buildResults(pictures, createCarMatcher(cars), readPictureCars(cars));

  for (const key of keys) {
    const result = results.cars.get(key);
    console.log(result ? enterCar(result, options) : `❌ ${key}: no pictures read yet, or the key is wrong\n`);
  }
}

try {
  main();
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}