import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * A small popover under an anchor (aligned to its left edge, above it when
 * there's no room below), kept on screen while the page scrolls. It renders
 * into the anchor's `.larris` page so the studio's tokens apply. It eases in
 * from the anchor (fade, scale 0.95 and an 8px slide, 150ms) and fades back
 * out the same way when it closes.
 */
export function AnchoredPopover({
  anchor,
  open,
  children,
  className,
  onPointerEnter,
  onPointerLeave,
}: {
  anchor: HTMLElement | null;
  open: boolean;
  children: ReactNode;
  className?: string;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; above: boolean } | null>(null);
  // Stays mounted after `open` turns false until the exit animation ends.
  const [rendered, setRendered] = useState(false);
  const showing = open && !!anchor;
  if (showing && !rendered) setRendered(true);

  useLayoutEffect(() => {
    if (!rendered || !anchor) {
      setPos(null);
      return;
    }
    const place = () => {
      const a = anchor.getBoundingClientRect();
      const w = ref.current?.offsetWidth ?? 0;
      const h = ref.current?.offsetHeight ?? 0;
      const gap = 6;
      const above = a.bottom + gap + h > window.innerHeight - 8 && a.top - gap - h > 8;
      setPos({
        top: above ? a.top - gap - h : a.bottom + gap,
        left: Math.max(8, Math.min(a.left, window.innerWidth - 8 - w)),
        above,
      });
    };
    place();
    // Measure again once the popover has its size.
    const frame = requestAnimationFrame(place);
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.addEventListener("resize", place);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [rendered, anchor]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !rendered || !anchor) return null;

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      data-state={showing ? "open" : "closed"}
      data-side={pos?.above ? "top" : "bottom"}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && !showing) setRendered(false);
      }}
      className={cn(
        "larris-pop fixed z-50 rounded-lg bg-surface p-3 font-sans text-xs leading-5 text-ink-2 shadow-[var(--v-shadow-lg)]",
        pos?.above ? "origin-bottom-left" : "origin-top-left",
        !showing && "pointer-events-none",
        className,
      )}
      style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden" }}
    >
      {children}
    </div>,
    anchor.closest(".larris") ?? document.body,
  );
}
