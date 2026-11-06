import { describe, expect, it } from "vitest";
import themesCss from "./themes.css?raw";

/** Each theme block in themes.css (light and dark) as its variables, e.g. { "--card": "#ffffff", ... }. */
function themeBlocks(): Record<string, string>[] {
  return [...themesCss.matchAll(/\{([^{}]*)\}/g)].map(([, body]) =>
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
});
