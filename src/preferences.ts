export type Preferences = { checkOnStart: boolean; compact: boolean; reducedMotion: boolean };
const defaults: Preferences = { checkOnStart: true, compact: false, reducedMotion: false };

function readHubStorage(key: string): unknown {
  try { return JSON.parse(globalThis.localStorage.getItem(key) ?? 'null'); }
  catch { return null; }
}

export function readFavorites(): string[] {
  const value = readHubStorage('zh-favorites');
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string'))] : [];
}

export function readPreferences(): Preferences {
  const value = readHubStorage('zh-preferences');
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...defaults };
  const saved = value as Partial<Record<keyof Preferences, unknown>>;
  return {
    checkOnStart: typeof saved.checkOnStart === 'boolean' ? saved.checkOnStart : defaults.checkOnStart,
    compact: typeof saved.compact === 'boolean' ? saved.compact : defaults.compact,
    reducedMotion: typeof saved.reducedMotion === 'boolean' ? saved.reducedMotion : defaults.reducedMotion,
  };
}

export function writeHubStorage(key: string, value: unknown): void {
  try { globalThis.localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* Keep the current session usable if storage is blocked or full. */ }
}
