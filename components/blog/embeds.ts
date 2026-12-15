import type { ComponentType } from "react";
import { haloNemotron } from "./halo-nemotron";

/**
 * Interactive pieces of a post, by its slug. A post places a figure with
 * `<!-- figure:<name> -->` on a line of its own, and marks a phrase with a
 * note by linking it to `#note:<id>` (see lib/blog.ts). Figures render with
 * the studio's tokens in light and dark; notes are short numbered lists. A
 * post can also draw its own hover card for the studio index.
 */
export interface PostEmbeds {
  figures: Record<string, ComponentType>;
  notes?: Record<string, string[]>;
  /** The card the studio index shows on hover, in place of the `preview` image; `playing` while it's shown. */
  preview?: ComponentType<{ playing: boolean }>;
}

const EMBEDS: Record<string, PostEmbeds> = {
  "halo-nemotron": haloNemotron,
};

export function postEmbeds(slug: string): PostEmbeds | undefined {
  return EMBEDS[slug];
}
