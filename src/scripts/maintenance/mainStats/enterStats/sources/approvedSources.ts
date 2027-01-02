export const IN_GAME_SOURCE = 'My own in-game research';

export const MAIN_SOURCES = ['A9 Garage', 'ASEC'];

const VIDEO_SOURCES = [
  'Nox Fury Patch Notes Video',
  'GamingWithAwesome Patch Notes Video',
  'Tune, Race, Repeat! Patch Notes Video',
];

export const PROOF_SOURCES = [IN_GAME_SOURCE, ...VIDEO_SOURCES];

const APPROVED_SOURCES = [
  'A9 Garage',
  'ASEC',
  'Asphalt Fandom Wiki',
  'asphalt9.info',
  'Browser AI overview',
  'Community research posts',
  'Community spreadsheet',
  'Discord',
  'Gameloft newsroom',
  'MEI',
  IN_GAME_SOURCE,
  'Official brand site',
  'Official patch notes',
  'Official website news',
  'Reddit community',
  ...VIDEO_SOURCES,
];

const SHORT_NAMES: Record<string, string> = {
  a9: 'A9 Garage',
  'in game': IN_GAME_SOURCE,
  'in-game': IN_GAME_SOURCE,
};

export function findApprovedSource(name: string): string | null {
  const lower = name.trim().toLowerCase();
  return SHORT_NAMES[lower] ?? APPROVED_SOURCES.find((source) => source.toLowerCase() === lower) ?? null;
}

export function splitSourceNames(text: string): string[] {
  const protectedText = text.replace(/Tune, Race, Repeat!/gi, 'Tune; Race; Repeat!');
  return protectedText
    .split(',')
    .map((name) => name.replace(/;/g, ',').trim())
    .filter(Boolean);
}