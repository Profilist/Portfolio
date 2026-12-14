import * as React from "react";
import { cn } from "@/lib/utils";
import { POINTS } from "./data";
import { PointLabel } from "./parts";

/* Which paths take MXFP8 at each of the row's points. Thresholds and the points each path engages at are from
   drafts/disclosure.md §3 ("Engages from (Lightning ep8 points)"); batch-max means every largest-batch point. */

const BATCH_MAX = ["1024x32", "2048x20", "4096x11", "8192x6", "16384x3"];
const LONG = ["16384x1", "32768x1", ...BATCH_MAX];
const PATHS: { name: string; from: string; points: string[]; layers: "E" | "M" | "A" | "S" }[] = [
  { name: "Expert FFN GEMMs", from: "4,096 received rows per local expert", points: LONG, layers: "E" },
  { name: "Dispatch, forward and backward", from: "16,384 tokens per GPU", points: LONG, layers: "E" },
  { name: "Mamba projections", from: "8,192 tokens per forward", points: ["8192x1", ...LONG], layers: "M" },
  { name: "Shared experts", from: "16,384 tokens per forward", points: LONG, layers: "S" },
  {
    name: "Attention and MLP input gradients",
    from: "4,096 tokens per forward",
    points: ["4096x1", "8192x1", ...LONG],
    layers: "A",
  },
];

// layers_block_type from the model's config at revision a9904d24
const PATTERN = "MEMEMAEMEMEMAEMEMEMAEMEMEMAEMEMEMAEMEMEMEMAEMEMEMEME";
const HEIGHT = { M: "h-5", E: "h-3.5", A: "h-7" } as const;

export function Mxfp8Explorer() {
  const [point, setPoint] = React.useState("8192x6");
  const on = PATHS.map((p) => p.points.includes(point));
  const tokens = point
    .split("x")
    .map(Number)
    .reduce((a, b) => a * b, 1);

  const mIdx = [...PATTERN].flatMap((c, i) => (c === "M" ? [i] : []));
  const eIdx = [...PATTERN].flatMap((c, i) => (c === "E" ? [i] : []));
  const cellOn = (c: string, i: number) => {
    if (c === "A") return on[4];
    if (c === "E") return on[0] || on[1] || (on[3] && i !== eIdx[0] && i !== eIdx[eIdx.length - 1]);
    return on[2] && i !== mIdx[0] && i !== mIdx[mIdx.length - 1];
  };
  const count = [...PATTERN].filter((c, i) => cellOn(c, i)).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">Point</span>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Point">
          {POINTS.map((p) => {
            const sel = p.id === point;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={sel}
                onClick={() => setPoint(p.id)}
                className={cn(
                  "inline-flex h-7 items-center rounded-md px-2 transition-colors duration-fast ease-out [&_span]:text-inherit",
                  sel
                    ? "bg-blue-soft text-blue-ink [&_.text-ink-3]:text-blue-ink/60"
                    : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
                )}
              >
                <PointLabel id={p.id} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <div aria-hidden className="flex h-7 items-end gap-[2px]">
          {[...PATTERN].map((c, i) => (
            <span
              key={i}
              className={cn(
                "min-w-0 flex-1 rounded-[1px] transition-colors duration-base ease-out",
                HEIGHT[c as keyof typeof HEIGHT],
                cellOn(c, i) ? "bg-blue" : "bg-transparent shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
              )}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-ink-3">
          <span>
            <span className="font-mono tabular-nums text-ink">{tokens.toLocaleString("en-US")}</span> tokens per forward
          </span>
          <span>
            <span className="font-mono tabular-nums text-ink">{count}</span> of 52 layers run an MXFP8 path
          </span>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <table className="w-full min-w-[440px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line-strong">
              <th className="pb-2 text-left text-xs font-medium text-ink-3">Path</th>
              <th className="px-2 pb-2 text-left text-xs font-medium text-ink-3">Engages from</th>
              <th className="pb-2 text-right text-xs font-medium text-ink-3">At this point</th>
            </tr>
          </thead>
          <tbody>
            {PATHS.map((p, i) => (
              <tr key={p.name} className="border-b border-line">
                <td className="py-2 text-ink">{p.name}</td>
                <td className="px-2 py-2 text-ink-2">{p.from}</td>
                <td className="py-2 text-right">
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                    <span className={cn("size-1.5 rounded-full", on[i] ? "bg-blue" : "bg-ink-4")} />
                    {on[i] ? "MXFP8" : "BF16"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
