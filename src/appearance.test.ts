// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { DECORATIONS, THEMES, defaultAppearance, loadAppearance, parseAppearance, saveAppearance } from "./appearance";
import { DEFAULT_LOOK } from "./companionLook";
import { decorationMarkup } from "./decorations";
import { celebrationEmoji, milestonePhrase, randomEncouragement } from "./encouragement";
import { MilestoneTracker, formatFocusLength } from "./milestones";

describe("appearance settings", () => {
  it("starts with the Classic style in Blush and no decoration, calm only if the device asks for less motion", () => {
    expect(defaultAppearance(false)).toEqual({
      artStyle: "classic",
      theme: "blush",
      decoration: "none",
      calm: false,
      milestones: true,
      companion: true,
      look: DEFAULT_LOOK,
    });
    expect(defaultAppearance(true).calm).toBe(true);
  });

  it("remembers the chosen theme, decoration, calm setting, and companion after a refresh", () => {
    const chosen = {
      artStyle: "surrealism",
      theme: "ocean",
      decoration: "ripples",
      calm: true,
      milestones: false,
      companion: false,
      look: { hairColor: "auburn", hairStyle: "ponytail", hairLength: "short", skin: "deep", outfit: "mint", outfitStyle: "skirt" },
    } as const;
    saveAppearance(chosen, localStorage);
    expect(loadAppearance(defaultAppearance(false), localStorage)).toEqual(chosen);
  });

  it("falls back to defaults for missing or unknown saved values", () => {
    const fallback = defaultAppearance(false);
    expect(parseAppearance(undefined, fallback)).toEqual(fallback);
    expect(
      parseAppearance({ artStyle: "graffiti", theme: "neon", decoration: "snow", calm: "yes", milestones: 3 }, fallback),
    ).toEqual({
      artStyle: "classic",
      theme: "blush",
      decoration: "snow",
      calm: false,
      milestones: true,
      companion: true,
      look: DEFAULT_LOOK,
    });
  });
});

describe("edge decorations", () => {
  it("draws something for every design except None", () => {
    for (const { id } of DECORATIONS) {
      expect(decorationMarkup(id) === "").toBe(id === "none");
    }
  });

  it("places snowflakes the same way every time", () => {
    expect(decorationMarkup("snow")).toBe(decorationMarkup("snow"));
  });
});

describe("celebrations", () => {
  it("gives every theme its own emoji and a varied set of messages", () => {
    const emojis = THEMES.map(({ id }) => celebrationEmoji(id));
    expect(new Set(emojis).size).toBe(THEMES.length);
    for (const { id } of THEMES) {
      const messages = new Set([0, 0.2, 0.4, 0.6, 0.8, 0.99].map((value) => randomEncouragement(id, () => value)));
      expect(messages.size).toBe(6);
    }
  });

  it("never mixes another theme's messages in", () => {
    expect(randomEncouragement("ocean", () => 0)).toBe("Another wave conquered! 🐚");
    expect(randomEncouragement("latte", () => 0.99)).toBe("One more done, perfectly roasted. 🫘");
  });
});

describe("focus milestones", () => {
  const INTERVAL = 25 * 60_000;

  it("celebrates once at each 25-minute mark while working", () => {
    const tracker = new MilestoneTracker(INTERVAL);
    expect(tracker.check("chem", 24 * 60_000)).toBeNull();
    expect(tracker.check("chem", 25 * 60_000)).toBe(1);
    expect(tracker.check("chem", 26 * 60_000)).toBeNull();
    expect(tracker.check("chem", 50 * 60_000)).toBe(2);
  });

  it("doesn't replay milestones passed before the app was opened", () => {
    const tracker = new MilestoneTracker(INTERVAL);
    expect(tracker.check("chem", 80 * 60_000)).toBeNull();
    expect(tracker.check("chem", 100 * 60_000)).toBe(4);
  });

  it("keeps each task's milestones separate", () => {
    const tracker = new MilestoneTracker(INTERVAL);
    tracker.check("chem", 0);
    tracker.check("essay", 0);
    expect(tracker.check("essay", 25 * 60_000)).toBe(1);
    expect(tracker.check("chem", 10 * 60_000)).toBeNull();
  });

  it("names the focus length naturally", () => {
    expect(formatFocusLength(25 * 60_000)).toBe("25 minutes");
    expect(formatFocusLength(75 * 60_000)).toBe("1 hour 15 minutes");
    expect(formatFocusLength(120 * 60_000)).toBe("2 hours");
    expect(formatFocusLength(10_000)).toBe("10 seconds");
  });

  it("has a themed nudge for every theme", () => {
    for (const { id } of THEMES) expect(milestonePhrase(id, () => 0).length).toBeGreaterThan(0);
  });
});
