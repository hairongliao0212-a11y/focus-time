import { loadJson } from "./storage";

const STORAGE_KEY = "focus-timer.music-position";
/** Space kept between a dragged window and the screen edge. */
const EDGE_MARGIN = 8;

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

/** Keeps a window of the given size fully on screen, at least a small margin from every edge. */
export function clampPosition(position: Position, size: Size, viewport: Size): Position {
  const maxX = Math.max(EDGE_MARGIN, viewport.width - size.width - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, viewport.height - size.height - EDGE_MARGIN);
  return {
    x: Math.min(Math.max(position.x, EDGE_MARGIN), maxX),
    y: Math.min(Math.max(position.y, EDGE_MARGIN), maxY),
  };
}

export function savePosition(position: Position, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(position));
}

/** The saved position, or null if none was saved or the data is damaged. */
export function loadPosition(storage: Storage = localStorage): Position | null {
  const saved = loadJson(STORAGE_KEY, storage);
  if (typeof saved !== "object" || saved === null) return null;
  const { x, y } = saved as Record<string, unknown>;
  return typeof x === "number" && typeof y === "number" && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

const COMPACT_KEY = "focus-timer.music-compact";

export function saveCompact(compact: boolean, storage: Storage = localStorage): void {
  storage.setItem(COMPACT_KEY, JSON.stringify(compact));
}

/** Whether the player was left in its small, quiet size; normal size unless saved otherwise. */
export function loadCompact(storage: Storage = localStorage): boolean {
  return loadJson(COMPACT_KEY, storage) === true;
}
