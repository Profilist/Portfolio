import * as React from "react";
import { cn } from "@/lib/utils";
import { AnchoredPopover } from "@/components/larris/popover";
import { useHoverOpen } from "@/components/larris/use-hover-open";
import { MEASURES, type Measure } from "./measures";

/* Measurements beside the prose. A section file places one with <!-- figure:m-<id> --> right under the claim it
   backs; the data lives in MEASURES (measures.ts). Each is an enclosed card: the label (dotted underline) reveals the setup
   on hover or keyboard focus, and on touch by tap; then one row per option, a dot on a track scaled to its value. */

const fmt = (v: number) =>
  v >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : v >= 10 ? v.toFixed(1) : v.toFixed(2);

/* The label; hovering, focusing or tapping it shows the setup underneath. */
function Setup({ m }: { m: Measure }) {
  const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);
  const { open, show, hide, close, pressStart, press } = useHoverOpen();
  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        aria-expanded={open}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
        onFocus={show}
        onBlur={hide}
        onPointerDown={() => pressStart()}
        onClick={press}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className="cursor-default rounded-xs text-left text-[13px] leading-5 font-medium text-ink underline decoration-ink-4 decoration-dotted underline-offset-[3px]"
      >
        {m.label}
      </button>
      <AnchoredPopover anchor={anchor} open={open} onPointerEnter={show} onPointerLeave={hide} className="max-w-80">
        <div className="micro mb-1 text-ink-3">Setup</div>
        {m.setup}
      </AnchoredPopover>
    </>
  );
}

export function MeasureRow({ id }: { id: string }) {
  const m = MEASURES[id];
  if (!m) return <p className="my-4 text-sm text-warning-ink">Unknown measurement: {id}</p>;
  const max = Math.max(...m.cells.map((c) => c.value));
  return (
    <div
      role="group"
      aria-label={`Measured: ${m.label}`}
      className="my-5 flex flex-col gap-2 rounded-sm px-4 py-3.5 font-sans shadow-[inset_0_0_0_1px_var(--color-line)] sm:px-5"
    >
      <span>
        <Setup m={m} />
      </span>
      <div className="flex flex-col gap-1.5">
        {m.cells.map((c) => (
          <div key={c.name} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_7rem] items-center gap-3">
            <span className={cn("truncate text-xs", c.ours ? "font-medium text-ink" : "text-ink-3")}>{c.name}</span>
            <span className="relative h-3">
              <span className="absolute inset-x-0 top-1/2 border-t border-line" />
              <span
                className={cn("absolute top-1/2 left-0 h-px -translate-y-1/2", c.ours ? "bg-blue/60" : "bg-ink-4/60")}
                style={{ width: `${(c.value / max) * 100}%` }}
              />
              <span
                className={cn(
                  "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full",
                  c.ours ? "bg-blue" : "border-[1.5px] border-ink-3 bg-paper",
                )}
                style={{ left: `${(c.value / max) * 100}%` }}
              />
            </span>
            <span
              className={cn(
                "text-right font-mono text-[12.5px] whitespace-nowrap tabular-nums",
                c.ours ? "font-semibold text-ink" : "text-ink-2",
              )}
            >
              {fmt(c.value)} {c.unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
