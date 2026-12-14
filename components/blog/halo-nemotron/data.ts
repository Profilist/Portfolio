/* Every number on the page comes from here. Each block names its source; nothing is estimated.
   Volume paths are on the Modal volume `halo-runs`; local copies are in ../../data/. */

/* ---------- Final scored run ----------
   ced0053d (ours) vs db5cca3f (base), 8x B200 (Modal), Dec 11, relaxed_repeats.py preview, 1 launch a side.
   Sources: ~/Projects/halo-research/2026-12-11-paperwork/drafts/submission.yaml (result.points, conditions),
   /research/2026-12-10-final/report.md (step ms, loss_mean, TTFS), drafts/disclosure.md sections 3 and 8
   (reserved GiB, TTW, step-1 band share). */
export type Point = {
  id: string; // kit point, seq x batch
  seq: string;
  batch: number;
  batchMax: boolean; // the largest batch that fits on base
  base: number; // tokens/s/GPU
  ours: number;
  speedup: number; // kit ratio of tokens/s/GPU
  baseStepMs: number;
  oursStepMs: number;
  baseAlloc: number; // peak allocated GiB
  oursAlloc: number;
  baseReserved: number;
  oursReserved: number;
  baseTtfs: number; // s, launch to end of step 1
  oursTtfs: number;
  baseTtw: number; // s, launch to start of measured window
  oursTtw: number;
  baseLossMean: number;
  oursLossMean: number;
  lossShiftPct: number; // head vs base loss_mean, %
  meanShare: number; // share of the 0.5% mean-loss floor
  step1Share: number; // share of the step-1 band half-width
};

export const POINTS: Point[] = [
  {
    id: "1024x1",
    seq: "1k",
    batch: 1,
    batchMax: false,
    base: 2649.6,
    ours: 14788.0,
    speedup: 5.581,
    baseStepMs: 382.9,
    oursStepMs: 69.3,
    baseAlloc: 35.9,
    oursAlloc: 46.2,
    baseReserved: 41.5,
    oursReserved: 51.1,
    baseTtfs: 94.5,
    oursTtfs: 71.2,
    baseTtw: 96.1,
    oursTtw: 78.9,
    baseLossMean: 0.94906,
    oursLossMean: 0.94895,
    lossShiftPct: -0.012,
    meanShare: 0.02,
    step1Share: 0.19,
  },
  {
    id: "2048x1",
    seq: "2k",
    batch: 1,
    batchMax: false,
    base: 5263.7,
    ours: 23628.4,
    speedup: 4.489,
    baseStepMs: 385.9,
    oursStepMs: 86.6,
    baseAlloc: 35.9,
    oursAlloc: 53.9,
    baseReserved: 42.6,
    oursReserved: 60.8,
    baseTtfs: 95.0,
    oursTtfs: 80.8,
    baseTtw: 96.6,
    oursTtw: 90.8,
    baseLossMean: 0.94255,
    oursLossMean: 0.94262,
    lossShiftPct: 0.007,
    meanShare: 0.01,
    step1Share: 0.09,
  },
  {
    id: "4096x1",
    seq: "4k",
    batch: 1,
    batchMax: false,
    base: 9134.8,
    ours: 32567.7,
    speedup: 3.565,
    baseStepMs: 446.1,
    oursStepMs: 125.1,
    baseAlloc: 36.3,
    oursAlloc: 69.5,
    baseReserved: 46.8,
    oursReserved: 79.2,
    baseTtfs: 98.6,
    oursTtfs: 76.2,
    baseTtw: 100.5,
    oursTtw: 91.2,
    baseLossMean: 0.9258,
    oursLossMean: 0.92585,
    lossShiftPct: 0.005,
    meanShare: 0.01,
    step1Share: 0.02,
  },
  {
    id: "8192x1",
    seq: "8k",
    batch: 1,
    batchMax: false,
    base: 10707.9,
    ours: 38720.6,
    speedup: 3.616,
    baseStepMs: 763.8,
    oursStepMs: 211.4,
    baseAlloc: 39.6,
    oursAlloc: 101.1,
    baseReserved: 48.0,
    oursReserved: 116.3,
    baseTtfs: 123.5,
    oursTtfs: 77.4,
    baseTtw: 126.6,
    oursTtw: 106.0,
    baseLossMean: 0.91947,
    oursLossMean: 0.92021,
    lossShiftPct: 0.08,
    meanShare: 0.16,
    step1Share: 0.0,
  },
  {
    id: "16384x1",
    seq: "16k",
    batch: 1,
    batchMax: false,
    base: 10962.4,
    ours: 41697.0,
    speedup: 3.804,
    baseStepMs: 1494.8,
    oursStepMs: 389.4,
    baseAlloc: 50.3,
    oursAlloc: 79.0,
    baseReserved: 63.1,
    oursReserved: 84.3,
    baseTtfs: 96.9,
    oursTtfs: 78.3,
    baseTtw: 102.9,
    oursTtw: 83.1,
    baseLossMean: 0.90698,
    oursLossMean: 0.90909,
    lossShiftPct: 0.232,
    meanShare: 0.46,
    step1Share: 0.01,
  },
  // seq 32k: its largest batch that fits is 1, so this one launch is both of the row's 32k points.
  {
    id: "32768x1",
    seq: "32k",
    batch: 1,
    batchMax: false,
    base: 10526.6,
    ours: 42219.2,
    speedup: 4.011,
    baseStepMs: 3096.7,
    oursStepMs: 775.9,
    baseAlloc: 71.9,
    oursAlloc: 129.1,
    baseReserved: 84.9,
    oursReserved: 136.0,
    baseTtfs: 100.4,
    oursTtfs: 79.2,
    baseTtw: 112.8,
    oursTtw: 87.7,
    baseLossMean: 0.89317,
    oursLossMean: 0.89511,
    lossShiftPct: 0.217,
    meanShare: 0.43,
    step1Share: 0.09,
  },
  {
    id: "1024x32",
    seq: "1k",
    batch: 32,
    batchMax: true,
    base: 11625.4,
    ours: 52604.4,
    speedup: 4.525,
    baseStepMs: 2806.7,
    oursStepMs: 622.1,
    baseAlloc: 71.8,
    oursAlloc: 128.9,
    baseReserved: 84.3,
    oursReserved: 136.1,
    baseTtfs: 121.4,
    oursTtfs: 82.1,
    baseTtw: 132.7,
    oursTtw: 90.0,
    baseLossMean: 0.91998,
    oursLossMean: 0.92113,
    lossShiftPct: 0.125,
    meanShare: 0.25,
    step1Share: 0.03,
  },
  {
    id: "2048x20",
    seq: "2k",
    batch: 20,
    batchMax: true,
    base: 11729.8,
    ours: 52673.8,
    speedup: 4.491,
    baseStepMs: 3493.2,
    oursStepMs: 776.7,
    baseAlloc: 82.6,
    oursAlloc: 142.0,
    baseReserved: 105.7,
    oursReserved: 149.4,
    baseTtfs: 98.0,
    oursTtfs: 89.9,
    baseTtw: 112.0,
    oursTtw: 99.1,
    baseLossMean: 0.91047,
    oursLossMean: 0.91129,
    lossShiftPct: 0.09,
    meanShare: 0.18,
    step1Share: 0.03,
  },
  {
    id: "4096x11",
    seq: "4k",
    batch: 11,
    batchMax: true,
    base: 11630.9,
    ours: 51204.3,
    speedup: 4.402,
    baseStepMs: 3871.5,
    oursStepMs: 880.2,
    baseAlloc: 88.0,
    oursAlloc: 138.7,
    baseReserved: 123.0,
    oursReserved: 148.9,
    baseTtfs: 98.8,
    oursTtfs: 91.5,
    baseTtw: 114.4,
    oursTtw: 100.9,
    baseLossMean: 0.89524,
    oursLossMean: 0.8966,
    lossShiftPct: 0.152,
    meanShare: 0.3,
    step1Share: 0.02,
  },
  {
    id: "8192x6",
    seq: "8k",
    batch: 6,
    batchMax: true,
    base: 11339.9,
    ours: 50227.2,
    speedup: 4.429,
    baseStepMs: 4323.9,
    oursStepMs: 977.8,
    baseAlloc: 93.3,
    oursAlloc: 137.6,
    baseReserved: 117.7,
    oursReserved: 150.0,
    baseTtfs: 114.1,
    oursTtfs: 81.6,
    baseTtw: 131.4,
    oursTtw: 91.4,
    baseLossMean: 0.89102,
    oursLossMean: 0.89247,
    lossShiftPct: 0.163,
    meanShare: 0.33,
    step1Share: 0.04,
  },
  {
    id: "16384x3",
    seq: "16k",
    batch: 3,
    batchMax: true,
    base: 11029.7,
    ours: 47409.1,
    speedup: 4.298,
    baseStepMs: 4443.1,
    oursStepMs: 1035.0,
    baseAlloc: 93.4,
    oursAlloc: 137.4,
    baseReserved: 125.8,
    oursReserved: 150.1,
    baseTtfs: 101.2,
    oursTtfs: 73.0,
    baseTtw: 119.1,
    oursTtw: 83.0,
    baseLossMean: 0.89006,
    oursLossMean: 0.89145,
    lossShiftPct: 0.157,
    meanShare: 0.31,
    step1Share: 0.02,
  },
];

/* Geometric mean over the 11 points (submission.yaml result.baseline / result.value; preview raw gain line). */
export const GEOMEAN = { base: 8996.0, ours: 38325.9, gain: 4.2603 };

export const FINAL_RUN = {
  ours: "ced0053da4214fd1cd53f53670bfea64148ef22f",
  base: "db5cca3f2f529557a50dc9c76d116469dfbbdb32",
  launches: 51, // 22 measured, 2 warm-ups, 27 base max-batch probes (final/report.md)
  functionMinutes: 146.2,
  modalBill: 158.18, // USD, app halo-final-b84 on Dec 11 UTC (final/report.md)
};

/* ---------- CPU rows ----------
   f500b6b7 vs db5cca3f, 16 pinned CPUs (Modal), 3 repeats a side + 1 warm-up, compare.py run, Dec 11.
   Sources: /research/2026-12-11-fastprep/README.md; drafts/disclosure.md section 9; submission.yaml notes. */
export const CPU_ROWS = [
  {
    row: "nemotron-3.5-lightning-data-processing-cpu16",
    short: "Data processing",
    unit: "rows/s",
    base: 3486.0,
    ours: 10990.2,
    gain: 3.1527,
    baseExit: 56.9,
    oursExit: 35.8,
  },
  {
    row: "nemotron-3.5-lightning-tokenization-cpu16",
    short: "Tokenization",
    unit: "tokens/s",
    base: 3923627.5,
    ours: 16031735.1,
    gain: 4.0859,
    baseExit: 54.1,
    oursExit: 33.3,
  },
];

/* ---------- Launch ----------
   Cold: ced0053d only, every compile cache empty, 8x B200, Dec 11. Source: /research/2026-12-11-coldcheck/report.md.
   "Precompile broken" is 37c3a8b4, where DeepEP's precompile raised on every rank. */
export const COLD = [
  { id: "1024x1", coldTtfs: 144.4, warmTtfs: 72.6, coldStep1: 16.7, coldStep1Broken: 40.5, kernels: 14 },
  { id: "8192x6", coldTtfs: 132.3, warmTtfs: 75.1, coldStep1: 18.1, coldStep1Broken: 42.3, kernels: 11 },
];
/* Longest load-time warm-up part on a cold launch: 43–50 s on Dec 10's c1/c2, 10.3–10.5 s at ced0053d (coldcheck report). */
export const WARMUP_LONGEST = { before: "43–50", after: "10.3–10.5" };

/* ---------- H100 ----------
   cccfcef2 vs db5cca3f, 8x H100 80 GB (Modal), Dec 10, one launch a side, hopper-1.3.0.
   Source: /research/2026-12-10-h100/report.md. Base's largest batches on 80 GB differ from B200's. */
export const H100 = [
  { id: "1024x16", base: 7086, ours: 17795, speedup: 2.52, baseAlloc: 50.3, oursAlloc: 59.7, shift: 0.048 },
  { id: "2048x12", base: 7238, ours: 17527, speedup: 2.43, baseAlloc: 61.1, oursAlloc: 60.0, shift: 0.028 },
  { id: "4096x7", base: 7215, ours: 17139, speedup: 2.37, baseAlloc: 66.5, oursAlloc: 59.8, shift: 0.025 },
  { id: "8192x1", base: 6495, ours: 14957, speedup: 2.28, baseAlloc: 39.6, oursAlloc: 64.4, shift: -0.013 },
  { id: "8192x3", base: 7044, ours: 16846, speedup: 2.39, baseAlloc: 61.1, oursAlloc: 59.7, shift: -0.007 },
  { id: "16384x1", base: 6773, ours: 16175, speedup: 2.39, baseAlloc: 50.3, oursAlloc: 59.2, shift: -0.034 },
  { id: "32768x1", base: null, ours: 14591, speedup: null, baseAlloc: null, oursAlloc: 63.6, shift: null },
] as const;

/* ---------- Where base spent its time ----------
   No full-step profile of db5cca3f itself was taken. What exists:
   (a) base step times per point: the final run (above, baseStepMs);
   (b) one Lightning Mamba block, base's fp32 PyTorch scan vs ours, 1x B200, Dec 1:
       ~/Projects/halo-research/2026-12-01-direction/kernel-notes.md ("Measurements");
   (c) MoE phases at c2aaa54e, 8x B200, Dec 2: Mamba already replaced, MoE still base's code:
       ~/Projects/halo-research/2026-12-02-research/context.md. */
export const BASE_MAMBA_BLOCK = [
  // scan fwd+bwd ms: base / ours / fla; block reentrant ms: base / ours (scan+norm+replay)
  { shape: "1x8192", scanBase: 11.42, scanOurs: 1.72, scanFla: 3.06, blockBase: 20.84, blockOurs: 5.16 },
  { shape: "6x8192", scanBase: 67.15, scanOurs: 9.02, scanFla: 17.08, blockBase: 122.2, blockOurs: 28.59 },
  { shape: "1x32768", scanBase: 46.41, scanOurs: 6.11, scanFla: 11.64, blockBase: 83.84, blockOurs: 19.47 },
];
/* 1x1024 left out: kernel-notes flags that run as slow on every arm ("rerun before quoting"). */

export const BASE_MOE_PHASES = {
  // ms per step, summed over 23 MoE layers, forward / recompute / backward; c2aaa54e (MoE = base code)
  span: { "8192x1": 428.5, "8192x6": 2113 },
  moeTotal: { "8192x1": 236, "8192x6": 1327 },
  rows: [
    { phase: "DeepEP dispatch, incl. waiting", a: "16.5 / – / 10.7", b: "67.3 / – / 65.4" },
    { phase: "DeepEP combine", a: "19.5 / – / 23.6", b: "115.0 / – / 142.5" },
    { phase: "of which pad copies", a: "6.4 / – / 6.5", b: "37.2 / – / 39.0" },
    { phase: "Expert GEMMs, up and down", a: "15.0 / 15.0 / 31.2", b: "99.4 / 98.6 / 203.6" },
    { phase: "relu², eager", a: "2.7 / 2.8 / 6.4", b: "16.0 / 16.5 / 37.7" },
    { phase: "Router, fp32 GEMM and top-k", a: "6.0 / 8.1 / 10.0", b: "32.7 / 38.8 / 50.0" },
    { phase: "Shared expert", a: "6.3 / 5.4 / 11.5", b: "32.0 / 32.8 / 69.3" },
    { phase: "Permute, unpermute, sort", a: "7.8 / 8.0 / 6.3", b: "45.5 / 48.7 / 36.4" },
    { phase: "Router and shared grad all-reduces", a: "– / – / 19.8", b: "– / – / 56.8" },
    { phase: "Other (strided adds, casts)", a: "1.8 / 1.4 / 0.5", b: "9.7 / 8.5 / 2.7" },
  ],
};

/* ---------- Where the base spends its time (Finding the bottlenecks) ----------
   Step: Halo's own profile of Lightning, one forward + backward at 8k tokens per GPU ("Mamba 58% of fwd+bwd at 8k";
   ~/Projects/halo-research/2026-12-01-direction/minutes.md).
   Mamba-2 block: torch-profiler GPU time of one base (db5cca3f) Lightning Mamba-2 block at 1x8192 on one B200, forward +
   recompute + backward under the scoped reentrant checkpoint, Dec 13: scan 15.64 ms (78.67%), norms 2.09 (gated 1.95 +
   block 0.15; 10.53%), projections 1.63 (8.18%), conv 0.22 (1.13%), other 0.30 (1.49%) of 19.88 ms; 6x8192 gives the
   same split within 0.5 points. Source: /research/2026-12-13-mamba-base-profile/ on halo-runs (profile.jsonl).
   MoE layer: BASE_MOE_PHASES at 8192x1 summed over forward / recompute / backward and grouped:
   dispatch + combine + router/shared grad all-reduces 90.1 ms, expert GEMMs + relu² 73.1, router + permute/sort 46.2,
   shared expert + other 26.9, of 236.3 ms. */
export const BASE_SHARES = {
  step: [
    { label: "Mamba-2", pct: 58 },
    { label: "MoE", pct: 36 },
    { label: "Attention and LM head", pct: 6 },
  ],
  mamba: [
    { label: "Scan", pct: 79 },
    { label: "Norms", pct: 11 },
    { label: "Projections", pct: 8 },
    { label: "Conv", pct: 1 },
    { label: "Other", pct: 1 },
  ],
  moe: [
    { label: "Moving tokens between GPUs, incl. waiting on the CPU", pct: 38 },
    { label: "Expert GEMMs", pct: 31 },
    { label: "Routing and reshuffling", pct: 20 },
    { label: "Shared expert and other", pct: 11 },
  ],
};

/* ---------- What each piece contributes ----------
   Arms against the head in the same job, 8x B200. Negative = slower than the run2 head (b388a42a).
   "Off": a default turned off. Sources: /research/2026-12-08-run2/results_compare.md (run2, head b388a42a),
   arm environments from /research/2026-12-08-run2/plan.md ("The arms"). */
export const ABLATION_OFF = [
  {
    what: "Sync-free dispatch budget 2,048 instead of 8,192",
    env: "HALO_EP_SYNC_FREE_TOKENS=2048",
    point: "4096x1",
    n: 1,
    delta: -13.45,
  },
  {
    what: "MoE blocks recomputed under their graphs",
    env: "HALO_EP_GRAPHS_NO_RECOMPUTE=0",
    point: "8192x1",
    n: 1,
    delta: -7.68,
  },
  { what: "Graphed MoE overlap off", env: "HALO_EP_GRAPH_OVERLAP=0", point: "4096x1", n: 1, delta: -4.55 },
  { what: "Graphed MoE overlap off", env: "HALO_EP_GRAPH_OVERLAP=0", point: "8192x1", n: 1, delta: -4.87 },
  {
    what: "Wide FSDP2 units only to 4,096 tokens",
    env: "HALO_FSDP_SHORT_FORWARD_TOKENS=4096",
    point: "8192x1",
    n: 1,
    delta: -2.72,
  },
  { what: "Block pre-norm kernel off", env: "HALO_NEMOTRON_H_BLOCK_NORM=0", point: "4096x1", n: 1, delta: -2.77 },
  {
    what: "Router and shared expert back on hooks",
    env: "HALO_EP_FSDP_REPLICATED=0",
    point: "2048x1",
    n: 1,
    delta: -2.6,
  },
  {
    what: "Step metric reads back on the main stream",
    env: "HALO_STEP_TAIL_READS=0",
    point: "2048x1",
    n: 1,
    delta: -2.17,
  },
  { what: "MXFP8 receive cache off", env: "HALO_EP_MXFP8_RECV_CACHE=0", point: "8192x6", n: 1, delta: -1.77 },
  { what: "Graph zero-copy off", env: "HALO_GRAPH_ZERO_COPY=0", point: "1024x1", n: 1, delta: -1.71 },
  {
    what: "Sync-free dispatch budget 4,096",
    env: "HALO_EP_SYNC_FREE_TOKENS=4096",
    point: "8192x1",
    n: 1,
    delta: -1.55,
  },
  { what: "Padded dispatch rows", env: "HALO_EP_UNPADDED_DISPATCH=0", point: "8192x6", n: 1, delta: -0.11 },
];

/* "On": a candidate turned on against the run2 head (results_compare.md), then the run3 candidate fd18413d that
   shipped them, against the same head (run3_compare.md, 3 candidate launches a point). */
export const ABLATION_ON = [
  {
    what: "Mamba projections on MXFP8 from 16,384 tokens",
    env: "HALO_MAMBA_MXFP8_MIN_TOKENS=16384",
    point: "16384x1",
    n: 1,
    delta: 2.81,
    shipped: true,
  },
  {
    what: "Mamba projections on MXFP8 from 8,192 tokens",
    env: "HALO_MAMBA_MXFP8_MIN_TOKENS=8192",
    point: "8192x1",
    n: 1,
    delta: 2.42,
    shipped: true,
  },
  {
    what: "Vocab-parallel embedding",
    env: "HALO_VOCAB_PARALLEL_EMBED=1",
    point: "1024x1",
    n: 3,
    delta: 2.16,
    shipped: true,
  },
  {
    what: "Attention and MLP input gradients on MXFP8",
    env: "…_MXFP8_PROJECTIONS=dgrad",
    point: "32768x1",
    n: 1,
    delta: 1.71,
    shipped: true,
  },
  {
    what: "Shared experts on MXFP8",
    env: "HALO_SHARED_EXPERT_MXFP8=1",
    point: "32768x1",
    n: 1,
    delta: 1.42,
    shipped: true,
  },
  {
    what: "Experts placed by step 1's load",
    env: "HALO_EP_EXPERT_PLACEMENT=1",
    point: "32768x1",
    n: 1,
    delta: 1.04,
    shipped: true,
  },
  {
    what: "Backward dispatch as MXFP8 rows",
    env: "HALO_EP_MXFP8_BACKWARD_DISPATCH=1",
    point: "32768x1",
    n: 1,
    delta: 0.65,
    shipped: true,
  },
  {
    what: "Strict-sum Mamba backward",
    env: "HALO_MAMBA2_STRICT_SUM=1",
    point: "32768x1",
    n: 1,
    delta: 0.44,
    shipped: true,
  },
  {
    what: "Final MoE block routes scored rows only",
    env: "HALO_EP_FINAL_MOE_SCORED_ROWS=1",
    point: "8192x6",
    n: 1,
    delta: 0.47,
    shipped: true,
  },
  {
    what: "Expert MXFP8 from 2,048 rows",
    env: "HALO_EP_QUACK_EXPERT_FFN_MXFP8_MIN_ROWS=2048",
    point: "8192x1",
    n: 1,
    delta: -5.08,
    shipped: false,
  },
  {
    what: "8-bit AdamW moments",
    env: "HALO_ADAMW_8BIT_MOMENTS=1",
    point: "1024x1",
    n: 2,
    delta: -5.45,
    shipped: false,
  },
  { what: "Lazy expert update", env: "HALO_LAZY_EXPERT_UPDATE=1", point: "1024x1", n: 1, delta: -2.92, shipped: false },
  {
    what: "Registered NCCL pool",
    env: "HALO_FSDP_NCCL_COMM_POOL=1",
    point: "4096x1",
    n: 1,
    delta: -1.03,
    shipped: false,
  },
];

/* Both lists as one, each row read as the gain from turning the change on. An "off" arm that ran d% slower than the
   head means the change, on, is 1 / (1 + d) − 1 faster: the same measurement, flipped. `what` and `env` name the
   change in its on state (defaults at ced0053d, halo/distributed/... settings). */
const ON_NAMES: Record<string, { what: string; env: string }> = {
  "HALO_EP_SYNC_FREE_TOKENS=2048": {
    what: "Sync-free dispatch budget 8,192 instead of 2,048",
    env: "HALO_EP_SYNC_FREE_TOKENS=8192",
  },
  "HALO_EP_GRAPHS_NO_RECOMPUTE=0": {
    what: "MoE blocks not recomputed under their graphs",
    env: "HALO_EP_GRAPHS_NO_RECOMPUTE=1",
  },
  "HALO_EP_GRAPH_OVERLAP=0": { what: "Graphed MoE overlap", env: "HALO_EP_GRAPH_OVERLAP=1" },
  "HALO_FSDP_SHORT_FORWARD_TOKENS=4096": {
    what: "Wide FSDP2 units up to 8,192 tokens instead of 4,096",
    env: "HALO_FSDP_SHORT_FORWARD_TOKENS=8192",
  },
  "HALO_NEMOTRON_H_BLOCK_NORM=0": { what: "Block pre-norm kernel", env: "HALO_NEMOTRON_H_BLOCK_NORM=1" },
  "HALO_EP_FSDP_REPLICATED=0": { what: "Router and shared expert off FSDP hooks", env: "HALO_EP_FSDP_REPLICATED=1" },
  "HALO_STEP_TAIL_READS=0": { what: "Step metric reads off the main stream", env: "HALO_STEP_TAIL_READS=1" },
  "HALO_EP_MXFP8_RECV_CACHE=0": { what: "MXFP8 receive cache", env: "HALO_EP_MXFP8_RECV_CACHE=1" },
  "HALO_GRAPH_ZERO_COPY=0": { what: "Graph zero-copy", env: "HALO_GRAPH_ZERO_COPY=1" },
  "HALO_EP_SYNC_FREE_TOKENS=4096": {
    what: "Sync-free dispatch budget 8,192 instead of 4,096",
    env: "HALO_EP_SYNC_FREE_TOKENS=8192",
  },
  "HALO_EP_UNPADDED_DISPATCH=0": { what: "Unpadded dispatch rows", env: "HALO_EP_UNPADDED_DISPATCH=1" },
};
/* The Method's main pieces, each turned off alone on the submitted commit ced0053d against the mean of two head
   launches at its point, 8x B200, Dec 13 (run2 had measured optimizer overlap at +6.2% against an older head; this
   replaces it). gain = 1 / (1 + delta) − 1. Prefetch alone is the prefetch-off arm (which also turns off the optimizer
   overlap) against the overlap-off arm. Source: /research/2026-12-13-ablations/report.md on halo-runs. */
const ABLATION_FINAL = [
  { what: "Custom Mamba-2 kernels with MXFP8", env: "HALO_MAMBA2_KERNELS=1", point: "8192x1", n: 1, gain: 141.7 },
  {
    what: "Scan outputs kept for the recompute",
    env: "HALO_MAMBA2_SCAN_OUTPUT_REPLAY=1",
    point: "8192x1",
    n: 1,
    gain: 0.2,
  },
  { what: "quack grouped GEMMs with MXFP8", env: "HALO_EP_QUACK_EXPERT_FFN=1", point: "8192x6", n: 1, gain: 26.27 },
  { what: "Fused top-k router", env: "HALO_EP_ROUTER_FUSED_TOPK=1", point: "1024x1", n: 1, gain: 0.41 },
  { what: "Sync-free dispatch", env: "HALO_EP_SYNC_FREE_DISPATCH=1", point: "4096x1", n: 1, gain: 17.99 },
  { what: "Expert GEMMs on MXFP8", env: "HALO_EP_QUACK_EXPERT_FFN_MXFP8=1", point: "32768x1", n: 1, gain: 4.67 },
  { what: "Forward dispatch as MXFP8 rows", env: "HALO_EP_MXFP8_DISPATCH=1", point: "32768x1", n: 1, gain: 1.71 },
  {
    what: "CUDA graphs",
    env: "HALO_CHECKPOINT_GRAPH_TOKENS, HALO_UNCHECKED_GRAPH_TOKENS, HALO_EP_CHECKPOINT_GRAPHS",
    point: "1024x1",
    n: 1,
    gain: 167.3,
  },
  {
    what: "Recompute plan (adaptive checkpointing)",
    env: "HALO_RECOMPUTE_PLAN=1",
    point: "16384x3",
    n: 1,
    gain: 12.03,
  },
  {
    what: "LM head on labelled rows only",
    env: "HALO_FUSED_LOSS_SKIP_UNLABELLED=1",
    point: "8192x6",
    n: 1,
    gain: 1.17,
  },
  {
    what: "Next forward's all-gathers inside the optimizer step",
    env: "HALO_FSDP_OPT_OVERLAP=1",
    point: "1024x1",
    n: 1,
    gain: 3.12,
  },
  { what: "FSDP2 forward prefetch", env: "HALO_FSDP_FORWARD_PREFETCH=1", point: "1024x1", n: 1, gain: 0.82 },
];

export const ABLATION = [
  ...ABLATION_OFF.map((r) => ({
    ...ON_NAMES[r.env],
    point: r.point,
    n: r.n,
    gain: (1 / (1 + r.delta / 100) - 1) * 100,
    shipped: true,
  })),
  ...ABLATION_ON.map((r) => ({ what: r.what, env: r.env, point: r.point, n: r.n, gain: r.delta, shipped: r.shipped })),
  ...ABLATION_FINAL.map((r) => ({ ...r, shipped: true })),
].sort((a, b) => Number(b.shipped) - Number(a.shipped) || b.gain - a.gain);

/* run3 candidate fd18413d vs run2 head b388a42a, same job: geomean 4.239 vs 4.036 over 11 points (+5.0%).
   Source: /research/2026-12-08-run2/run3_results.md. */
export const RUN3 = { candidate: 4.239, head: 4.036, gainPct: 5.0 };

/* Changes after run3, measured on 8x B200 (Dec 10). Source: /research/2026-12-10-check/results.md and
   run3_results.md ("Rechecks"); final/report.md ("Against run3's ship numbers"). */
export const LATE_CHANGES = [
  { what: "FSDP2 1/2-block unit ramp removed", point: "1024x1", effect: "+2.0%", source: "10-check, median step" },
  { what: "FSDP2 1/2-block unit ramp removed", point: "2048x1", effect: "+1.6%", source: "10-check, median step" },
  { what: "FSDP2 1/2-block unit ramp removed", point: "4096x1", effect: "+0.8%", source: "10-check, median step" },
  {
    what: "LM head's MXFP8 input gradient dropped",
    point: "32768x1",
    effect: "−0.44%",
    source: "run3 recheck; mean-loss share 0.50 → 0.41",
  },
];

/* ---------- Platforms ----------
   Modal: `modal billing report --start 2026-12-01 --end 2026-12-13 --show-resources` (../../data/modal-billing-dec1-12.json),
   summed over the workspace's Halo apps (names starting halo-, plus mdive- and sarch-, Halo's Mamba-dive and
   architecture sessions); agentkvshift apps excluded. The report gives cost, not hours.
   Plus Dec 13 ET: `modal billing report --start 2026-12-13 --end 2026-12-15 --show-resources` (../../data/modal-billing-dec13-14.json):
   halo-abl-ee6bb45b (the 8x B200 ablation run, $71.20) and halo-mprof-d9a104f9 (the 1x B200 base Mamba-2 profile, $0.12),
   $71.32 in all (B200 65.67, CPU 3.37, memory 2.28). */
export const MODAL_SPEND = { total: 2174.49, b200: 1655.74, h100: 39.99, cpu: 290.7, memory: 187.95, apps: 363 };
/* Brev: 8x H100 node, created 2026-12-09T00:38:39Z, deleted 02:31:48Z (2026-12-08-h100/create_started_utc.txt,
   delete_utc.txt). The ~$54 of credit is from the brief, not checked against a Brev statement. */
export const BREV = { start: "Dec 8, 7:38 PM ET", end: "9:31 PM ET", credit: "$55" };
