// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { THEMES } from "./appearance";
import { milestonePhrase } from "./encouragement";

// jsdom has no canvas, so the confetti library is replaced with a stand-in.
vi.mock("canvas-confetti", () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));

const { celebrateMilestone, clearMilestone, placeMilestone } = await import("./milestoneCelebration");
const layer = document.createElement("div");

describe("25-minute celebration", () => {
  afterEach(() => {
    clearMilestone();
    vi.useRealTimers();
  });

  it("keeps the words readable for 10 seconds before they scatter", () => {
    vi.useFakeTimers();
    celebrateMilestone(["25", "min", "of", "focus"], ["#000"], { slot: layer });

    vi.advanceTimersByTime(9_000);
    expect(layer.querySelector(".milestone:not(.scatter)")).not.toBeNull();

    vi.advanceTimersByTime(2_000);
    expect(layer.querySelector(".milestone.scatter")).not.toBeNull();
  });

  it("marks the words with numbers in them, so a style can set them apart", () => {
    celebrateMilestone(["45", "minutes", "of", "focus."], ["#000"], { slot: layer });
    const numerals = [...layer.querySelectorAll(".milestone-word.numeral")].map((word) => word.textContent);
    expect(numerals).toEqual(["45"]);
  });

  it("disappears completely when cleared, as when Done is tapped", () => {
    celebrateMilestone(["Keep", "going"], ["#000"], { slot: layer });
    clearMilestone();
    expect(layer.children).toHaveLength(0);
  });

  it("paints neighbouring words in different colors", () => {
    celebrateMilestone(
      ["25", "min", "of", "focus", "🌸", "Great", "job!"],
      ["#111111", "#222222", "#333333", "#444444"],
      {
        slot: layer,
      },
    );
    const colors = [...layer.querySelectorAll<HTMLElement>(".milestone-word")].map((word) => word.style.color);
    expect(colors).toHaveLength(7);
    colors.slice(1).forEach((color, index) => expect(color).not.toBe(colors[index]));
  });

  it("shows inside the task's box in the task list, and stays there when the list is redrawn", () => {
    const slot = document.createElement("div");
    celebrateMilestone(["Keep", "going"], ["#111"], { taskId: "chem", slot });
    expect(slot.querySelector(".milestone")).not.toBeNull();
    expect(layer.children).toHaveLength(0);

    const redrawnSlot = document.createElement("div");
    placeMilestone("other-task", redrawnSlot);
    expect(redrawnSlot.children).toHaveLength(0);
    placeMilestone("chem", redrawnSlot);
    expect(redrawnSlot.querySelector(".milestone")).not.toBeNull();

    clearMilestone();
    expect(redrawnSlot.children).toHaveLength(0);
  });

  it("uses only one emoji: the theme's, after the focus time", () => {
    for (const { id } of THEMES) {
      for (let step = 0; step < 10; step++) {
        expect(milestonePhrase(id, () => step / 10)).not.toMatch(/\p{Extended_Pictographic}/u);
      }
    }
  });
});
