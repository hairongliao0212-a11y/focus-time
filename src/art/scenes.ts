import type { ArtStyleId } from "../appearance";
import { surrealismScene } from "./surrealism";

const SCENES: Record<Exclude<ArtStyleId, "classic">, () => string> = {
  surrealism: surrealismScene,
};

/** The scenery for an art style, drawn behind the page; built from fixed shapes only, never from user input. */
export function artScene(style: Exclude<ArtStyleId, "classic">): string {
  return SCENES[style]();
}
