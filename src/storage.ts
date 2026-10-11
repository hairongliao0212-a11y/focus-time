/** Reads and parses a saved value, or returns undefined if it's missing or corrupted. */
export function loadJson(key: string, storage: Storage): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}

export function saveList<T>(key: string, items: T[], storage: Storage): void {
  storage.setItem(key, JSON.stringify(items));
}

/** Reads a saved list, falling back to an empty list if the data is missing or corrupted. */
export function loadList<T>(key: string, storage: Storage): T[] {
  const parsed = loadJson(key, storage);
  return Array.isArray(parsed) ? (parsed as T[]) : [];
}
