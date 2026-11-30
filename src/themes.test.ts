import { describe, expect, it } from "vitest";
import artDecoCss from "./art/artDeco.css?raw";
import artNouveauCss from "./art/artNouveau.css?raw";
import cubismCss from "./art/cubism.css?raw";
import impressionismCss from "./art/impressionism.css?raw";
import inkWashCss from "./art/inkWash.css?raw";
import popArtCss from "./art/popArt.css?raw";
import surrealismCss from "./art/surrealism.css?raw";
import styleCss from "./style.css?raw";
import themesCss from "./themes.css?raw";
import ukiyoeCss from "./art/ukiyoe.css?raw";

/** Each block of color variables in a stylesheet (light and dark), e.g. { "--card": "#ffffff", ... }. */
function themeBlocks(css: string = themesCss): Record<string, string>[] {
  return [...css.matchAll(/\{([^{}]*)\}/g)].map(([, body]) =>
    Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, name, value]) => [name, value])),
  );
}

/** How much a color stands out from another, from 1 (the same) to 21 (black on white), as in accessibility guidelines. */
function contrast(first: string, second: string): number {
  const luminance = (hex: string) => {
    const [red, green, blue] = [1, 3, 5].map((start) => {
      const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("stylesheets", () => {
  it("never give two animations the same name, since the later one would silently replace the other everywhere", () => {
    const sheets = [
      styleCss,
      themesCss,
      surrealismCss,
      artNouveauCss,
      popArtCss,
      cubismCss,
      artDecoCss,
      impressionismCss,
      inkWashCss,
      ukiyoeCss,
    ];
    const names = sheets.flatMap((css) => [...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name));
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });
});

describe("theme colors", () => {
  it("gives every theme, light and dark, four readable colors for the 25-minute message", () => {
    const blocks = themeBlocks();
    expect(blocks).toHaveLength(12);
    for (const block of blocks) {
      for (const name of ["--word-1", "--word-2", "--word-3", "--word-4"]) {
        expect(block[name], `${name} next to card ${block["--card"]}`).toBeDefined();
        // 3:1 is the guideline for large bold text, which the message is.
        expect(contrast(block[name], block["--card"])).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it.each([
    ["Surrealism", surrealismCss],
    ["Art Nouveau", artNouveauCss],
    ["Pop art", popArtCss],
    ["Cubism", cubismCss],
    ["Art Deco", artDecoCss],
    ["Impressionism", impressionismCss],
    ["Ink wash", inkWashCss],
    ["Ukiyo-e", ukiyoeCss],
  ])("gives %s readable text, timer and message colors by day and by night", (_, css) => {
    const palettes = themeBlocks(css).filter((block) => block["--card"] !== undefined);
    expect(palettes).toHaveLength(2);
    for (const block of palettes) {
      expect(contrast(block["--text"], block["--card"])).toBeGreaterThanOrEqual(4.5);
      for (const name of ["--timer", "--word-1", "--word-2", "--word-3", "--word-4"]) {
        expect(contrast(block[name], block["--card"]), name).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it.each([
    ["surrealism", surrealismCss],
    ["artNouveau", artNouveauCss],
    ["popArt", popArtCss],
    ["cubism", cubismCss],
    ["artDeco", artDecoCss],
    ["impressionism", impressionismCss],
    ["inkWash", inkWashCss],
    ["ukiyoe", ukiyoeCss],
  ])(
    "gives %s two symbols of its own: one for the subtitle, a different one for the all-caught-up message",
    (style, css) => {
      const symbol = (mark: string) =>
        css.match(new RegExp(`data-art="${style}"\\] \\.${mark}::before \\{\\s*content: "(.+?)"`))?.[1];
      const [subtitle, done] = [symbol("style-mark"), symbol("done-mark")];
      expect(subtitle).toBeDefined();
      expect(done).toBeDefined();
      expect(subtitle).not.toBe("♡");
      expect(done).not.toBe("✧");
      expect(done).not.toBe(subtitle);
    },
  );
});
