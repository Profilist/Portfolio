import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * A small popover under an anchor (aligned to its left edge, above it when
 * there's no room below), kept on screen while the page scrolls. It renders
 * into the anchor's `.larris` page so the studio's tokens apply, and grows in
 * from the anchor (scale 0.95 and fade, 150ms).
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

  useLayoutEffect(() => {
    if (!open || !anchor) {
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
  }, [open, anchor]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !open || !anchor) return null;

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className={cn(
        "larris-pop fixed z-50 rounded-lg bg-surface p-3 font-sans text-xs leading-5 text-ink-2 shadow-[var(--v-shadow-lg)]",
        pos?.above ? "origin-bottom-left" : "origin-top-left",
        className,
      )}
      style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden" }}
    >
      {children}
    </div>,
    anchor.closest(".larris") ?? document.body,
  );
}
