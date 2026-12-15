import * as React from "react";
import { cn } from "@/lib/utils";

/* A results table for an article: sentence-case headers, hairlines between rows, numbers right-aligned in
   Plex Mono with tabular figures, an optional summary row. Wide tables scroll inside their own box so the page
   never scrolls sideways. */

export type Col<R> = {
  key: string;
  label: React.ReactNode;
  num?: boolean;
  className?: string;
  render: (row: R) => React.ReactNode;
};

export function DataTable<R>({
  cols,
  rows,
  summary,
  minWidth,
  className,
}: {
  cols: Col<R>[];
  rows: R[];
  summary?: React.ReactNode[];
  minWidth?: number;
  className?: string;
}) {
  return (
    <div className={cn("-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0", className)}>
      <table className="w-full border-collapse text-sm" style={minWidth ? { minWidth } : undefined}>
        <thead>
          <tr className="border-b border-line-strong">
            {cols.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(
                  "px-2 pb-2 align-bottom text-xs font-medium text-ink-3 first:pl-0 last:pr-0",
                  c.num ? "text-right" : "text-left",
                  c.className,
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line">
              {cols.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "px-2 py-2 align-baseline first:pl-0 last:pr-0",
                    c.num ? "text-right font-mono text-[12.5px] tabular-nums text-ink" : "text-ink-2",
                    c.className,
                  )}
                >
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {summary && (
          <tfoot>
            <tr>
              {summary.map((s, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-2 pt-2.5 align-baseline font-semibold text-ink first:pl-0 last:pr-0",
                    cols[i]?.num ? "text-right font-mono text-[12.5px] tabular-nums" : "text-sm",
                  )}
                >
                  {s}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/* A figure: the thing, then its caption in small sans, numbered "Figure N:" in page order (.larris-fig). */
export function Figure({
  children,
  source,
  className,
}: {
  children: React.ReactNode;
  source?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("larris-fig my-8 flex flex-col gap-3", className)}>
      {children}
      {source && <figcaption className="text-[13px] leading-5 text-ink-3">{source}</figcaption>}
    </figure>
  );
}

/* Point id in the kit's form, set as sequence length and batch: "8k x 6". */
export function PointLabel({ id }: { id: string }) {
  const [s, b] = id.split("x");
  const seq = `${Number(s) / 1024}k`;
  return (
    <span className="whitespace-nowrap font-mono text-[12.5px] tabular-nums text-ink">
      {seq}
      <span className="text-ink-3"> × </span>
      {b}
    </span>
  );
}

/* A share of an allowance (0..1) as a tick on a short hairline track with brackets at both ends. */
export function ShareTick({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <span
      className="inline-flex items-center justify-end gap-2"
      aria-label={label ?? `${value.toFixed(2)} of the allowance`}
    >
      <span aria-hidden className="relative inline-block h-2.5 w-14 rounded-[2px] border-x border-line-strong">
        <span className="absolute inset-x-0 top-1/2 border-t border-line-strong" />
        <span className="absolute top-1/2 left-1/2 h-1.5 -translate-y-1/2 border-l border-line-strong" />
        <span
          className="absolute top-0 h-full w-[2px] -translate-x-1/2 rounded-[1px] bg-blue"
          style={{ left: `${v * 100}%` }}
        />
      </span>
      <span className="w-8 text-right">{value.toFixed(2)}</span>
    </span>
  );
}
