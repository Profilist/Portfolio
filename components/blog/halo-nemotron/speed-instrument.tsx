import { POINTS, type Point } from "./data";
import { PointLabel } from "./parts";

/* Per-point throughput as an instrument: each point is a hairline track from 0 to 55k tokens/s/GPU with ticks
   every 10k, base as a hollow ring, ours as a filled blue dot, joined by a thin line. The speedup sits at the
   right in mono. Two groups: batch 1, and the largest batch that fits on base. No motion: it is read, not watched. */

const MAX = 55000;
const TICKS = [0, 10000, 20000, 30000, 40000, 50000];
const x = (v: number) => `${(v / MAX) * 100}%`;

function Row({ p }: { p: Point }) {
  return (
    <div
      role="img"
      aria-label={`${p.id}: base ${p.base.toLocaleString()} tokens/s/GPU, ours ${p.ours.toLocaleString()}, ${p.speedup.toFixed(2)}x`}
      className="grid grid-cols-[52px_minmax(0,1fr)_48px] items-center gap-3 py-[7px] md:grid-cols-[64px_minmax(0,1fr)_56px]"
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
          style={{ left: x(p.base), width: `calc(${x(p.ours - p.base)})` }}
        />
        <div
          className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink-3 bg-paper"
          style={{ left: x(p.base) }}
        />
        <div
          className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue shadow-[0_0_0_2px_var(--color-paper)]"
          style={{ left: x(p.ours) }}
        />
      </div>
      <span className="text-right font-mono text-[12.5px] tabular-nums text-ink">{p.speedup.toFixed(2)}x</span>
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

export function SpeedInstrument() {
  const b1 = POINTS.filter((p) => !p.batchMax);
  const bm = POINTS.filter((p) => p.batchMax);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-ink-2">
        <span className="font-medium text-ink">Tokens/s per GPU, 8x B200</span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="size-[9px] rounded-full border-[1.5px] border-ink-3" /> Base
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-[9px] rounded-full bg-blue" /> Ours
          </span>
        </span>
      </div>

      <div className="relative">
        <div className="flex flex-col gap-4 md:px-0">
          <Group label="Batch 1" points={b1} />
          <Group label="Largest batch that fits on base" points={bm} />
        </div>
      </div>

      <div className="grid grid-cols-[52px_minmax(0,1fr)_48px] gap-3 md:grid-cols-[64px_minmax(0,1fr)_56px]">
        <span />
        <div className="relative h-4">
          {TICKS.map((t, i) => (
            <span
              key={t}
              className={`absolute -translate-x-1/2 font-mono text-2xs tabular-nums text-ink-3 ${i % 2 ? "hidden sm:block" : ""}`}
              style={{ left: x(t) }}
            >
              {t === 0 ? "0" : `${t / 1000}k`}
            </span>
          ))}
        </div>
        <span />
      </div>
    </div>
  );
}
