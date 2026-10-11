import { loadList, saveList } from "./storage";

const STORAGE_KEY = "focus-timer.recent-music";
export const MAX_RECENT = 5;

export interface RecentVideo {
  videoId: string;
  /** The video's title once YouTube has told us; until then, null. */
  title: string | null;
}

/** Moves a video to the top of the recent list, keeping its known title and at most five entries. */
export function addRecent(recent: RecentVideo[], videoId: string): RecentVideo[] {
  const existing = recent.find((video) => video.videoId === videoId);
  const others = recent.filter((video) => video.videoId !== videoId);
  return [{ videoId, title: existing?.title ?? null }, ...others].slice(0, MAX_RECENT);
}

export function setRecentTitle(recent: RecentVideo[], videoId: string, title: string): RecentVideo[] {
  return recent.map((video) => (video.videoId === videoId ? { ...video, title } : video));
}

export function removeRecent(recent: RecentVideo[], videoId: string): RecentVideo[] {
  return recent.filter((video) => video.videoId !== videoId);
}

export function saveRecent(recent: RecentVideo[], storage: Storage = localStorage): void {
  saveList(STORAGE_KEY, recent, storage);
}

export function loadRecent(storage: Storage = localStorage): RecentVideo[] {
  return loadList<RecentVideo>(STORAGE_KEY, storage);
}
