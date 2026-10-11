// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { DECORATIONS, defaultAppearance, loadAppearance, parseAppearance, saveAppearance } from "./appearance";
import { decorationMarkup } from "./decorations";

describe("appearance settings", () => {
  it("starts with Blush and no decoration, calm only if the device asks for less motion", () => {
    expect(defaultAppearance(false)).toEqual({ theme: "blush", decoration: "none", calm: false });
    expect(defaultAppearance(true).calm).toBe(true);
  });

  it("remembers the chosen theme, decoration, and calm setting after a refresh", () => {
    const chosen = { theme: "ocean", decoration: "ripples", calm: true } as const;
    saveAppearance(chosen, localStorage);
    expect(loadAppearance(defaultAppearance(false), localStorage)).toEqual(chosen);
  });

  it("falls back to defaults for missing or unknown saved values", () => {
    const fallback = defaultAppearance(false);
    expect(parseAppearance(undefined, fallback)).toEqual(fallback);
    expect(parseAppearance({ theme: "neon", decoration: "snow", calm: "yes" }, fallback)).toEqual({
      theme: "blush",
      decoration: "snow",
      calm: false,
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
