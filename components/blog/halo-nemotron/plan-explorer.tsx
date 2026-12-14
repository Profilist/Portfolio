import * as React from "react";
import { cn } from "@/lib/utils";

/* The recompute plan, explorable. The rule is the plan's own (halo/models/recompute_plan.py): after step 2,
   budget = device × (1 − margin) − memory outside the allocator − step 2's backward peak; every keep entry is
   ordered by recompute time saved per byte, most first, and taken while it still fits; one that doesn't is
   skipped and smaller ones after it can still go in. The sizes and times below are schematic. */

const DEVICE = 180;
const MARGIN = 0.1;
const OUTSIDE = 4;

type Entry = { name: string; gib: number; ms: number };
const ENTRIES: Entry[] = [
  { name: "Attention, layer 6", gib: 2, ms: 9 },
  { name: "Attention, layer 13", gib: 2, ms: 9 },
  { name: "Mamba, layer 1", gib: 4.5, ms: 11 },
  { name: "Mamba, layer 3", gib: 4.5, ms: 11 },
  { name: "Mamba, layer 5", gib: 4.5, ms: 11 },
  { name: "MoE, layer 2", gib: 9, ms: 14 },
  { name: "MoE, layer 4", gib: 9, ms: 14 },
  { name: "MoE, layer 7", gib: 9, ms: 14 },
];
const ORDER = [...ENTRIES].sort((a, b) => b.ms / b.gib - a.ms / a.gib);

function plan(peak: number) {
  const budget = Math.max(0, DEVICE * (1 - MARGIN) - OUTSIDE - peak);
  let used = 0;
  const kept = new Set<string>();
  for (const e of ORDER) {
    if (used + e.gib <= budget) {
      kept.add(e.name);
      used += e.gib;
    }
  }
  return { budget, used, kept };
}

export function PlanExplorer() {
  const [peak, setPeak] = React.useState(130);
  const { budget, used, kept } = plan(peak);
  const saved = ORDER.filter((e) => kept.has(e.name)).reduce((s, e) => s + e.ms, 0);
  const total = ORDER.reduce((s, e) => s + e.ms, 0);
  const id = React.useId();

  const keptSegs = ORDER.filter((e) => kept.has(e.name)).reduce<{ e: Entry; left: number }[]>((segs, e) => {
    const last = segs.at(-1);
    return [...segs, { e, left: last ? last.left + last.e.gib : peak }];
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor={id} className="text-sm font-semibold text-ink">
            2nd step's peak memory
          </label>
          <span className="font-mono text-[12.5px] tabular-nums text-ink">{peak} GiB</span>
        </div>
        <input
          id={id}
          type="range"
          min={70}
          max={160}
          step={1}
          value={peak}
          onChange={(e) => setPeak(Number(e.target.value))}
          className="w-full accent-blue"
        />
        <div className="flex justify-between text-2xs text-ink-3">
          <span>Shorter micro-batch</span>
          <span>Longer micro-batch</span>
        </div>
      </div>

      {/* the device, drawn to scale and labelled in place: peak, kept tensors, unused budget, margin */}
      <div className="flex flex-col gap-1">
        <Bar peak={peak} keptSegs={keptSegs} />
        <div className="relative h-8">
          <Bracket from={0} to={peak}>
            2nd step's peak, {peak} GiB
          </Bracket>
          <Bracket from={peak} to={peak + used} tone="text-blue-ink">
            Kept, {used.toFixed(1)} GiB
          </Bracket>
          <Bracket from={peak + used} to={LIMIT}>
            Unused, {(budget - used).toFixed(1)} GiB
          </Bracket>
          <Bracket from={LIMIT} to={DEVICE}>
            Margin
          </Bracket>
        </div>
        <Track label="Recompute skipped" value={saved} max={total} text={`${saved} / ${total} ms`} />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <TypeTable kept={kept} />
      </div>
    </div>
  );
}

const pct = (v: number) => `${(v / DEVICE) * 100}%`;
const LIMIT = DEVICE * (1 - MARGIN) - OUTSIDE;
const num = "font-mono text-[12.5px] tabular-nums text-ink";

function Bar({
  peak,
  keptSegs,
  children,
}: {
  peak: number;
  keptSegs: { e: Entry; left: number }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="relative h-7 rounded-[3px] shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
      <div
        className="absolute inset-y-0 left-0 overflow-hidden rounded-l-[3px] bg-surface-3"
        style={{ width: pct(peak) }}
      />
      {keptSegs.map(({ e, left }) => (
        <div
          key={e.name}
          title={`${e.name}: ${e.gib} GiB`}
          className="absolute inset-y-[3px] rounded-[2px] bg-blue/80 shadow-[inset_0_0_0_1px_var(--color-paper)]"
          style={{ left: pct(left), width: pct(e.gib) }}
        />
      ))}
      <div className="absolute inset-y-0 bg-ink-4/40" style={{ left: pct(LIMIT), width: pct(OUTSIDE) }} />
      <div className="hatch-faint absolute inset-y-0 right-0 rounded-r-[3px]" style={{ width: pct(DEVICE * MARGIN) }} />
      {children}
    </div>
  );
}

/* A bracket under a span of the bar, with its label centred; hidden when the span is too narrow to read. */
function Bracket({
  from,
  to,
  children,
  tone = "text-ink-3",
}: {
  from: number;
  to: number;
  children: React.ReactNode;
  tone?: string;
}) {
  if (to - from < 14) return null;
  return (
    <div className="absolute top-0 flex flex-col items-center" style={{ left: pct(from), width: pct(to - from) }}>
      <span className="h-1.5 w-full border-x border-b border-line-strong" />
      <span className={cn("mt-1 truncate text-2xs whitespace-nowrap", tone)}>{children}</span>
    </div>
  );
}

function Track({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const w = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_8rem] items-center gap-3">
      <span className="text-xs text-ink-2">{label}</span>
      <span className="relative h-3">
        <span className="absolute inset-x-0 top-1/2 border-t border-line" />
        <span className="absolute top-1/2 left-0 h-px -translate-y-1/2 bg-blue/60" style={{ width: `${w}%` }} />
        <span
          className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue"
          style={{ left: `${w}%` }}
        />
      </span>
      <span className={cn("text-right whitespace-nowrap", num)}>{text}</span>
    </div>
  );
}

const th = "pb-2 text-xs font-medium text-ink-3";
const td = "py-2 font-mono text-[12.5px] tabular-nums";

/* One row per layer type, as layers of one type hold and save the same here; dots show which of them are kept. */
function TypeTable({ kept }: { kept: Set<string> }) {
  const types = ["Attention", "Mamba", "MoE"];
  return (
    <table className="w-full min-w-[440px] border-collapse text-sm">
      <thead>
        <tr className="border-b border-line-strong">
          <th className={cn(th, "text-left")}>Layer</th>
          <th className={cn(th, "px-2 text-right")}>Memory</th>
          <th className={cn(th, "px-2 text-right")}>Recompute saved</th>
          <th className={cn(th, "px-2 text-right")}>Saved per GiB</th>
          <th className={cn(th, "text-right")}>Kept</th>
        </tr>
      </thead>
      <tbody>
        {types.map((t) => {
          const rows = ORDER.filter((e) => e.name.startsWith(t));
          const n = rows.filter((e) => kept.has(e.name)).length;
          const e = rows[0];
          return (
            <tr key={t} className="border-b border-line">
              <td className="py-2 text-ink">{t}</td>
              <td className={cn(td, "px-2 text-right")}>{e.gib.toFixed(1)} GiB</td>
              <td className={cn(td, "px-2 text-right")}>{e.ms} ms</td>
              <td className={cn(td, "px-2 text-right")}>{(e.ms / e.gib).toFixed(1)} ms</td>
              <td className="py-2 text-right">
                <span className="inline-flex items-center gap-1">
                  {rows.map((r) => (
                    <span
                      key={r.name}
                      className={cn(
                        "size-2 rounded-full",
                        kept.has(r.name) ? "bg-blue" : "border-[1.5px] border-ink-4",
                      )}
                    />
                  ))}
                  <span className="ml-1.5 font-mono text-[12.5px] tabular-nums text-ink">
                    {n} of {rows.length}
                  </span>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
