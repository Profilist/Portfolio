import { useEffect, useRef, useState } from "react";
import { AnchoredPopover } from "@/components/larris/popover";
import { useHoverOpen } from "@/components/larris/use-hover-open";
import { postEmbeds } from "@/components/blog/embeds";
import type { Post } from "@/lib/blog";
import { cn } from "@/lib/utils";

/**
 * The post's body. A post without figures is one block of rendered Markdown,
 * as it always was. A post with figures alternates prose and figures: each
 * figure sits outside `.larris-prose`, so the document styles never reach
 * into it, and the prose after it keeps its heading's space above.
 */
export function PostBody({ post, className }: { post: Post; className?: string }) {
  const embeds = postEmbeds(post.slug);
  const ref = useRef<HTMLDivElement>(null);
  const hasFigures = post.segments.some((segment) => segment.kind === "figure");

  return (
    <>
      {hasFigures ? (
        <div ref={ref} id="introduction" className={cn("larris-post-flow scroll-mt-24", className)}>
          {post.segments.map((segment, i) => {
            if (segment.kind === "html") {
              return <div key={i} className="larris-prose" dangerouslySetInnerHTML={{ __html: segment.html }} />;
            }
            const Figure = embeds?.figures[segment.name];
            return (
              <div key={i} className="larris-embed" data-figure={segment.name}>
                {Figure ? <Figure /> : <p className="my-8 text-sm text-warning-ink">Unknown figure: {segment.name}</p>}
              </div>
            );
          })}
        </div>
      ) : (
        <div
          ref={ref}
          id="introduction"
          className={cn("larris-prose", className)}
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      )}
      {embeds?.notes && <PostNotes root={ref} notes={embeds.notes} />}
    </>
  );
}

/**
 * Notes behind phrases (`<span class="larris-note" data-note="…">`, from
 * `#note:` links): the numbered list opens under the phrase on mouse hover,
 * keyboard focus or tap, and Escape closes it.
 */
function PostNotes({ root, notes }: { root: React.RefObject<HTMLDivElement | null>; notes: Record<string, string[]> }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const { open, show, hide, close, pressStart, press } = useHoverOpen();
  const items = anchor ? notes[anchor.dataset.note ?? ""] : undefined;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const noteOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>(".larris-note[data-note]") : null;
    const point = (note: HTMLElement) => {
      anchorRef.current = note;
      setAnchor(note);
    };
    const onOver = (e: PointerEvent) => {
      const note = noteOf(e.target);
      if (!note || e.pointerType !== "mouse") return;
      point(note);
      show();
    };
    const onOut = (e: PointerEvent) => {
      const note = noteOf(e.target);
      if (note && e.pointerType === "mouse" && noteOf(e.relatedTarget) !== note) hide();
    };
    const onDown = (e: PointerEvent) => {
      const note = noteOf(e.target);
      if (note) pressStart(note === anchorRef.current);
    };
    const onFocusIn = (e: FocusEvent) => {
      const note = noteOf(e.target);
      if (!note) return;
      point(note);
      show();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (noteOf(e.target)) hide();
    };
    const onClick = (e: MouseEvent) => {
      const note = noteOf(e.target);
      if (!note) return;
      point(note);
      press();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      const note = noteOf(e.target);
      if (note && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        point(note);
        press();
      }
    };
    const events = [
      ["pointerover", onOver],
      ["pointerout", onOut],
      ["pointerdown", onDown],
      ["focusin", onFocusIn],
      ["focusout", onFocusOut],
      ["click", onClick],
      ["keydown", onKey],
    ] as const;
    for (const [type, fn] of events) el.addEventListener(type, fn as EventListener);
    return () => {
      for (const [type, fn] of events) el.removeEventListener(type, fn as EventListener);
    };
  }, [root, show, hide, close, pressStart, press]);

  useEffect(() => {
    if (!anchor) return;
    anchor.setAttribute("aria-expanded", String(open));
    return () => anchor.setAttribute("aria-expanded", "false");
  }, [anchor, open]);

  return (
    <AnchoredPopover
      anchor={anchor}
      open={open && !!items}
      onPointerEnter={show}
      onPointerLeave={hide}
      className="w-80 max-w-[calc(100vw-16px)]"
    >
      <ol className="flex flex-col gap-0.5">
        {items?.map((item, i) => (
          <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-1">
            <span className="text-right font-mono tabular-nums text-ink-4">{i + 1}</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </AnchoredPopover>
  );
}
