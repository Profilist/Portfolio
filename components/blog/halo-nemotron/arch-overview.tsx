import * as React from "react";
import { cn } from "@/lib/utils";

/* Nemotron 3.5 Lightning at a glance: the stack as its repeating groups, each block type called out beside it.
   Layer order from layers_block_type in config.json at a9904d24: MEMEMAE ×5, ME ×3, MAE, ME ×4 (52 layers).
   Block details from the Nemotron 3 Nano technical report §2.1 and Table 1 (Lightning 3.5 was initialized from
   Nano 3 Base): Mamba-2 with 8 B/C groups; granular MoE with shared experts, squared ReLU and a sigmoid router;
   grouped-query attention with 32 query and 2 KV heads; no positional embeddings. Numbers sit in the caption. */

type T = "M" | "E" | "A";
const PATTERN = "MEMEMAEMEMEMAEMEMEMAEMEMEMAEMEMEMAEMEMEMEMAEMEMEMEME";
const GROUPS: { rep: number; seq: T[] }[] = [
  { rep: 5, seq: ["M", "E", "M", "E", "M", "A", "E"] },
  { rep: 3, seq: ["M", "E"] },
  { rep: 1, seq: ["M", "A", "E"] },
  { rep: 4, seq: ["M", "E"] },
];
const KIND: Record<T, { name: string; title: string; mark: string; soft: string }> = {
  M: { name: "Mamba-2", title: "Mamba-2", mark: "bg-sage-mark", soft: "bg-sage-mark/35" },
  E: { name: "MoE", title: "MoE", mark: "bg-sky-mark", soft: "bg-sky-mark/35" },
  A: { name: "Attention", title: "Grouped-query attention", mark: "bg-ochre-mark", soft: "bg-ochre-mark/35" },
};

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useInView<E extends HTMLElement>() {
  const ref = React.useRef<E>(null);
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, visible };
}

/* six distinct picks out of n, from a seed */
function picks(n: number, seed: number, k = 6) {
  let s = seed * 9301 + 49297;
  const out = new Set<number>();
  while (out.size < k) {
    s = (s * 9301 + 49297) % 233280;
    out.add(Math.floor((s / 233280) * n));
  }
  return out;
}

function Box({
  children,
  tone = "plain",
  className,
}: {
  children: React.ReactNode;
  tone?: "plain" | T | "accent";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center justify-center rounded-sm px-2 text-[11px] font-medium whitespace-nowrap",
        tone === "plain" && "bg-paper text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
        tone === "accent" && "bg-blue-soft text-blue-ink",
        (tone === "M" || tone === "E" || tone === "A") && cn(KIND[tone].soft, "text-ink"),
        className,
      )}
    >
      {children}
    </span>
  );
}
const Arrow = () => <span aria-hidden className="h-px w-3 shrink-0 bg-line-strong sm:w-4" />;
const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs leading-5 text-ink-3">{children}</p>
);

/* ---------- Mamba-2: SSD computes the scan in chunks ---------- */
function MambaSchematic({ live }: { live: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-y-2">
        <Box>Project</Box>
        <Arrow />
        <Box>Conv</Box>
        <Arrow />
        <Box tone="M">Scan</Box>
        <Arrow />
        <Box>Norm</Box>
        <Arrow />
        <Box>Project</Box>
      </div>
      <div className="relative flex h-6 gap-[3px]" aria-hidden>
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="relative flex-1 overflow-hidden rounded-[2px] bg-sage-mark/20">
            {/* the causal matrix multiply inside a chunk: its lower triangle */}
            <span className="absolute inset-0 bg-sage-mark/60 [clip-path:polygon(0_0,0_100%,100%_100%)]" />
          </span>
        ))}
        <span
          className={cn(
            "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue shadow-[0_0_0_2px_var(--color-surface)]",
            live ? "arch-carry" : "left-full",
          )}
        />
      </div>
      <Note>Reads the sequence in chunks, passing a fixed-size memory from one chunk to the next.</Note>
    </div>
  );
}

/* ---------- MoE: a sigmoid router over many small experts, plus a shared one ---------- */
function MoeSchematic({ live }: { live: boolean }) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (!live || reduced()) return;
    const id = setInterval(() => setTick((t) => t + 1), 1800);
    return () => clearInterval(id);
  }, [live]);
  const on = picks(16, 1 + tick);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-y-2">
        <Box>Router</Box>
        <Arrow />
        <div className="grid flex-1 grid-cols-8 gap-[3px]" aria-hidden>
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-3 rounded-[2px] transition-colors duration-base ease-out",
                on.has(i) ? "bg-blue" : "bg-sky-mark/35",
              )}
            />
          ))}
        </div>
        <Arrow />
        <Box tone="accent">Shared</Box>
      </div>
      <Note>Each token goes to 6 of 128 small experts, plus a shared expert that sees every token.</Note>
    </div>
  );
}

/* ---------- Attention: grouped-query, 32 query heads over 2 key-value heads ---------- */
function AttentionSchematic() {
  const Q = 32;
  const KV = 2;
  const per = Q / KV;
  const w = 300;
  const step = w / Q;
  return (
    <div className="flex flex-col gap-3">
      <svg viewBox={`0 0 ${w} 62`} className="h-[62px] w-full" aria-hidden>
        {Array.from({ length: Q }).map((_, i) => {
          const g = Math.floor(i / per);
          const x = step / 2 + i * step;
          const kx = (g + 0.5) * (w / KV);
          return (
            <g key={i}>
              <line x1={x} y1={11} x2={kx} y2={46} stroke="var(--color-line-strong)" strokeWidth="0.75" />
              <circle
                cx={x}
                cy={7}
                r={3.4}
                fill="var(--color-paper)"
                stroke="var(--color-ochre-mark)"
                strokeWidth="1.25"
              />
            </g>
          );
        })}
        {Array.from({ length: KV }).map((_, g) => {
          const kx = (g + 0.5) * (w / KV);
          return <rect key={g} x={kx - 22} y={45} width={44} height={13} rx={2} fill="var(--color-ochre-mark)" />;
        })}
      </svg>
      <Note>
        Every token looks back at all earlier tokens, with 32 query heads sharing 2 key-value heads to save memory.
      </Note>
    </div>
  );
}

function Callout({
  t,
  focus,
  onFocus,
  children,
}: {
  t: T;
  focus: T | null;
  onFocus: (t: T | null) => void;
  children: React.ReactNode;
}) {
  const count = [...PATTERN].filter((c) => c === t).length;
  return (
    <div
      onPointerEnter={() => onFocus(t)}
      onPointerLeave={() => onFocus(null)}
      className={cn(
        "flex flex-col gap-3 rounded-sm bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-line)] transition-opacity duration-base ease-out",
        focus && focus !== t && "opacity-40",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className={cn("size-2 rounded-[1px]", KIND[t].mark)} />
          {KIND[t].title}
        </span>
        <span className="font-mono text-xs tabular-nums text-ink-3">x{count}</span>
      </div>
      {children}
    </div>
  );
}

function Chip({ t, dim }: { t: T; dim: boolean }) {
  return (
    <span
      className={cn(
        "flex h-6 items-center gap-1.5 rounded-sm bg-paper px-2 text-[11px] text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] transition-opacity duration-base ease-out",
        dim && "opacity-30",
      )}
    >
      <span className={cn("size-2 rounded-[1px]", KIND[t].mark)} />
      {KIND[t].name}
    </span>
  );
}
const Stem = () => <span aria-hidden className="mx-auto h-3 w-px bg-line-strong" />;

export function ArchOverview() {
  const [focus, setFocus] = React.useState<T | null>(null);
  const { ref, visible } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
      {/* the stack, input at the bottom */}
      <div className="flex flex-col-reverse">
        <span className="mx-auto text-xs text-ink-3">Tokens in</span>
        <Stem />
        <Box className="mx-auto">Embedding</Box>
        {GROUPS.map((g, gi) => (
          <React.Fragment key={gi}>
            <Stem />
            <div className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-2">
              <span className="text-right font-mono text-xs tabular-nums text-ink-3">{g.rep}x</span>
              <div className="flex flex-col-reverse gap-1 rounded-sm p-1.5 shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
                {g.seq.map((t, i) => (
                  <span key={i} onPointerEnter={() => setFocus(t)} onPointerLeave={() => setFocus(null)}>
                    <Chip t={t} dim={!!focus && focus !== t} />
                  </span>
                ))}
              </div>
            </div>
          </React.Fragment>
        ))}
        <Stem />
        <Box className="mx-auto">Norm, LM head</Box>
        <Stem />
        <span className="mx-auto text-xs text-ink-3">Next token</span>
      </div>

      <div className="flex flex-col justify-center gap-3">
        <Callout t="M" focus={focus} onFocus={setFocus}>
          <MambaSchematic live={visible} />
        </Callout>
        <Callout t="E" focus={focus} onFocus={setFocus}>
          <MoeSchematic live={visible} />
        </Callout>
        <Callout t="A" focus={focus} onFocus={setFocus}>
          <AttentionSchematic />
        </Callout>
      </div>
    </div>
  );
}
