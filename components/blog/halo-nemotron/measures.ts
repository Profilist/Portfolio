/* Measurements beside the prose, placed with <!-- figure:m-<id> --> right under the claim each backs. */

export type Cell = { name: string; value: number; unit: string; ours?: boolean };
export type Measure = { label: string; setup: string; cells: Cell[] };

export const MEASURES: Record<string, Measure> = {
  "mamba-scan": {
    label: "Scan (forward + backward)",
    setup: "Measured on one Mamba-2 block at 6 × 8k tokens on one B200",
    cells: [
      { name: "Base", value: 67.15, unit: "ms" },
      { name: "Flash Linear Attention", value: 17.08, unit: "ms" },
      { name: "Ours", value: 9.02, unit: "ms", ours: true },
    ],
  },
  "gluon-conv": {
    label: "Causal conv (forward)",
    setup: "Measured on one causal conv at 6 × 8k tokens on one B200",
    cells: [
      { name: "Triton", value: 342.3, unit: "µs" },
      { name: "Gluon", value: 244.4, unit: "µs", ours: true },
    ],
  },
  unroll: {
    label: "One backward kernel (the C·Bᵀ gradient)",
    setup: "Measured on one Mamba-2 block at 1 × 8k tokens on one B200",
    cells: [
      { name: "One head at a time", value: 0.32, unit: "ms", ours: true },
      { name: "All 8 heads at once", value: 0.69, unit: "ms" },
    ],
  },
  "moe-sync": {
    label: "Training step (4k × 1)",
    setup: "Measured on the full training step at 4k × 1 on 8x B200",
    cells: [
      { name: "Host sync before dispatch", value: 27789, unit: "tok/s" },
      { name: "Sync-free", value: 32788, unit: "tok/s", ours: true },
    ],
  },
  "moe-experts": {
    label: "One MoE layer's experts (forward + recompute + backward)",
    setup: "Measured on one MoE layer at 8k tokens per GPU on one B200",
    cells: [
      { name: "torch grouped GEMMs", value: 3.736, unit: "ms" },
      { name: "quack grouped GEMMs", value: 3.241, unit: "ms", ours: true },
    ],
  },
  "moe-overlap": {
    label: "Training step (8k × 1)",
    setup: "Measured on the full training step at 8k × 1 on 8x B200, one launch each",
    cells: [
      { name: "No overlap", value: 34865, unit: "tok/s" },
      { name: "Overlapped", value: 36651, unit: "tok/s", ours: true },
    ],
  },
  "mx-mamba": {
    label: "Training step (8k × 1)",
    setup: "Measured on the full training step at 8k × 1 on 8x B200",
    cells: [
      { name: "BF16 Mamba projections", value: 36651, unit: "tok/s" },
      { name: "MXFP8 Mamba projections", value: 37539, unit: "tok/s", ours: true },
    ],
  },
  "mx-threshold": {
    label: "Training step (8k × 1)",
    setup: "Measured on the full training step at 8k × 1 on 8x B200",
    cells: [
      { name: "Expert MXFP8 from 2k rows", value: 34789, unit: "tok/s" },
      { name: "From 4k rows", value: 36651, unit: "tok/s", ours: true },
    ],
  },
  "mx-lmhead": {
    label: "Mean-loss allowance used (32k × 1)",
    setup: "Share of the kit's 0.5% mean-loss allowance, measured on 8x B200",
    cells: [
      { name: "LM head in MXFP8", value: 0.5, unit: "" },
      { name: "LM head in BF16", value: 0.41, unit: "", ours: true },
    ],
  },
  "graphs-moe": {
    label: "Training step (8k × 1)",
    setup: "Measured on the full training step at 8k × 1 on 8x B200",
    cells: [
      { name: "MoE blocks recomputed", value: 33838, unit: "tok/s" },
      { name: "Recompute skipped", value: 36651, unit: "tok/s", ours: true },
    ],
  },
  "fsdp-gather": {
    label: "Training step (1k × 1)",
    setup: "Measured on the full training step at 1k × 1 on 8x B200",
    cells: [
      { name: "Gathers after the optimizer", value: 14240, unit: "tok/s" },
      { name: "Gathers inside the optimizer step", value: 14684, unit: "tok/s", ours: true },
    ],
  },
  "fsdp-reads": {
    label: "Training step (2k × 1)",
    setup: "Measured on the full training step at 2k × 1 on 8x B200",
    cells: [
      { name: "Metric reads on the main stream", value: 21566, unit: "tok/s" },
      { name: "On a side stream", value: 22045, unit: "tok/s", ours: true },
    ],
  },
  "fsdp-adam8": {
    label: "Training step (1k × 1)",
    setup: "Measured on the full training step at 1k × 1 on 8x B200",
    cells: [
      { name: "8-bit AdamW moments", value: 12570, unit: "tok/s" },
      { name: "BF16 AdamW", value: 13294, unit: "tok/s", ours: true },
    ],
  },
  "launch-precompile": {
    label: "Cold step 1 (1k × 1)",
    setup: "Measured on a cold launch at 1k × 1 on 8x B200 with every compile cache empty",
    cells: [
      { name: "No precompile", value: 40.5, unit: "s" },
      { name: "DeepEP precompiled", value: 16.7, unit: "s", ours: true },
    ],
  },
  "launch-warm": {
    label: "Time to first step",
    setup: "Median over the 11 benchmark points with caches warm, on 8x B200",
    cells: [
      { name: "Base", value: 98.8, unit: "s" },
      { name: "Ours", value: 79.2, unit: "s", ours: true },
    ],
  },
  "prep-dp": {
    label: "Data processing",
    setup: "Measured with the kit's data-processing row on 16 CPUs",
    cells: [
      { name: "Base", value: 3486, unit: "rows/s" },
      { name: "Ours", value: 10990, unit: "rows/s", ours: true },
    ],
  },
  "prep-tok": {
    label: "Tokenization",
    setup: "Measured with the kit's tokenization row on 16 CPUs",
    cells: [
      { name: "Base", value: 3.92, unit: "M tok/s" },
      { name: "Ours", value: 16.03, unit: "M tok/s", ours: true },
    ],
  },
  "scan-kept": {
    label: "Block (forward + backward with recompute)",
    setup: "Measured on one Mamba-2 block at 6 × 8k tokens on one B200",
    cells: [
      { name: "Scan recomputed", value: 29.54, unit: "ms" },
      { name: "Scan outputs kept", value: 28.59, unit: "ms", ours: true },
    ],
  },
};
