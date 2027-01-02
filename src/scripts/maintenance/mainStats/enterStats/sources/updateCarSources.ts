const SOURCES = /("sources"\s*:\s*\[)([^\]]*)(\])/;

export interface SourcesUpdate {
  text: string;
  added: string[];
  hasField: boolean;
}

function joinSources(inside: string, added: string[]): string {
  const quoted = added.map((name) => JSON.stringify(name));
  if (inside.trim() === '') return quoted.join(', ');

  const lineStart = /(\r?\n[ \t]*)"/.exec(inside);
  const separator = lineStart ? `,${lineStart[1]}` : ', ';
  const content = inside.trimEnd();
  const ending = inside.slice(content.length);
  return `${[content, ...quoted].join(separator)}${ending}`;
}

export function updateCarSources(text: string, sourceNames: string[]): SourcesUpdate {
  const match = SOURCES.exec(text);
  if (!match) return { text, added: [], hasField: false };

  const current = JSON.parse(`[${match[2]}]`) as string[];
  const added = sourceNames.filter((name) => !current.includes(name));
  if (added.length === 0) return { text, added, hasField: true };

  const updated = text.replace(SOURCES, () => `${match[1]}${joinSources(match[2], added)}${match[3]}`);
  return { text: updated, added, hasField: true };
}