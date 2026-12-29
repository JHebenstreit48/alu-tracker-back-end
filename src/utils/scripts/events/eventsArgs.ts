export function getListArg(name: string): string[] {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  if (!match) return [];

  return match
    .slice(prefix.length)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}