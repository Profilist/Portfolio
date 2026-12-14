import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Open on mouse hover (with a short grace period to reach the popover) or
 * keyboard focus; a press toggles it. A tap focuses and clicks at once, so a
 * press compares with the state at pointer-down: the first tap opens, the next
 * one closes.
 */
export function useHoverOpen() {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const wasOpen = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 120);
  }, []);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
  }, []);
  /** Call on pointer-down; `same` says whether the press is on what the popover is already showing. */
  const pressStart = useCallback((same = true) => {
    wasOpen.current = openRef.current && same;
  }, []);
  const press = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(!wasOpen.current);
    wasOpen.current = !wasOpen.current;
  }, []);
  return { open, show, hide, close, pressStart, press };
}
