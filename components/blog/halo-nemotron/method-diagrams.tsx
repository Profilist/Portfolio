import { BeforeAfter } from "./timeline";
import { run, runEnd, type Block, type Change, type Panel, type Part } from "./timeline-spec";
import { Figure } from "./parts";
import { PlanExplorer } from "./plan-explorer";
import { Mxfp8Explorer } from "./mxfp8-explorer";

/* One before/after diagram per method subsection. Schematic: the shapes show the mechanism (what runs, in what
   order, what overlaps, what is skipped), not measured durations. Part labels say what each block was and what it
   became; they are terse labels from the sources (drafts/disclosure.md, submission.yaml, kernel-notes.md), for the
   writeup's authors to reword. Where a measured number exists, the caption gives it with its source. */

/* ---------- Mamba-2 ---------- */
const mambaParts: Part[] = [
  {
    id: "fwd",
    base: "PyTorch FP32 kernels write their result to memory for each op",
    ours: "Fused Triton/Gluon kernels keep results on-chip",
  },
  { id: "recompute", base: "Recomputes the projections and the conv", ours: "Same" },
  { id: "kept", base: "... then recomputes the whole scan again", ours: "Skipped" },
  { id: "bwd", base: "Separate kernels for each op", ours: "Fused kernels sized to fit on-chip" },
];
const mambaChanges: Change[] = [];
const mambaBase: Panel = (() => {
  const f = run(0, 0, 12, 2.2, 0.7, "compute", "fwd");
  const r0 = runEnd(0, 12, 2.2, 0.7) + 2;
  const r: Block[] = [
    ...run(0, r0, 3, 2.2, 0.7, "compute", "recompute"),
    ...run(0, r0 + 3 * 2.9, 9, 2.2, 0.7, "compute", "kept"),
  ];
  const b0 = runEnd(r0, 12, 2.2, 0.7) + 2;
  const b = run(0, b0, 18, 1.8, 0.6, "compute", "bwd");
  return {
    lanes: ["GPU"],
    blocks: [...f, ...r, ...b],
    phases: [
      { at: 0, label: "Forward" },
      { at: r0, label: "Recompute" },
      { at: b0, label: "Backward" },
    ],
  };
})();
const mambaOurs: Panel = (() => {
  const f = run(0, 0, 5, 2.6, 0.3, "compute", "fwd");
  const r0 = runEnd(0, 5, 2.6, 0.3) + 2;
  const r: Block[] = [
    ...run(0, r0, 2, 2.0, 0.3, "compute", "recompute"),
    ...run(0, r0 + 4.6, 3, 1.4, 0.3, "reuse", "kept"),
  ];
  const b0 = r0 + 4.6 + 3 * 1.4 + 0.6 + 2;
  const b = run(0, b0, 7, 2.6, 0.3, "compute", "bwd");
  return {
    lanes: ["GPU"],
    blocks: [...f, ...r, ...b],
    phases: [
      { at: 0, label: "Forward" },
      { at: r0, label: "Recompute" },
      { at: b0, label: "Backward" },
    ],
  };
})();

/* ---------- MoE layer ---------- */
const moeParts: Part[] = [
  { id: "router", base: "2 FP32 casts and a GEMM, then 8 small ops", ours: "BF16 GEMM, fused top-k" },
  { id: "sync", base: "Host reads token counts while the GPU waits", ours: "Skipped" },
  { id: "dispatch", base: "Sends rows padded to 2,816", ours: "Sends unpadded rows into pre-sized buffers" },
  { id: "sort", base: "Counting sort in 3 kernels, then a row gather", ours: "Same, replayed in the recompute" },
  { id: "gemm", base: "torch grouped GEMMs in BF16", ours: "quack grouped GEMMs" },
  { id: "act", base: "relu² as 2 separate kernels", ours: "Fused into the GEMM" },
  {
    id: "unpermute",
    base: "Weighted unpermute, each row split into 1,024-column blocks",
    ours: "Same, one pass per whole row",
  },
  { id: "combine", base: "Combine while the GPU waits", ours: "Combine with the shared expert running underneath" },
  { id: "shared", base: "Shared expert after the combine", ours: "Shared expert under the combine" },
  { id: "sum", base: "Adds the routed and shared outputs, then the residual", ours: "All 3 added in one pass" },
];
const moeChanges: Change[] = [];
const moeBase: Panel = {
  lanes: ["GPU", "Network", "Host"],
  phases: [
    { at: 0, label: "Router" },
    { at: 12.3, label: "Dispatch" },
    { at: 29.6, label: "Experts" },
    { at: 58.8, label: "Combine" },
  ],
  blocks: [
    { lane: 0, start: 0, dur: 4.5, kind: "compute", part: "router" },
    ...run(0, 4.9, 9, 0.55, 0.25, "compute", "router"),
    { lane: 2, start: 12.3, dur: 4, kind: "host", part: "sync" },
    { lane: 0, start: 12.3, dur: 4, kind: "wait", part: "sync" },
    { lane: 1, start: 16.3, dur: 13, kind: "comm", part: "dispatch" },
    { lane: 0, start: 16.3, dur: 13, kind: "wait", part: "dispatch" },
    ...run(0, 29.6, 4, 1.1, 0.3, "compute", "sort"),
    { lane: 0, start: 35.4, dur: 16, kind: "compute", part: "gemm" },
    ...run(0, 51.8, 2, 1.8, 0.3, "compute", "act"),
    { lane: 0, start: 56, dur: 2.5, kind: "compute", part: "unpermute" },
    { lane: 1, start: 58.8, dur: 14, kind: "comm", part: "combine" },
    { lane: 0, start: 58.8, dur: 14, kind: "wait", part: "combine" },
    { lane: 0, start: 73.1, dur: 10, kind: "compute", part: "shared" },
    { lane: 0, start: 83.4, dur: 3, kind: "compute", part: "sum" },
  ],
};
const moeOurs: Panel = {
  lanes: ["GPU", "Network", "Host"],
  phases: [
    { at: 0, label: "Router" },
    { at: 2.8, label: "Dispatch" },
    { at: 14.1, label: "Experts" },
    { at: 34.7, label: "Combine" },
  ],
  blocks: [
    { lane: 0, start: 0, dur: 2.5, kind: "compute", part: "router" },
    { lane: 1, start: 2.8, dur: 11, kind: "comm", part: "dispatch" },
    { lane: 0, start: 2.8, dur: 11, kind: "wait", part: "dispatch" },
    ...run(0, 14.1, 3, 0.9, 0.25, "compute", "sort"),
    { lane: 0, start: 17.6, dur: 14, kind: "compute", part: ["gemm", "act"] },
    { lane: 0, start: 31.9, dur: 2.5, kind: "compute", part: "unpermute" },
    { lane: 1, start: 34.7, dur: 12, kind: "comm", part: "combine" },
    { lane: 0, start: 34.7, dur: 10, kind: "compute", part: "shared" },
    { lane: 0, start: 47, dur: 2, kind: "compute", part: "sum" },
  ],
};

/* ---------- MXFP8 ---------- */
const mxParts: Part[] = [
  { id: "quant", base: null, ours: "Quantizes to 8 bits with a shared scale" },
  { id: "wire", base: "Sends 16-bit values", ours: "Sends 8-bit values" },
  { id: "tc", base: "BF16 matmul", ours: "FP8 matmul" },
];
const mxChanges: Change[] = [];
const mxBase: Panel = {
  lanes: ["Wire", "Tensor core"],
  phases: [
    { at: 0, label: "Send" },
    { at: 52, label: "Multiply" },
  ],
  blocks: [...run(0, 0, 16, 2.8, 0.4, "comm", "wire"), { lane: 1, start: 52, dur: 48, kind: "compute", part: "tc" }],
};
const mxOurs: Panel = {
  lanes: ["Wire", "Tensor core"],
  phases: [
    { at: 0, label: "Send" },
    { at: 32, label: "Multiply" },
  ],
  blocks: [
    { lane: 1, start: 0, dur: 3, kind: "compute", part: "quant" },
    ...run(0, 3.5, 16, 1.4, 0.2, "comm", "wire", true),
    { lane: 0, start: 3.5 + 16 * 1.6, dur: 1.4, kind: "scale", part: "wire", half: true },
    { lane: 1, start: 32, dur: 24, kind: "compute", part: "tc" },
  ],
};

/* ---------- CUDA graphs and activation checkpointing ---------- */
const graphParts: Part[] = [
  { id: "launch", base: "Host launches each kernel", ours: "One graph launch per block" },
  { id: "fwd", base: "Short kernels wait for their launch", ours: "Kernels run back to back" },
  { id: "kept", base: "Recomputes the block's forward", ours: "Skipped: activations kept" },
  { id: "left", base: "Recomputes the block's forward", ours: "Same: no memory left to keep it" },
  { id: "bwd", base: "Backward, launched kernel by kernel", ours: "Backward, replayed as a graph" },
];
const graphChanges: Change[] = [];
const graphsBase: Panel = (() => {
  const blocks: Block[] = [];
  let t = 0;
  const layer = (n: number, dur: number, part: string) => {
    for (let i = 0; i < n; i++) {
      blocks.push({ lane: 0, start: t, dur: 0.7, kind: "host", part: "launch" });
      blocks.push({ lane: 1, start: t + 0.9, dur, kind: "compute", part });
      t += 0.9 + dur + 0.5;
    }
  };
  const phases = [{ at: 0, label: "Forward" }];
  for (let l = 0; l < 3; l++) layer(4, 1.3, "fwd");
  t += 1.5;
  phases.push({ at: t, label: "Backward, with recompute" });
  for (let l = 0; l < 3; l++) {
    layer(4, 1.3, l < 2 ? "kept" : "left");
    layer(4, 1.9, "bwd");
  }
  return { lanes: ["Host", "GPU"], blocks, phases };
})();
const graphsOurs: Panel = (() => {
  const blocks: Block[] = [];
  let t = 0;
  const graph = (n: number, dur: number, part: string) => {
    blocks.push({ lane: 0, start: t, dur: 0.7, kind: "host", part: "launch" });
    blocks.push(...run(1, t + 0.9, n, dur, 0, "compute", part));
    t += 0.9 + n * dur + 0.4;
  };
  const phases = [{ at: 0, label: "Forward" }];
  for (let l = 0; l < 3; l++) graph(4, 1.3, "fwd");
  t += 1.5;
  phases.push({ at: t, label: "Backward" });
  for (let l = 0; l < 2; l++) {
    blocks.push({ lane: 1, start: t, dur: 1.2, kind: "reuse", part: "kept" });
    t += 1.4;
    graph(4, 1.9, "bwd");
  }
  graph(4, 1.3, "left");
  graph(4, 1.9, "bwd");
  return { lanes: ["Host", "GPU"], blocks, phases };
})();

/* ---------- FSDP, optimizer and host work ---------- */
const fsdpParts: Part[] = [
  { id: "bwd", base: "End of the backward", ours: "Same" },
  { id: "rs", base: "Reduce-scatter, then the optimizer waits", ours: "Same" },
  {
    id: "opt",
    base: "Per-tensor divides, then AdamW in a few launches",
    ours: "One AdamW launch per dtype, divides folded in",
  },
  { id: "clip", base: "Clip norm all-reduces", ours: "Same, expert norm on a side stream" },
  { id: "read", base: "Host reads metrics while the GPU waits", ours: "Read on a side stream" },
  { id: "gc", base: "GC pause stalls the host", ours: "Skipped: GC frozen after the 2nd step" },
  { id: "ag", base: "Next forward waits for its all-gathers", ours: "Gathers start inside the optimizer step" },
  { id: "fwd", base: "Next forward", ours: "Same" },
];
const fsdpChanges: Change[] = [];
const fsdpBase: Panel = {
  lanes: ["GPU", "Network", "Host"],
  blocks: [
    { lane: 0, start: 0, dur: 14, kind: "compute", part: "bwd" },
    { lane: 1, start: 9, dur: 12, kind: "comm", part: "rs" },
    { lane: 0, start: 14, dur: 7, kind: "wait", part: "rs" },
    ...run(0, 21, 6, 0.6, 0.3, "compute", "opt"),
    { lane: 2, start: 26.4, dur: 3.5, kind: "host", part: "gc" },
    { lane: 0, start: 26.4, dur: 3.5, kind: "wait", part: "gc" },
    ...run(0, 30.2, 6, 0.6, 0.3, "compute", "opt"),
    ...run(0, 35.8, 2, 1.2, 0.3, "compute", "opt"),
    ...run(1, 36.2, 2, 1.2, 0.5, "comm", "clip"),
    ...run(0, 38.9, 3, 1.8, 0.3, "compute", "opt"),
    { lane: 2, start: 44.9, dur: 4, kind: "host", part: "read" },
    { lane: 0, start: 44.9, dur: 4, kind: "wait", part: "read" },
    { lane: 1, start: 49.2, dur: 10, kind: "comm", part: "ag" },
    { lane: 0, start: 49.2, dur: 10, kind: "wait", part: "ag" },
    { lane: 0, start: 59.4, dur: 12, kind: "compute", part: "fwd" },
  ],
  phases: [
    { at: 0, label: "Backward" },
    { at: 21, label: "Optimizer" },
    { at: 59.4, label: "Next forward" },
  ],
};
const fsdpOurs: Panel = {
  lanes: ["GPU", "Network", "Host"],
  blocks: [
    { lane: 0, start: 0, dur: 14, kind: "compute", part: "bwd" },
    { lane: 1, start: 9, dur: 12, kind: "comm", part: "rs" },
    { lane: 0, start: 14, dur: 7, kind: "wait", part: "rs" },
    { lane: 0, start: 21, dur: 1.5, kind: "compute", part: "opt" },
    { lane: 1, start: 21.2, dur: 1.2, kind: "comm", part: "clip" },
    { lane: 0, start: 22.8, dur: 3.6, kind: "compute", part: "opt" },
    { lane: 0, start: 26.7, dur: 2.2, kind: "compute", part: "opt" },
    { lane: 1, start: 23, dur: 9, kind: "comm", part: "ag" },
    { lane: 2, start: 29, dur: 4, kind: "host", part: "read" },
    { lane: 0, start: 29.2, dur: 12, kind: "compute", part: "fwd" },
  ],
  phases: [
    { at: 0, label: "Backward" },
    { at: 21, label: "Optimizer" },
    { at: 29.2, label: "Next forward" },
  ],
};

/* ---------- Launch ---------- */
const launchParts: Part[] = [
  { id: "load", base: "Load the model and data", ours: "Same" },
  { id: "fa4", base: "FA4 compiles at load on every GPU", ours: "Split across GPUs with the rest" },
  {
    id: "compile",
    base: "Each GPU compiles kernels as they first run in step 1",
    ours: "Compiled at load, split across GPUs, longest first",
  },
  { id: "deepep", base: "DeepEP compiles during step 1", ours: "Precompiled at load" },
  { id: "wait", base: null, ours: "Waits for the slowest GPU" },
  { id: "step", base: "Step 1 runs", ours: "Step 1 runs with nothing left to compile" },
];
const launchChanges: Change[] = [];
const RANKS = ["Rank 0", "Rank 1", "Rank 2", "Rank 3"];
// Base's step-1 compiles: MoE Triton kernels and grouped-GEMM warm-up, Liger's RMSNorm and fused loss, AdamWBF16, DeepEP's JIT
const BASE_STEP1: [number, string][] = [
  [5, "compile"],
  [4, "compile"],
  [3, "compile"],
  [2, "compile"],
  [4, "deepep"],
  [3, "deepep"],
  [2, "deepep"],
];
// Ours compiles more kernels (it has Mamba, quack and block-norm kernels base lacks), dealt across ranks at load
const OURS_LOAD: [number, string][] = [
  [10, "compile"],
  [9, "compile"],
  [8, "compile"],
  [7, "fa4"],
  [6, "compile"],
  [5, "compile"],
  [4, "deepep"],
  [4, "compile"],
  [3, "deepep"],
  [3, "compile"],
  [2, "deepep"],
];
const launchBase: Panel = (() => {
  const blocks: Block[] = [];
  const fa4End = 14.5 + 6;
  RANKS.forEach((_, r) => {
    blocks.push({ lane: r, start: 0, dur: 14, kind: "host", part: "load" });
    blocks.push({ lane: r, start: 14.5, dur: 6, kind: "compile", part: "fa4" });
    let t = fa4End + 0.8;
    blocks.push({ lane: r, start: t, dur: 1.5, kind: "compute", part: "step" });
    t += 1.8;
    for (const [c, part] of BASE_STEP1) {
      blocks.push({ lane: r, start: t, dur: c, kind: "compile", part });
      blocks.push({ lane: r, start: t + c + 0.15, dur: 0.8, kind: "compute", part: "step" });
      t += c + 1.2;
    }
  });
  return {
    lanes: RANKS,
    blocks,
    phases: [
      { at: 0, label: "Load" },
      { at: 14.5, label: "FA4" },
      { at: fa4End + 0.8, label: "Step 1" },
    ],
  };
})();
const launchOurs: Panel = (() => {
  const blocks: Block[] = [];
  const deal: [number, string][][] = [[], [], [], []];
  const load = [0, 0, 0, 0];
  for (const item of OURS_LOAD) {
    const r = load.indexOf(Math.min(...load));
    deal[r].push(item);
    load[r] += item[0] + 0.3;
  }
  const barrier = 14.5 + Math.max(...load) + 0.5;
  RANKS.forEach((_, r) => {
    blocks.push({ lane: r, start: 0, dur: 14, kind: "host", part: "load" });
    let t = 14.5;
    deal[r].forEach(([c, part]) => {
      blocks.push({ lane: r, start: t, dur: c, kind: "compile", part });
      t += c + 0.3;
    });
    if (barrier - t > 0.6) blocks.push({ lane: r, start: t, dur: barrier - t, kind: "wait", part: "wait" });
    blocks.push({ lane: r, start: barrier + 0.5, dur: 5, kind: "compute", part: "step" });
  });
  return {
    lanes: RANKS,
    blocks,
    phases: [
      { at: 0, label: "Load" },
      { at: 14.5, label: "Warm-up at load" },
      { at: barrier + 0.5, label: "Step 1" },
    ],
  };
})();

/* ---------- Text prep ---------- */
const prepParts: Part[] = [
  { id: "spawn", base: "Forks 16 workers, each loading the tokenizer", ours: "Skipped" },
  { id: "check", base: null, ours: "Checks token IDs against Hugging Face" },
  { id: "tok", base: "Hugging Face tokenizer, one shard per process", ours: "gigatoken's Rust tokenizer on threads" },
  { id: "filter", base: "Filters empty rows, 16 processes", ours: "Same, in one process" },
  { id: "write", base: "Writes cache files to disk", ours: "Skipped" },
  { id: "read", base: "Reads the batches back from disk", ours: "Skipped" },
  { id: "pack", base: "Packs in 16 processes", ours: "Packs in memory on threads" },
  { id: "save", base: "Saves the dataset", ours: "Same" },
];
const prepChanges: Change[] = [];
const prepBase: Panel = {
  lanes: ["Process 1", "Process 2", "Process 3", "Process 4"],
  blocks: [
    ...[0, 1, 2, 3].flatMap((p): Block[] => [
      { lane: p, start: 0, dur: 4, kind: "host", part: "spawn" },
      { lane: p, start: 4.4, dur: 28 + p * 1.5, kind: "compute", part: "tok" },
      { lane: p, start: 33 + p * 1.5, dur: 2.5, kind: "comm", part: "write" },
      { lane: p, start: 41, dur: 4, kind: "host", part: "spawn" },
      { lane: p, start: 45.4, dur: 6 + (p % 2), kind: "compute", part: "filter" },
      { lane: p, start: 53, dur: 2, kind: "comm", part: "write" },
      { lane: p, start: 55.5, dur: 4, kind: "host", part: "spawn" },
      { lane: p, start: 59.9, dur: 2, kind: "comm", part: "read" },
      { lane: p, start: 62.3, dur: 10 + (p % 2), kind: "compute", part: "pack" },
      { lane: p, start: 73.8, dur: 2, kind: "comm", part: "write" },
    ]),
    { lane: 0, start: 76.3, dur: 8, kind: "comm", part: "save" },
  ],
  phases: [
    { at: 0, label: "Tokenize" },
    { at: 41, label: "Filter" },
    { at: 55.5, label: "Pack" },
    { at: 76.3, label: "Save" },
  ],
};
const prepOurs: Panel = {
  lanes: ["Thread 1", "Thread 2", "Thread 3", "Thread 4"],
  phases: [
    { at: 0, label: "Tokenize" },
    { at: 19.4, label: "Filter" },
    { at: 21.8, label: "Pack" },
    { at: 31.2, label: "Save" },
  ],
  blocks: [
    { lane: 0, start: 0, dur: 3, kind: "host", part: "check" },
    ...[0, 1, 2, 3].map((p): Block => ({ lane: p, start: 3.5, dur: 15 + (p % 2), kind: "compute", part: "tok" })),
    { lane: 0, start: 19.4, dur: 2, kind: "compute", part: "filter" },
    ...[0, 1, 2, 3].map((p): Block => ({ lane: p, start: 21.8, dur: 9, kind: "compute", part: "pack" })),
    { lane: 0, start: 31.2, dur: 8, kind: "comm", part: "save" },
  ],
};

function D(props: {
  base: Panel;
  ours: Panel;
  parts: Part[];
  changes: Change[];
  label: string;
  source: string;
  legend?: boolean;
}) {
  const { source, legend = false, ...rest } = props;
  return (
    <Figure source={source}>
      <BeforeAfter {...rest} legend={legend} />
    </Figure>
  );
}

export function MethodMamba() {
  return (
    <D
      base={mambaBase}
      ours={mambaOurs}
      parts={mambaParts}
      changes={mambaChanges}
      legend={false}
      label="One Mamba-2 block, base against ours."
      source=""
    />
  );
}

export function MethodMoe() {
  return (
    <D
      base={moeBase}
      ours={moeOurs}
      parts={moeParts}
      changes={moeChanges}
      legend={false}
      label="One MoE layer's forward on one rank, base against ours."
      source=""
    />
  );
}

export function MethodMxfp8() {
  return (
    <D
      base={mxBase}
      ours={mxOurs}
      parts={mxParts}
      changes={mxChanges}
      label="One MXFP8 path, base against ours."
      source=""
    />
  );
}

export function MethodMxfp8Points() {
  return (
    <Figure source="Which parts run in MXFP8 at each point. The first and last Mamba layers, and the shared experts in the first and last MoE layers, stay in BF16.">
      <Mxfp8Explorer />
    </Figure>
  );
}

export function MethodGraphs() {
  return (
    <D
      base={graphsBase}
      ours={graphsOurs}
      parts={graphParts}
      changes={graphChanges}
      label="Three blocks' forward and backward, base against ours."
      source=""
    />
  );
}

export function MethodPlan() {
  return (
    <Figure source="How activation checkpointing picks what to keep with the memory left.">
      <PlanExplorer />
    </Figure>
  );
}

export function MethodFsdp() {
  return (
    <D
      base={fsdpBase}
      ours={fsdpOurs}
      parts={fsdpParts}
      changes={fsdpChanges}
      label="The end of one step and the start of the next, base against ours."
      source=""
    />
  );
}

export function MethodLaunch() {
  return (
    <D
      base={launchBase}
      ours={launchOurs}
      parts={launchParts}
      changes={launchChanges}
      label="Launch to step 1 on four ranks, base against ours."
      source=""
    />
  );
}

export function MethodDataprep() {
  return (
    <D
      base={prepBase}
      ours={prepOurs}
      parts={prepParts}
      changes={prepChanges}
      label="Offline text prep, base against ours."
      source=""
    />
  );
}
