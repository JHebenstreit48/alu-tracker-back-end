import { createCarMatcher } from '@/scripts/maintenance/upgrades/readUpgrades/cars/matchCar';
import { readPictureCars } from '@/scripts/maintenance/upgrades/readUpgrades/cars/readPictureCars';
import { readUpgradeCars } from '@/scripts/maintenance/upgrades/readUpgrades/cars/readUpgradeCars';
import { findPictures, readPictureFilters } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import { buildResults } from '@/scripts/maintenance/upgrades/readUpgrades/results/buildResults';
import { formatReport } from '@/scripts/maintenance/upgrades/readUpgrades/results/formatReport';
import { readAllPictures } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readAllPictures';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  console.log('UPGRADE PICTURES · DRY RUN (no car files or pictures are changed)\n');

  const files = findPictures(readPictureFilters(args));
  if (files.length === 0) {
    console.log('No matching IMG_ pictures found in input/screenshots.');
    return;
  }

  const pictures = await readAllPictures(files, args.includes('--again'));
  const cars = readUpgradeCars();
  const results = buildResults(pictures, createCarMatcher(cars), readPictureCars(cars));
  console.log(`\n${formatReport(results)}`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});