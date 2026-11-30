// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

document.body.innerHTML = `<div id="companion"></div><button id="art-companion" hidden></button>`;
const { ART_COMPANIONS, initArtCompanion, nextReaction, renderArtCompanion } = await import("./artCompanion");
const button = document.querySelector<HTMLButtonElement>("#art-companion")!;

describe("art style companions", () => {
  it.each(Object.entries(ART_COMPANIONS))(
    "%s never reacts the same way twice in a row, and every reaction comes up",
    (_, { reactions }) => {
      let last: string | null = null;
      const seen = new Set<string>();
      for (let step = 0; step < 200; step++) {
        const random = () => (step * 0.37) % 1;
        const reaction = nextReaction(reactions, last, random);
        expect(reaction).not.toBe(last);
        seen.add(reaction);
        last = reaction;
      }
      expect(seen.size).toBe(reactions.length);
    },
  );

  it("shows only for an art style, and only when companions are on", () => {
    renderArtCompanion("surrealism", true);
    expect(button.hidden).toBe(false);
    expect(button.getAttribute("aria-label")).toContain("clock");
    renderArtCompanion("surrealism", false);
    expect(button.hidden).toBe(true);
    renderArtCompanion("artNouveau", true);
    expect(button.getAttribute("aria-label")).toContain("dragonfly");
    renderArtCompanion("popArt", true);
    expect(button.getAttribute("aria-label")).toContain("bubble");
    renderArtCompanion("cubism", true);
    expect(button.getAttribute("aria-label")).toContain("guitar");
    renderArtCompanion("artDeco", true);
    expect(button.getAttribute("aria-label")).toContain("lamp");
    renderArtCompanion("impressionism", true);
    expect(button.getAttribute("aria-label")).toContain("girl");
    renderArtCompanion("inkWash", true);
    expect(button.getAttribute("aria-label")).toContain("bird");
    renderArtCompanion("ukiyoe", true);
    expect(button.getAttribute("aria-label")).toContain("cat");
    renderArtCompanion("classic", true);
    expect(button.hidden).toBe(true);
  });

  it("reacts to a tap, and can tell you today's focus time", () => {
    let tapCount = 0;
    initArtCompanion(
      () => 65 * 60_000,
      () => (tapCount++ * 0.37) % 1,
    );
    renderArtCompanion("surrealism", true);
    const reactions = new Set<string>();
    let bubble = "";
    for (let tap = 0; tap < 20; tap++) {
      button.click();
      reactions.add(button.dataset.reaction ?? "");
      if (button.dataset.reaction === "time") bubble = button.querySelector(".art-bubble")?.textContent ?? "";
    }
    expect(reactions.size).toBeGreaterThan(1);
    expect(bubble).toContain("1h 05m");
  });

  it("bends the soft clock smoothly: every shape it moves through matches its resting outline", () => {
    renderArtCompanion("surrealism", true);
    const outline = (d: string) => [d.replace(/[^A-Za-z]/g, ""), (d.match(/-?[\d.]+/g) ?? []).length];
    const morphs = [...button.querySelectorAll('animate[attributeName="d"]')];
    expect(morphs.length).toBeGreaterThan(0);
    for (const morph of morphs) {
      const resting = morph.parentElement!.getAttribute("d")!;
      for (const shape of morph.getAttribute("values")!.split(";")) {
        expect(outline(shape)).toEqual(outline(resting));
      }
    }
  });

  it("starts the bending when a tap makes it drip or wobble", () => {
    renderArtCompanion("surrealism", true);
    const started: string[] = [];
    for (const morph of button.querySelectorAll<SVGElement>("[data-on]")) {
      Object.assign(morph, { beginElement: vi.fn(() => started.push(morph.dataset.on!)) });
    }
    for (let tap = 0; tap < 30 && !(started.includes("drip") && started.includes("wobble")); tap++) button.click();
    expect(started).toContain("drip");
    expect(started).toContain("wobble");
  });

  it("gives the speech bubble a new comic word on every tap", () => {
    renderArtCompanion("popArt", true);
    const { words } = ART_COMPANIONS.popArt;
    const word = () => button.querySelector(".art-word")?.textContent ?? "";
    expect(words).toContain(word());
    let previous = word();
    for (let tap = 0; tap < 12; tap++) {
      button.click();
      expect(words).toContain(word());
      expect(word()).not.toBe(previous);
      previous = word();
    }
  });
});
