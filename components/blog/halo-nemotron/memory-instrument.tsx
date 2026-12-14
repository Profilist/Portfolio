import { POINTS, type Point } from "./data";
import { PointLabel } from "./parts";

/* Peak allocated memory per point, drawn like the speedup instrument: base as a hollow ring, ours as a filled blue
   dot on a 0 to 160 GiB track, the extra memory at the right. Rows are grouped by what spends the extra memory
   (drafts/disclosure.md section 8): up to 8,192 tokens per forward, CUDA graphs and the sync-free dispatch
   buffers; from 16,384 tokens and at every largest batch (32k tokens or more per forward), activation checkpointing. */

const MAX = 160;
const TICKS = [0, 40, 80, 120, 160];
const x = (v: number) => `${(v / MAX) * 100}%`;
const cols = "grid grid-cols-[52px_minmax(0,1fr)_56px] gap-3 md:grid-cols-[64px_minmax(0,1fr)_64px]";

function Row({ p }: { p: Point }) {
  const d = Math.round(p.oursAlloc * 10 - p.baseAlloc * 10) / 10; // in tenths, so 101.1 - 39.6 is 61.5, not 61.4999…
  return (
    <div
      role="img"
      aria-label={`${p.id}: base ${p.baseAlloc} GiB, ours ${p.oursAlloc} GiB, ${d.toFixed(1)} GiB more`}
      className={`${cols} items-center py-[7px]`}
    >
      <PointLabel id={p.id} />
      <div className="relative h-3">
        <div className="absolute inset-x-0 top-1/2 border-t border-line" />
        {TICKS.map((t) => (
          <div
            key={t}
            className="absolute top-1/2 h-1.5 -translate-y-1/2 border-l border-line-strong"
            style={{ left: x(t) }}
          />
        ))}
        <div
          className="absolute top-1/2 h-px -translate-y-1/2 bg-blue/60"
          style={{ left: x(p.baseAlloc), width: x(d) }}
        />
        <div
          className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink-3 bg-paper"
          style={{ left: x(p.baseAlloc) }}
        />
        <div
          className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue shadow-[0_0_0_2px_var(--color-paper)]"
          style={{ left: x(p.oursAlloc) }}
        />
      </div>
      <span className="text-right font-mono text-[12.5px] whitespace-nowrap tabular-nums text-ink">
        +{Math.round(d)} GiB
      </span>
    </div>
  );
}

function Group({ label, points }: { label: string; points: Point[] }) {
  return (
    <div className="flex flex-col">
      <div className="pb-1 text-xs font-medium text-ink-3">{label}</div>
      {points.map((p) => (
        <Row key={p.id} p={p} />
      ))}
    </div>
  );
}

const tokens = (p: Point) => Number(p.id.split("x")[0]) * p.batch;

export function MemoryInstrument() {
  const graphs = POINTS.filter((p) => tokens(p) <= 8192);
  const ckpt = POINTS.filter((p) => tokens(p) > 8192);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-ink-2">
        <span className="font-medium text-ink">Peak memory per GPU (GiB), 8x B200</span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="size-[9px] rounded-full border-[1.5px] border-ink-3" /> Base
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-[9px] rounded-full bg-blue" /> Ours
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <Group label="Up to 8k tokens: CUDA graphs and dispatch buffers" points={graphs} />
        <Group label="16k tokens and up: activation checkpointing" points={ckpt} />
      </div>

      <div className={cols}>
        <span />
        <div className="relative h-4">
          {TICKS.map((t) => (
            <span
              key={t}
              className="absolute -translate-x-1/2 font-mono text-2xs tabular-nums text-ink-3"
              style={{ left: x(t) }}
            >
              {t}
            </span>
          ))}
        </div>
        <span />
      </div>
    </div>
  );
}
