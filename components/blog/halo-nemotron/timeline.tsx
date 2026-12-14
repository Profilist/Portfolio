import * as React from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, Change, Kind, Panel, Part } from "./timeline-spec";

/* Before/after timeline. Base above, ours below, on one clock: a playhead sweeps both at the same speed, each block
   fills as it passes, and each panel's finish line stays where it ends. Plays once when it scrolls into view; the
   scrubber under it drags through time; Replay plays it again. Reduced motion shows the finished state.

   Detail on demand: every block belongs to a part. Hovering or tapping a block lights it and its counterparts in the
   other panel and shows what it was and what it became. The numbered changes below light every block a change
   touched. Schematic only: shapes show the mechanism, not measured durations. */

const KINDS: Record<Kind, { label: string; fill: string; ghost: string }> = {
  compute: { label: "Compute", fill: "bg-sky-mark", ghost: "bg-sky-mark/25" },
  comm: { label: "Transfer", fill: "bg-sage-mark", ghost: "bg-sage-mark/25" },
  host: { label: "Host", fill: "bg-sand-mark", ghost: "bg-sand-mark/30" },
  compile: { label: "Compile", fill: "bg-ochre-mark", ghost: "bg-ochre-mark/25" },
  scale: { label: "Shared scale", fill: "bg-ochre-mark", ghost: "bg-ochre-mark/25" },
  wait: { label: "Waiting", fill: "hatch-strong", ghost: "hatch-faint" },
  reuse: {
    label: "Kept, not recomputed",
    fill: "shadow-[inset_0_0_0_1.5px_var(--color-ink-2)]",
    ghost: "shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
  },
};

const end = (p: Panel) => Math.max(...p.blocks.map((b) => b.start + b.dur));
const partsOf = (b: Block) => (b.part == null ? [] : Array.isArray(b.part) ? b.part : [b.part]);
const COLS = "grid grid-cols-[56px_minmax(0,1fr)] gap-3 sm:grid-cols-[72px_minmax(0,1fr)]";

/* Plays t from 0 to 1 over about `ms`, slowed where rateAt(t) < 1 so short sections stay on screen long enough to read. */
function usePlayback(ms: number, rateAt: (t: number) => number) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [t, setT] = React.useState(reduced ? 1 : 0);
  const raf = React.useRef(0);
  const played = React.useRef(false);
  const scrubbed = React.useRef(false);
  const rate = React.useRef(rateAt);
  React.useEffect(() => {
    rate.current = rateAt;
  }, [rateAt]);

  const play = React.useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (reduced) return setT(1);
    let v = 0;
    let last = performance.now();
    setT(0);
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      v = Math.min(1, v + (dt / ms) * rate.current(v));
      setT(v);
      if (v < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [ms, reduced]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* Play once the whole diagram sits in the upper three-quarters of the screen, where the reader's eyes are,
       rather than as soon as it peeks in at the bottom. Once it leaves the screen entirely it rewinds, so it plays
       again on the way back, unless the reader has scrubbed it by hand. */
    const start = new IntersectionObserver(
      ([e]) => {
        // "whole": all of it, or as much as fits when the diagram is taller than that part of the screen
        const room = Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? Infinity);
        if (e.isIntersecting && e.intersectionRect.height >= room * 0.95 && !played.current) {
          played.current = true;
          play();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 0.9, 0.95, 1], rootMargin: "0px 0px -25% 0px" },
    );
    const leave = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && played.current && !scrubbed.current) {
        cancelAnimationFrame(raf.current);
        played.current = false;
        setT(reduced ? 1 : 0);
      }
    });
    start.observe(el);
    leave.observe(el);
    return () => {
      start.disconnect();
      leave.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [play, reduced]);

  const scrub = (v: number) => {
    cancelAnimationFrame(raf.current);
    played.current = true;
    scrubbed.current = true;
    setT(Math.max(0, Math.min(1, v)));
  };
  return { ref, t, play, scrub };
}

function PanelView({
  name,
  panel,
  now,
  total,
  active,
  onBlock,
  onLeave,
}: {
  name: string;
  panel: Panel;
  now: number;
  total: number;
  active: Set<string> | null;
  onBlock: (b: Block, sticky: boolean) => void;
  onLeave: () => void;
}) {
  const pct = (v: number) => `${(v / total) * 100}%`;
  const fin = end(panel);
  const head = Math.min(now, fin);
  return (
    <div className="flex flex-col gap-1.5">
      <div className={COLS}>
        <span className="text-xs font-semibold text-ink">{name}</span>
        <div className="relative h-4">
          {panel.phases?.map((ph, i, all) => {
            const next = all[i + 1]?.at ?? fin;
            return (
              <span
                key={ph.label + ph.at}
                title={ph.label}
                className="absolute top-0 truncate border-l border-line-strong pr-1 pl-1 text-2xs leading-4 text-ink-3"
                style={{ left: pct(ph.at), maxWidth: pct(next - ph.at) }}
              >
                {(next - ph.at) / total >= ph.label.length * 0.009 ? ph.label : null}
              </span>
            );
          })}
        </div>
      </div>
      {panel.lanes.map((lane, li) => (
        <div key={lane} className={cn(COLS, "items-center")}>
          <span className="truncate text-2xs text-ink-3">{lane}</span>
          <div className="relative h-4" onPointerLeave={onLeave}>
            <div className="absolute inset-x-0 top-1/2 border-t border-line" />
            {panel.blocks
              .filter((b) => b.lane === li)
              .map((b, i) => {
                const k = KINDS[b.kind];
                const lit = Math.max(0, Math.min(1, (now - b.start) / b.dur));
                const on = active ? partsOf(b).some((p) => active.has(p)) : false;
                return (
                  <div
                    key={i}
                    onPointerEnter={(e) => e.pointerType === "mouse" && onBlock(b, false)}
                    onClick={() => onBlock(b, true)}
                    className={cn(
                      "absolute cursor-pointer overflow-hidden rounded-[2px] transition-opacity duration-fast ease-out",
                      k.ghost,
                      b.half ? "top-[5px] h-[6px]" : "inset-y-0",
                      active && !on && "opacity-25",
                      on && "outline-[1.5px] outline-offset-1 outline-ink outline-solid",
                    )}
                    style={{ left: pct(b.start), width: `max(2px, ${pct(b.dur)})` }}
                  >
                    <div className={cn("h-full rounded-[2px]", k.fill)} style={{ width: `${lit * 100}%` }} />
                  </div>
                );
              })}
          </div>
        </div>
      ))}
      <div aria-hidden className={cn(COLS, "pointer-events-none")}>
        <span />
        <div className="relative">
          <div
            className="absolute bottom-0 w-px bg-blue"
            style={{ left: pct(head), height: `${panel.lanes.length * 22 + 2}px`, opacity: now > 0 ? 1 : 0 }}
          />
        </div>
      </div>
    </div>
  );
}

function Scrubber({ t, onScrub, onReplay }: { t: number; onScrub: (v: number) => void; onReplay: () => void }) {
  const track = React.useRef<HTMLDivElement>(null);
  const at = (e: React.PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    onScrub((e.clientX - r.left) / r.width);
  };
  return (
    <div className={cn(COLS, "items-center")}>
      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay"
        className="-ml-1 inline-flex size-6 items-center justify-center rounded-md text-ink-3 transition-colors duration-fast ease-out hover:bg-surface-2 hover:text-ink [&_svg]:size-3.5"
      >
        <RotateCcw />
      </button>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Time"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(t * 100)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") onScrub(t + 0.05);
          if (e.key === "ArrowLeft") onScrub(t - 0.05);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          at(e);
        }}
        onPointerMove={(e) => e.buttons & 1 && at(e)}
        className="group relative h-5 cursor-ew-resize touch-none outline-none"
      >
        <div className="absolute inset-x-0 top-1/2 border-t border-line-strong" />
        <div className="absolute top-1/2 left-0 border-t border-blue" style={{ width: `${t * 100}%` }} />
        <div
          className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue shadow-[0_0_0_2px_var(--color-paper)] group-focus-visible:ring-2 group-focus-visible:ring-blue/40"
          style={{ left: `${t * 100}%` }}
        />
      </div>
    </div>
  );
}

function PartLine({ part }: { part: Part }) {
  return (
    <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-sm">
      <span className="text-xs leading-[20px] text-ink-3">Base</span>
      <span className={part.base ? "text-ink-2" : "text-ink-4"}>{part.base ?? "Not there"}</span>
      <span className="text-xs leading-[20px] text-ink-3">Ours</span>
      <span className={part.ours ? "text-ink" : "text-ink-4"}>{part.ours ?? "Removed"}</span>
    </div>
  );
}

export function BeforeAfter({
  base,
  ours,
  parts = [],
  changes = [],
  ms = 9000,
  label,
  legend = true,
}: {
  base: Panel;
  ours: Panel;
  parts?: Part[];
  changes?: Change[];
  ms?: number;
  label: string;
  legend?: boolean;
}) {
  const total = Math.max(end(base), end(ours));

  /* Where each panel is at time t, and which part the highlight follows. When both panels have the same phases, each
     runs a phase on the shared clock and waits at its border until the other finishes it, so the two always start a
     phase together; the highlight follows whichever is still moving. */
  const stateAt = React.useCallback(
    (t: number) => {
      let now = t * total;
      let oursNow = now;
      let baseWaiting = false;
      if (base.phases && ours.phases && base.phases.length === ours.phases.length) {
        const bp = base.phases,
          op = ours.phases;
        const bLen = bp.map((p, i) => (bp[i + 1]?.at ?? end(base)) - p.at);
        const oLen = op.map((p, i) => (op[i + 1]?.at ?? end(ours)) - p.at);
        const span = bLen.map((l, i) => Math.max(l, oLen[i]));
        let g = t * span.reduce((x, y) => x + y, 0);
        let i = 0;
        while (i < span.length - 1 && g > span[i]) {
          g -= span[i];
          i++;
        }
        now = bp[i].at + Math.min(g, bLen[i]);
        oursNow = op[i].at + Math.min(g, oLen[i]);
        baseWaiting = g > bLen[i] && g < oLen[i];
      }
      let auto: string | null = null;
      if (t > 0 && t < 1) {
        const [panel, clock] = baseWaiting ? [ours, oursNow] : [base, now];
        const under = panel.blocks
          .filter((b) => b.start <= clock && partsOf(b).length)
          .sort((x, y) => y.start - x.start || x.lane - y.lane)[0];
        auto = under ? partsOf(under)[0] : null;
      }
      return { now, oursNow, auto };
    },
    [base, ours, total],
  );

  /* Runs of t where the highlight stays on one part; a run shorter than MIN_DWELL ms plays slower to reach it. */
  const MIN_DWELL = 2000;
  const runs = React.useMemo(() => {
    const out: { from: number; to: number }[] = [];
    const N = 800;
    let start = 0;
    let cur: string | null = stateAt(0.5 / N).auto;
    for (let k = 1; k <= N; k++) {
      const v: string | null = k === N ? null : stateAt((k + 0.5) / N).auto;
      if (v !== cur || k === N) {
        out.push({ from: start / N, to: k / N });
        start = k;
        cur = v;
      }
    }
    return out;
  }, [stateAt]);
  const rateAt = React.useCallback(
    (t: number) => {
      const r = runs.find((x) => t >= x.from && t < x.to);
      if (!r) return 1;
      return Math.min(1, ((r.to - r.from) * ms) / MIN_DWELL);
    },
    [runs, ms],
  );

  const { ref, t, play, scrub } = usePlayback(ms, rateAt);
  const { now, oursNow, auto } = stateAt(t);
  const used = Array.from(new Set([...base.blocks, ...ours.blocks].map((b) => b.kind)));
  const byId = React.useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts]);

  // sticky: chosen by a click; hover: transient, mouse only; auto: the part under the playhead while it plays
  const [sticky, setSticky] = React.useState<{ change?: number; part?: string } | null>(null);
  const [hover, setHover] = React.useState<string | null>(null);
  const replay = () => {
    setSticky(null);
    setHover(null);
    play();
  };
  const sel = hover ? { part: hover } : (sticky ?? (auto ? { part: auto } : null));
  const activeIds = sel?.change != null ? changes[sel.change].parts : sel?.part ? [sel.part] : null;
  const active = activeIds ? new Set(activeIds) : null;

  const onBlock = (b: Block, isSticky: boolean) => {
    const p = partsOf(b)[0];
    if (!p) return;
    if (isSticky) {
      setHover(null);
      setSticky((s) => (s?.part === p ? null : { part: p }));
    } else setHover(p);
  };

  return (
    <div ref={ref} className="flex flex-col gap-4" aria-label={label}>
      <div className="flex flex-col gap-5 select-none">
        <PanelView
          name="Base"
          panel={base}
          now={now}
          total={total}
          active={active}
          onBlock={onBlock}
          onLeave={() => setHover(null)}
        />
        <PanelView
          name="Ours"
          panel={ours}
          now={oursNow}
          total={total}
          active={active}
          onBlock={onBlock}
          onLeave={() => setHover(null)}
        />
        <Scrubber t={t} onScrub={scrub} onReplay={replay} />
      </div>

      {legend && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
          {used.map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className={cn("inline-block h-2.5 w-3.5 rounded-[2px]", KINDS[k].fill)} />
              {KINDS[k].label}
            </span>
          ))}
        </div>
      )}

      {parts.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line pt-4">
          {changes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {changes.map((c, i) => {
                const on = sticky?.change === i;
                return (
                  <button
                    key={c.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setHover(null);
                      setSticky(on ? null : { change: i });
                    }}
                    className={cn(
                      "inline-flex h-7 items-center gap-2 rounded-md px-2.5 text-sm transition-colors duration-fast ease-out",
                      on
                        ? "bg-blue-soft text-blue-ink"
                        : "text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
                    )}
                  >
                    <span className="font-mono text-xs tabular-nums text-ink-3">{i + 1}</span>
                    {c.label}
                  </button>
                );
              })}
            </div>
          )}
          <div className="min-h-[46px]" aria-live="polite">
            {activeIds ? (
              <div className="flex flex-col gap-3">
                {activeIds
                  .map((id) => byId.get(id))
                  .filter(Boolean)
                  .map((p) => (
                    <PartLine key={p!.id} part={p!} />
                  ))}
              </div>
            ) : (
              <p className="text-sm text-ink-3">
                {changes.length > 0
                  ? "Hover or tap a block, or pick a change."
                  : "Hover or tap a block to see what changed."}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
