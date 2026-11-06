// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { type CompanionLook, DEFAULT_LOOK, lookColors, parseLook } from "./companionLook";

document.body.innerHTML = `<div id="companion"></div>`;
const { ACTIVITIES, companionMarkup, nextActivity } = await import("./companion");

describe("the companion", () => {
  it("always moves on to a different activity", () => {
    for (const current of ACTIVITIES) {
      for (const random of [0, 0.5, 0.99]) expect(nextActivity(current, () => random)).not.toBe(current);
    }
  });

  it("draws every activity in every hairstyle", () => {
    for (const activity of ACTIVITIES) {
      for (const hairStyle of ["bun", "ponytail", "loose"] as const) {
        const markup = companionMarkup(activity, { ...DEFAULT_LOOK, hairStyle });
        expect(markup).toContain(`data-activity="${activity}"`);
        expect(markup).toContain('class="c-hair"');
      }
    }
  });

  it("gives each hairstyle its own bangs", () => {
    const bangs = (["bun", "ponytail", "loose"] as const).map((hairStyle) => {
      const markup = companionMarkup("reading", { ...DEFAULT_LOOK, hairStyle });
      return markup.match(/<path class="c-hair c-bangs" d="([^"]+)"/)?.[1];
    });
    expect(bangs).not.toContain(undefined);
    expect(new Set(bangs).size).toBe(3);
  });

  it("wears the chosen kind of outfit, not only dresses", () => {
    for (const outfitStyle of ["dress", "pants", "skirt"]) {
      const look = { ...DEFAULT_LOOK, outfitStyle } as CompanionLook;
      expect(companionMarkup("reading", look)).toContain(`data-outfit="${outfitStyle}"`);
    }
    const inPants = companionMarkup("laptop", { ...DEFAULT_LOOK, outfitStyle: "pants" } as CompanionLook);
    expect(inPants).toContain('class="c-bottom"');
    expect(parseLook({ outfitStyle: "pants" }).outfitStyle).toBe("pants");
  });

  it("keeps valid saved looks and replaces unknown choices with the default", () => {
    expect(parseLook({ hairColor: "blonde", hairStyle: "mohawk", skin: "tan" })).toEqual({
      ...DEFAULT_LOOK,
      hairColor: "blonde",
      skin: "tan",
    });
    expect(parseLook("broken")).toEqual(DEFAULT_LOOK);
  });

  it("dresses her in the theme's color when clothes match the theme", () => {
    expect(lookColors(DEFAULT_LOOK).outfit).toBe("var(--timer)");
  });
});
