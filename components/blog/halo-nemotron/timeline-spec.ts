/* What a before/after timeline draws: lanes of blocks on one clock, each block belonging to a part. */

export type Kind = "compute" | "comm" | "host" | "compile" | "scale" | "wait" | "reuse";
export type Block = { lane: number; start: number; dur: number; kind: Kind; half?: boolean; part?: string | string[] };
export type Panel = { lanes: string[]; blocks: Block[]; phases?: { at: number; label: string }[] };
export type Part = { id: string; base: string | null; ours: string | null };
export type Change = { label: string; parts: string[] };

/* Helpers for writing specs: a run of equal blocks on one lane, with a gap between them. */
export function run(
  lane: number,
  start: number,
  n: number,
  dur: number,
  gap: number,
  kind: Kind,
  part?: string,
  half?: boolean,
): Block[] {
  return Array.from({ length: n }, (_, i) => ({ lane, start: start + i * (dur + gap), dur, kind, part, half }));
}
export const runEnd = (start: number, n: number, dur: number, gap: number) => start + n * dur + (n - 1) * gap;
