// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { clampPosition, loadCompact, loadPosition, saveCompact, savePosition } from "./playerLayout";
import { MAX_RECENT, addRecent, loadRecent, removeRecent, saveRecent, setRecentTitle } from "./musicHistory";
import { parseYouTubeId, playerErrorMessage } from "./youtube";

const ID = "dQw4w9WgXcQ";

describe("reading YouTube links", () => {
  it("finds the video in every common link format", () => {
    for (const link of [
      `https://www.youtube.com/watch?v=${ID}`,
      `https://youtube.com/watch?v=${ID}&t=42s&list=PL123`,
      `https://m.youtube.com/watch?v=${ID}`,
      `https://music.youtube.com/watch?v=${ID}`,
      `https://youtu.be/${ID}?si=abc`,
      `https://www.youtube.com/shorts/${ID}`,
      `https://www.youtube.com/embed/${ID}`,
      `https://www.youtube.com/live/${ID}`,
      `youtube.com/watch?v=${ID}`,
      `  ${ID}  `,
    ]) {
      expect(parseYouTubeId(link), link).toBe(ID);
    }
  });

  it("rejects text that isn't a YouTube video link", () => {
    for (const text of ["", "hello", "https://vimeo.com/123456", "https://www.youtube.com/playlist?list=PL123", "https://youtu.be/short"]) {
      expect(parseYouTubeId(text), text).toBeNull();
    }
  });

  it("explains when a video can't be embedded", () => {
    expect(playerErrorMessage(150)).toContain("doesn't allow it to play outside YouTube");
  });
});

describe("recently played", () => {
  it("puts the newest video first without duplicates, keeping at most five", () => {
    let recent = addRecent([], "aaaaaaaaaaa");
    recent = setRecentTitle(recent, "aaaaaaaaaaa", "Lofi beats");
    recent = addRecent(recent, "bbbbbbbbbbb");
    recent = addRecent(recent, "aaaaaaaaaaa");
    expect(recent.map((video) => video.videoId)).toEqual(["aaaaaaaaaaa", "bbbbbbbbbbb"]);
    expect(recent[0].title).toBe("Lofi beats");

    for (let i = 0; i < 10; i++) recent = addRecent(recent, `video${i}`.padEnd(11, "x"));
    expect(recent).toHaveLength(MAX_RECENT);
  });

  it("removes a video and survives a page refresh", () => {
    const recent = removeRecent(addRecent(addRecent([], "aaaaaaaaaaa"), "bbbbbbbbbbb"), "aaaaaaaaaaa");
    saveRecent(recent, localStorage);
    expect(loadRecent(localStorage)).toEqual([{ videoId: "bbbbbbbbbbb", title: null }]);
  });
});

describe("dragging the player", () => {
  const size = { width: 356, height: 230 };
  const phone = { width: 375, height: 812 };

  it("keeps the player fully on screen when dragged past an edge", () => {
    expect(clampPosition({ x: -200, y: -50 }, size, phone)).toEqual({ x: 8, y: 8 });
    expect(clampPosition({ x: 900, y: 2000 }, size, phone)).toEqual({ x: 11, y: 574 });
  });

  it("leaves a position that's already on screen alone", () => {
    expect(clampPosition({ x: 10, y: 300 }, size, phone)).toEqual({ x: 10, y: 300 });
  });

  it("remembers where the player was moved, ignoring damaged data", () => {
    savePosition({ x: 20, y: 40 }, localStorage);
    expect(loadPosition(localStorage)).toEqual({ x: 20, y: 40 });
    localStorage.setItem("focus-timer.music-position", '{"x":"left"}');
    expect(loadPosition(localStorage)).toBeNull();
  });
});

describe("compact player", () => {
  it("starts at normal size and remembers when it was made compact", () => {
    localStorage.clear();
    expect(loadCompact(localStorage)).toBe(false);
    saveCompact(true, localStorage);
    expect(loadCompact(localStorage)).toBe(true);
  });
});
