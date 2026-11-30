import type { ArtStyleId } from "../appearance";
import { artDecoScene } from "./artDeco";
import { artNouveauScene } from "./artNouveau";
import { cubismScene } from "./cubism";
import { impressionismScene } from "./impressionism";
import { inkWashScene } from "./inkWash";
import { popArtScene } from "./popArt";
import { surrealismScene } from "./surrealism";
import { ukiyoeScene } from "./ukiyoe";

const SCENES: Record<Exclude<ArtStyleId, "classic">, () => string> = {
  surrealism: surrealismScene,
  artNouveau: artNouveauScene,
  popArt: popArtScene,
  cubism: cubismScene,
  artDeco: artDecoScene,
  impressionism: impressionismScene,
  inkWash: inkWashScene,
  ukiyoe: ukiyoeScene,
};

/** The scenery for an art style, drawn behind the page; built from fixed shapes only, never from user input. */
export function artScene(style: Exclude<ArtStyleId, "classic">): string {
  return SCENES[style]();
}
