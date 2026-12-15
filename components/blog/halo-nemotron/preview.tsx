import { useState } from "react";
import { cn } from "@/lib/utils";
import { HALO_PREVIEW_SVG } from "./preview-svg";

/**
 * The Halo post's card on the studio index. It plays from the start each time
 * the card turns to this post, and sits paused while another post is shown.
 */
export function HaloPreview({ playing }: { playing: boolean }) {
  const [run, setRun] = useState(0);
  const [wasPlaying, setWasPlaying] = useState(playing);
  if (playing !== wasPlaying) {
    setWasPlaying(playing);
    if (playing) setRun((r) => r + 1);
  }
  return (
    <div
      key={run}
      className={cn("hp h-full w-full", !playing && "hp-paused")}
      dangerouslySetInnerHTML={{ __html: HALO_PREVIEW_SVG }}
    />
  );
}
