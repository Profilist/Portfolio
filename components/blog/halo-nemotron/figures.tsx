import * as React from "react";
import { cn } from "@/lib/utils";
import { POINTS, GEOMEAN, CPU_ROWS, BASE_SHARES, COLD, H100, ABLATION, MODAL_SPEND, BREV } from "./data";
import { BrandMark } from "@/components/larris/brand-mark";
import { DataTable, Figure, PointLabel, ShareTick } from "./parts";
import { fmt, pct } from "./format";
import { SpeedInstrument } from "./speed-instrument";
import { MemoryInstrument } from "./memory-instrument";
import { ArchOverview } from "./arch-overview";

/* Figures the post places with <!-- figure:name -->; index.ts names them. Each is data with its source; no prose. */

const x2 = (n: number) => `${n.toFixed(2)}x`;
const x3 = (n: number) => `${n.toFixed(3)}x`;

/* Bold marks the one number per column a reader should find first, as papers do. Use sparingly. */
function B({ on, children }: { on: boolean; children: React.ReactNode }) {
  return on ? <strong className="font-semibold text-ink">{children}</strong> : <>{children}</>;
}
const maxOf = <T,>(rows: readonly T[], f: (r: T) => number | null) => Math.max(...rows.map((r) => f(r) ?? -Infinity));

export function ResultsPoints() {
  return (
    <Figure source="Speedup over the base at each of the 11 benchmark points.">
      <SpeedInstrument />
    </Figure>
  );
}

export function ResultsMemoryChart() {
  return (
    <Figure source="Peak memory per GPU at each point, grouped by what uses the extra memory.">
      <MemoryInstrument />
    </Figure>
  );
}

export function ResultsSteps() {
  return (
    <Figure source="Step time, throughput and speedup at each point.">
      <DataTable
        minWidth={600}
        rows={POINTS}
        cols={[
          { key: "p", label: "Point", render: (p) => <PointLabel id={p.id} /> },
          { key: "bs", label: "Base step ms", num: true, render: (p) => fmt(p.baseStepMs) },
          { key: "os", label: "Ours step ms", num: true, render: (p) => fmt(p.oursStepMs) },
          {
            key: "bt",
            label: "Base tokens/s/GPU",
            num: true,
            render: (p) => <B on={p.base === maxOf(POINTS, (q) => q.base)}>{fmt(p.base)}</B>,
          },
          {
            key: "ot",
            label: "Ours tokens/s/GPU",
            num: true,
            render: (p) => <B on={p.ours === maxOf(POINTS, (q) => q.ours)}>{fmt(p.ours)}</B>,
          },
          {
            key: "s",
            label: "Speedup",
            num: true,
            render: (p) => <B on={p.speedup === maxOf(POINTS, (q) => q.speedup)}>{x3(p.speedup)}</B>,
          },
        ]}
        summary={["Geomean", "", "", fmt(GEOMEAN.base), fmt(GEOMEAN.ours), `${GEOMEAN.gain.toFixed(4)}x`]}
      />
    </Figure>
  );
}

export function ResultsLoss() {
  return (
    <Figure source="Mean loss at each point, and how much of each loss check's allowance it uses.">
      <DataTable
        minWidth={600}
        rows={POINTS}
        cols={[
          { key: "p", label: "Point", render: (p) => <PointLabel id={p.id} /> },
          { key: "b", label: "Base loss_mean", num: true, render: (p) => p.baseLossMean.toFixed(5) },
          { key: "o", label: "Ours", num: true, render: (p) => p.oursLossMean.toFixed(5) },
          {
            key: "s",
            label: "Shift",
            num: true,
            render: (p) => <B on={p.meanShare === maxOf(POINTS, (q) => q.meanShare)}>{pct(p.lossShiftPct, 3)}</B>,
          },
          {
            key: "m",
            label: "Share of 0.5% floor",
            num: true,
            render: (p) => (
              <B on={p.meanShare === maxOf(POINTS, (q) => q.meanShare)}>
                <ShareTick value={p.meanShare} />
              </B>
            ),
          },
          { key: "1", label: "Step-1 band used", num: true, render: (p) => <ShareTick value={p.step1Share} /> },
        ]}
      />
    </Figure>
  );
}

export function ResultsMemory() {
  return (
    <Figure source="Peak memory per GPU at each point.">
      <DataTable
        minWidth={520}
        rows={POINTS}
        cols={[
          { key: "p", label: "Point", render: (p) => <PointLabel id={p.id} /> },
          {
            key: "ba",
            label: "Base allocated",
            num: true,
            render: (p) => <B on={p.baseAlloc === maxOf(POINTS, (q) => q.baseAlloc)}>{fmt(p.baseAlloc)}</B>,
          },
          {
            key: "oa",
            label: "Ours",
            num: true,
            render: (p) => <B on={p.oursAlloc === maxOf(POINTS, (q) => q.oursAlloc)}>{fmt(p.oursAlloc)}</B>,
          },
          {
            key: "br",
            label: "Base reserved",
            num: true,
            render: (p) => <B on={p.baseReserved === maxOf(POINTS, (q) => q.baseReserved)}>{fmt(p.baseReserved)}</B>,
          },
          {
            key: "or",
            label: "Ours",
            num: true,
            render: (p) => <B on={p.oursReserved === maxOf(POINTS, (q) => q.oursReserved)}>{fmt(p.oursReserved)}</B>,
          },
        ]}
      />
    </Figure>
  );
}

export function ResultsCpu() {
  return (
    <Figure source="Data processing and tokenization throughput on 16 CPUs.">
      <DataTable
        minWidth={520}
        rows={CPU_ROWS}
        cols={[
          { key: "r", label: "Row", render: (r) => <span className="text-ink">{r.short}</span> },
          { key: "u", label: "Unit", render: (r) => <span className="text-ink-3">{r.unit}</span> },
          { key: "b", label: "Base", num: true, render: (r) => fmt(r.base) },
          { key: "o", label: "Ours", num: true, render: (r) => fmt(r.ours) },
          { key: "g", label: "Gain", num: true, render: (r) => `${r.gain.toFixed(4)}x` },
          { key: "e", label: "Total time s", num: true, render: (r) => `${fmt(r.baseExit)} → ${fmt(r.oursExit)}` },
        ]}
      />
    </Figure>
  );
}

export function LaunchWarm() {
  return (
    <Figure source="Seconds from launch to step 1 and to the measured steps, with caches warm.">
      <DataTable
        minWidth={480}
        rows={POINTS}
        cols={[
          { key: "p", label: "Point", render: (p) => <PointLabel id={p.id} /> },
          {
            key: "bt",
            label: "Base to step 1 s",
            num: true,
            render: (p) => <B on={p.baseTtfs === maxOf(POINTS, (q) => q.baseTtfs)}>{fmt(p.baseTtfs)}</B>,
          },
          {
            key: "ot",
            label: "Ours",
            num: true,
            render: (p) => <B on={p.oursTtfs === maxOf(POINTS, (q) => q.oursTtfs)}>{fmt(p.oursTtfs)}</B>,
          },
          {
            key: "bw",
            label: "Base to timed steps s",
            num: true,
            render: (p) => <B on={p.baseTtw === maxOf(POINTS, (q) => q.baseTtw)}>{fmt(p.baseTtw)}</B>,
          },
          {
            key: "ow",
            label: "Ours",
            num: true,
            render: (p) => <B on={p.oursTtw === maxOf(POINTS, (q) => q.oursTtw)}>{fmt(p.oursTtw)}</B>,
          },
        ]}
      />
    </Figure>
  );
}

export function LaunchCold() {
  return (
    <Figure source="Launch from a cold start with every cache empty, ours only.">
      <DataTable
        minWidth={520}
        rows={COLD}
        cols={[
          { key: "p", label: "Point", render: (r) => <PointLabel id={r.id} /> },
          {
            key: "c",
            label: "Cold start to step 1 s",
            num: true,
            render: (r) => <B on={r.coldTtfs === maxOf(COLD, (q) => q.coldTtfs)}>{fmt(r.coldTtfs)}</B>,
          },
          { key: "w", label: "Warm start to step 1 s", num: true, render: (r) => fmt(r.warmTtfs) },
          { key: "s1b", label: "Step 1 without precompile", num: true, render: (r) => fmt(r.coldStep1Broken) },
          { key: "s1", label: "Step 1 with precompile", num: true, render: (r) => fmt(r.coldStep1) },
        ]}
      />
    </Figure>
  );
}

export function ResultsH100() {
  return (
    <Figure source="Throughput, speedup and peak memory on 8x H100.">
      <DataTable
        minWidth={520}
        rows={[...H100]}
        cols={[
          { key: "p", label: "Point", render: (r) => <PointLabel id={r.id} /> },
          {
            key: "b",
            label: "Base tok/s/GPU",
            num: true,
            render: (r) =>
              r.base == null ? <span className="font-sans text-ink-3">doesn't fit</span> : fmt(r.base, 0),
          },
          { key: "o", label: "Ours", num: true, render: (r) => fmt(r.ours, 0) },
          {
            key: "s",
            label: "Speedup",
            num: true,
            render: (r) =>
              r.speedup == null ? "–" : <B on={r.speedup === maxOf(H100, (q) => q.speedup)}>{x2(r.speedup)}</B>,
          },
          {
            key: "ba",
            label: "Base peak GiB",
            num: true,
            render: (r) => (r.baseAlloc == null ? "–" : fmt(r.baseAlloc)),
          },
          { key: "oa", label: "Ours", num: true, render: (r) => fmt(r.oursAlloc) },
        ]}
      />
    </Figure>
  );
}

/* One bar of shares (adding to 100), each part labelled below with its percentage. The first part, the one the
   paragraph above is about, takes the strongest tint. */
const SHARE_TINTS = ["bg-sky-mark", "bg-sage-mark", "bg-ochre-mark", "bg-sand-mark", "bg-ink-4/50"];
function ShareBar({ parts, source }: { parts: readonly { label: string; pct: number }[]; source: string }) {
  return (
    <Figure source={source}>
      <div>
        <div className="flex h-3 gap-[2px] overflow-hidden rounded-[2px]" aria-hidden>
          {parts.map((p, i) => (
            <span key={p.label} className={SHARE_TINTS[i]} style={{ width: `${p.pct}%` }} />
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2">
          {parts.map((p, i) => (
            <span key={p.label} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-[1px]", SHARE_TINTS[i])} />
              {p.label}
              <span className="font-mono text-[12.5px] tabular-nums text-ink">{p.pct}%</span>
            </span>
          ))}
        </div>
      </div>
    </Figure>
  );
}

function Env({ children }: { children: React.ReactNode }) {
  return <code className="font-mono text-[11.5px] text-ink-3 [overflow-wrap:anywhere]">{children}</code>;
}

export function Ablation() {
  return (
    <Figure source="Relative speedup from each change.">
      {/* No min width: at phone widths the change name and its switch wrap, so Point, Gain and Kept stay on screen. */}
      <DataTable
        rows={ABLATION}
        cols={[
          {
            key: "w",
            label: "Change",
            render: (r) => (
              <span className="flex flex-col">
                <span className="text-ink">{r.what}</span>
                <Env>{r.env}</Env>
              </span>
            ),
          },
          { key: "p", label: "Point", num: true, render: (r) => <PointLabel id={r.point} /> },
          { key: "d", label: "Gain", num: true, render: (r) => pct(r.gain) },
          {
            key: "s",
            label: "Kept",
            num: true,
            render: (r) => (
              <span className="inline-flex items-center justify-end gap-1.5 font-sans text-xs whitespace-nowrap text-ink-2">
                <span
                  className={
                    r.shipped ? "size-1.5 shrink-0 rounded-full bg-success" : "size-1.5 shrink-0 rounded-full bg-ink-4"
                  }
                />
                {r.shipped ? "Shipped" : "Dropped"}
              </span>
            ),
          },
        ]}
      />
    </Figure>
  );
}

function Named({ name, mark }: { name: string; mark?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-ink">
      {mark && <BrandMark name={mark} className="text-ink-2" />}
      {name}
    </span>
  );
}

export function Platforms() {
  const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  const parts = [
    { label: "B200", v: MODAL_SPEND.b200, cls: "bg-sky-mark" },
    { label: "H100", v: MODAL_SPEND.h100, cls: "bg-ochre-mark" },
    { label: "CPU and memory", v: MODAL_SPEND.cpu + MODAL_SPEND.memory, cls: "bg-sand-mark" },
  ];
  const total = parts.reduce((sum, p) => sum + p.v, 0);
  const row = "flex items-baseline justify-between gap-4 py-2 text-sm";
  const amount = "font-mono text-[12.5px] tabular-nums text-ink";
  return (
    <Figure source="Spend on each platform, Dec 1–13.">
      <div>
        <div className="flex justify-between border-b border-line-strong pb-2 text-xs font-medium text-ink-3">
          <span>Platform</span>
          <span>Spend</span>
        </div>
        <div className="border-b border-line py-2">
          <div className="flex items-baseline justify-between text-sm">
            <Named name="Modal" mark="Modal" />
            <span className={amount}>{usd(MODAL_SPEND.total)}</span>
          </div>
          <div className="mt-2.5 flex h-2 gap-[2px] overflow-hidden rounded-[2px]" aria-hidden>
            {parts.map((p) => (
              <span key={p.label} className={p.cls} style={{ width: `${(p.v / total) * 100}%` }} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
            {parts.map((p) => (
              <span key={p.label} className="flex items-center gap-1.5">
                <span className={cn("size-2 rounded-[1px]", p.cls)} />
                {p.label}
                <span className="font-mono tabular-nums text-ink-3">{usd(p.v)}</span>
              </span>
            ))}
          </div>
        </div>
        <div className={cn(row, "border-b border-line")}>
          <Named name="NVIDIA Brev" mark="NVIDIA" />
          <span className={amount}>{BREV.credit}</span>
        </div>
        <div className={row}>
          <Named name="Hugging Face" mark="Hugging Face" />
          <span className="text-ink-3">Free Tier</span>
        </div>
      </div>
    </Figure>
  );
}

export function Agents() {
  const rows = [
    { name: <Named name="Claude Code in Blob" mark="Claude" />, model: "Claude Opus 5.5" },
    { name: <Named name="Gemini in Blob" mark="Pi" />, model: "Gemini 4 Neon" },
    { name: <Named name="Lor" mark="Lor" />, model: "Gemini 4 Neon" },
    { name: <Named name="Qualia" mark="Qualia" />, model: "Gemini 4 Neon + GPT-6.2 Sol" },
  ];
  return (
    <Figure source="The coding agents and the models they ran on.">
      <DataTable
        rows={rows}
        cols={[
          { key: "n", label: "Agent", render: (r) => r.name },
          { key: "m", label: "Model", render: (r) => r.model },
        ]}
      />
    </Figure>
  );
}

export function ThirdParty() {
  const rows = [
    {
      name: "Nemotron 3.5 Lightning",
      ver: "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16 @ a9904d24",
      use: "The model the row trains",
      mark: "NVIDIA",
    },
    {
      name: "UltraChat 200k",
      ver: "HuggingFaceH4/ultrachat_200k, train_sft",
      use: "The SFT row's data",
      mark: "Hugging Face",
    },
    {
      name: "FineWeb-Edu sample",
      ver: "the kit's 100k-row sample",
      use: "The text-prep rows' data",
      mark: "Hugging Face",
    },
    { name: "quack", ver: "0.6.4", use: "Varlen grouped GEMMs and epilogues under the expert FFN" },
    { name: "FlashAttention-4", ver: "4.0.0b37", use: "Attention kernels" },
    {
      name: "DeepEP V2",
      ver: "af9a040",
      use: "Expert-parallel dispatch and combine, and the JIT build its precompile reproduces",
    },
    { name: "gigatoken", ver: "0.9.0", use: "Rust tokenizer under the fast text prep" },
    { name: "Triton and Gluon", ver: "Triton 3.6.0", use: "The language of the Mamba-2, norm and MoE kernels" },
    { name: "CUTLASS DSL", ver: "4.6.2", use: "Under quack and FlashAttention-4", mark: "NVIDIA" },
    {
      name: "Hierarchy-aware segsum",
      ver: "Chen, Gu, Dao et al., NeurIPS 2026",
      use: "The direct-sum decays of the Mamba-2 time-step kernels",
    },
  ];
  return (
    <Figure source="Third-party work this builds on, and the versions used.">
      <DataTable
        minWidth={600}
        rows={rows}
        cols={[
          { key: "n", label: "Work", render: (r) => <Named name={r.name} mark={r.mark} /> },
          {
            key: "v",
            label: "Version",
            render: (r) => <span className="font-mono text-[11.5px] text-ink-2">{r.ver}</span>,
          },
          { key: "u", label: "Used for", render: (r) => r.use },
        ]}
      />
    </Figure>
  );
}

export function TeamLead() {
  return (
    <div className="my-6 flex items-center justify-between gap-4 border-y border-line py-3 text-sm">
      <span className="text-ink-2">Team lead</span>
      <a
        href="https://github.com/Profilist"
        className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors duration-fast hover:text-blue"
      >
        <BrandMark name="GitHub" className="text-ink-2" />
        @Profilist
      </a>
    </div>
  );
}

export function BaseMambaShare() {
  return <ShareBar parts={BASE_SHARES.mamba} source="Share of one Mamba-2 block's time in the base, at 8k tokens." />;
}

export function BaseMoeShare() {
  return <ShareBar parts={BASE_SHARES.moe} source="Share of one MoE layer's time in the base, at 8k tokens per GPU." />;
}

export function Arch() {
  return (
    <Figure source="Nemotron 3.5 Lightning's layer stack and the three kinds of block it repeats.">
      <ArchOverview />
    </Figure>
  );
}
