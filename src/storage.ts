export function saveList<T>(key: string, items: T[], storage: Storage): void {
  storage.setItem(key, JSON.stringify(items));
}

/** Reads a saved list, falling back to an empty list if the data is missing or corrupted. */
export function loadList<T>(key: string, storage: Storage): T[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}
