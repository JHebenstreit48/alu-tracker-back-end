import { findImportRarity, findRankGainBox, findSelectedRow } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import { hasPhoneLayout, loadPicture } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/loadPicture';
import type { TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import { readImportScreen } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readImportScreen';
import { readStageScreen } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readStageScreen';
import type { Reading } from '@/types/scripts/maintenance/upgrades';

export async function readPicture(file: string, reader: TextReader): Promise<Reading> {
  const picture = await loadPicture(file);
  if (!hasPhoneLayout(picture)) return { kind: 'other', reason: `different size (${picture.width} x ${picture.height})` };

  const green = findRankGainBox(picture);
  const row = findSelectedRow(picture);
  if (green && row >= 0) return readStageScreen(picture, reader, row, green);

  const rarity = row < 0 ? findImportRarity(picture) : null;
  if (rarity) return readImportScreen(picture, reader, rarity);
  return { kind: 'other', reason: row >= 0 ? 'no rank gain on the screen' : 'not an upgrade or import screen' };
}