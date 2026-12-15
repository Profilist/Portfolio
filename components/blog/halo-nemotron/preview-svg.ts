/**
 * The studio index's hover preview for the Halo post: three of the method's ideas, back to back, each a single move
 * that settles and holds before the next.
 *
 *   1. Mamba-2 kernels: one kernel per op, each a round trip to GPU memory, close up into one fused kernel on-chip.
 *   2. CUDA graphs: a launch per kernel with the GPU idle between them becomes one launch, kernels back to back.
 *   3. Spare memory: kept activations drop into the GPU's idle memory, and the recomputes they replace disappear.
 *
 * Schematic, like the method's own diagrams. Drawn as inline SVG at 560 x 350 (the 280 x 175 card at 2x) in the
 * studio's tokens, so it follows the theme and the page's fonts. Every animation shares one cycle and is timed
 * from its start, so restarting the markup replays it from scene 1, and reduced motion freezes it on the last scene.
 */

const T = 7.8; // s, the whole cycle
const SCENE = 2.6; // s per scene
const EASE = "cubic-bezier(.45,0,.2,1)";
const at = (s: number) => `${+((100 * s) / T).toFixed(3)}%`;

type Frame = [seconds: number, declarations: string];

function build() {
  let css = "";
  let n = 0;
  /** Keyframes over the whole cycle; holds the first and last frames out to 0% and 100%. */
  const anim = (frames: Frame[], easing = EASE) => {
    const name = `hp-${n++}`;
    const f = [...frames];
    if (f[0][0] > 0) f.unshift([0, f[0][1]]);
    if (f[f.length - 1][0] < T) f.push([T, f[f.length - 1][1]]);
    css += `@keyframes ${name}{${f.map(([t, d]) => `${at(t)}{${d}}`).join("")}}.hp .${name}{animation:${name} ${T}s ${easing} infinite}\n`;
    return name;
  };
  const text = (x: number, y: number, t: string, o: { size?: number; weight?: number; fill?: string; anchor?: string; cls?: string } = {}) =>
    `<text x="${x}" y="${y}" class="hp-sans${o.cls ? ` ${o.cls}` : ""}" font-size="${o.size ?? 19}" font-weight="${o.weight ?? 500}" fill="${o.fill ?? "var(--hp-ink-3)"}"${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${t}</text>`;
  /** The scene's title, and its place in the sequence as three short rules, its own in blue. */
  const head = (title: string, index: number) =>
    text(40, 66, title, { size: 20, weight: 600, fill: "var(--hp-ink)" }) +
    [0, 1, 2]
      .map((i) => `<rect x="${466 + i * 20}" y="58" width="14" height="3" rx="1.5" fill="${i === index ? "var(--hp-blue)" : "var(--hp-line-strong)"}"/>`)
      .join("");

  // Scenes fade in over 0.2s and out over 0.2s; the last one holds to the end of the cycle.
  const sceneB = anim([[0, "opacity:0"], [0.2, "opacity:1"], [SCENE - 0.15, "opacity:1"], [SCENE + 0.05, "opacity:0"]], "linear");
  const sceneC = anim([[SCENE - 0.05, "opacity:0"], [SCENE + 0.15, "opacity:1"], [2 * SCENE - 0.15, "opacity:1"], [2 * SCENE + 0.05, "opacity:0"]], "linear");
  const sceneD = anim([[2 * SCENE - 0.05, "opacity:0"], [2 * SCENE + 0.15, "opacity:1"]], "linear");
  const fadeOut = (t0: number, t1: number) => anim([[t0, "opacity:1"], [t1, "opacity:0"]], "ease-out");
  const fadeIn = (t0: number, t1: number) => anim([[t0, "opacity:0"], [t1, "opacity:1"]], "ease-out");
  const slideX = (t0: number, t1: number, dx: number) => anim([[t0, "transform:translateX(0)"], [t1, `transform:translateX(${dx}px)`]]);

  /* ---------- 1. Mamba-2 kernels ---------- */
  let b = "";
  {
    const X = 60, k = 7, w = 44, gap = 22, Y = 110, H = 36, memY = 252;
    const fused = k * w + (k - 1) * 4;
    const trips = fadeOut(0.6, 1.1);
    for (let i = 0; i < k; i++) {
      const x0 = X + i * (w + gap), x1 = X + i * (w + 4);
      b += `<rect class="${slideX(0.6, 1.3, x1 - x0)}" x="${x0}" y="${Y}" width="${w}" height="${H}" rx="3" fill="var(--hp-sage)"/>`;
      b += `<g class="${trips}"><line x1="${x0 + w / 2}" x2="${x0 + w / 2}" y1="${Y + H + 4}" y2="${memY - 4}" stroke="var(--hp-line-strong)" stroke-width="2" stroke-dasharray="4 4"/>`;
      b += `<circle class="hp-trip" style="animation-delay:-${(i * 0.13).toFixed(2)}s" cx="${x0 + w / 2}" cy="${Y + H + 8}" r="4.5" fill="var(--hp-ochre)"/></g>`;
    }
    const done = fadeIn(1.15, 1.55);
    b += `<g class="${done}"><rect x="${X}" y="${Y}" width="${fused}" height="${H}" rx="3" fill="var(--hp-sage)"/>`;
    b += `<rect x="${X - 6}" y="${Y - 6}" width="${fused + 12}" height="${H + 12}" rx="5" fill="none" stroke="var(--hp-blue)" stroke-width="2.5"/></g>`;
    b += `<rect x="40" y="${memY}" width="480" height="30" rx="3" fill="var(--hp-fill)"/>`;
    b += text(52, memY + 21, "GPU memory", { size: 18, fill: "var(--hp-ink-2)" });
    b += `<g class="${trips}">${text(40, 316, "one kernel per op, each a round trip to memory", { size: 19 })}</g>`;
    b += `<g class="${done}">${text(40, 316, "one fused kernel, kept on-chip", { size: 19, weight: 600, fill: "var(--hp-blue)" })}</g>`;
    b = `<g class="${sceneB}">${head("Mamba-2 kernels", 0)}${b}</g>`;
  }

  /* ---------- 2. CUDA graphs ---------- */
  let c = "";
  {
    const o = SCENE;
    const X = 100, k = 10, kw = 20, launch = 8, gapW = 16, hostY = 118, gpuY = 182, H = 30;
    const step = launch + gapW + kw - 6;
    const launches = fadeOut(o + 0.4, o + 0.9);
    c += text(40, hostY + 21, "Host", { size: 19 }) + text(40, gpuY + 21, "GPU", { size: 19 });
    c += `<line x1="${X}" x2="520" y1="${hostY + H / 2}" y2="${hostY + H / 2}" stroke="var(--hp-line)" stroke-width="1.5"/>`;
    c += `<line x1="${X}" x2="520" y1="${gpuY + H / 2}" y2="${gpuY + H / 2}" stroke="var(--hp-line)" stroke-width="1.5"/>`;
    for (let i = 0; i < k; i++) {
      const hx = X + i * step, gx = hx + launch + gapW - 6, gx1 = X + launch + 8 + i * (kw + 3);
      c += `<rect${i ? ` class="${launches}"` : ""} x="${hx}" y="${hostY}" width="${launch}" height="${H}" rx="2" fill="var(--hp-sand)"/>`;
      c += `<rect class="${slideX(o + 0.6, o + 1.4, gx1 - gx)}" x="${gx}" y="${gpuY}" width="${kw}" height="${H}" rx="2.5" fill="var(--hp-sky)"/>`;
    }
    const end = X + launch + 8 + k * (kw + 3) - 3;
    c += `<g class="${fadeOut(o + 0.9, o + 1.3)}">${text(40, 280, "a launch per kernel, the GPU idles between", { size: 19 })}</g>`;
    c += `<g class="${fadeIn(o + 1.3, o + 1.7)}"><line x1="${end + 6}" x2="${end + 6}" y1="${hostY - 8}" y2="${gpuY + H + 8}" stroke="var(--hp-blue)" stroke-width="2.5"/>`;
    c += `${text(40, 280, "one graph launch, kernels back to back", { size: 19, weight: 600, fill: "var(--hp-blue)" })}</g>`;
    c = `<g class="${sceneC}">${head("CUDA graphs", 1)}${c}</g>`;
  }

  /* ---------- 3. Spare memory, less recompute ---------- */
  let d = "";
  {
    const o = 2 * SCENE;
    const X = 40, W = 480, memY = 96, MH = 34, peak = 0.52 * W, margin = 0.1 * W;
    const keep = [30, 30, 30, 42, 42];
    const drop = keep.map((_, i) => o + 0.45 + i * 0.25);
    d += `<rect x="${X}" y="${memY}" width="${W}" height="${MH}" rx="3" fill="none" stroke="var(--hp-line-strong)" stroke-width="1.5"/>`;
    d += `<rect x="${X}" y="${memY}" width="${peak}" height="${MH}" rx="3" fill="var(--hp-fill)"/>`;
    d += `<rect x="${X + W - margin}" y="${memY}" width="${margin}" height="${MH}" fill="url(#hp-hatch)"/>`;
    let x = X + peak + 2;
    keep.forEach((w, i) => {
      const fall = anim([[drop[i], "transform:translateY(-46px);opacity:0"], [drop[i] + 0.3, "transform:translateY(0);opacity:1"]]);
      d += `<rect class="${fall}" x="${x}" y="${memY + 4}" width="${w - 3}" height="${MH - 8}" rx="2" fill="var(--hp-blue)"/>`;
      x += w;
    });
    d += text(X + 6, memY + MH + 26, "2nd step's peak", { size: 18 });
    d += text(X + peak + 4, memY + MH + 26, "idle, now kept activations", { size: 18, fill: "var(--hp-blue)" });

    // The backward pass: a dashed recompute before each of the first five blocks; each vanishes as its activations
    // are kept, and the blocks after it close the gap.
    const bY = 236, BH = 30, re = 30, bw = 40, g = 4;
    d += text(40, bY - 16, "Backward pass", { size: 19, weight: 600, fill: "var(--hp-ink-2)" });
    let px = X;
    let gone = 0;
    for (let i = 0; i < 7; i++) {
      if (i < 5) {
        d += `<rect class="${fadeOut(drop[i] + 0.1, drop[i] + 0.35)}" x="${px}" y="${bY}" width="${re}" height="${BH}" rx="2.5" fill="none" stroke="var(--hp-sky)" stroke-width="2" stroke-dasharray="4 3"/>`;
        px += re + g;
        gone++;
      }
      const frames: Frame[] = [[0, "transform:translateX(0)"]];
      for (let r = 0; r < gone; r++) {
        frames.push([drop[r] + 0.15, `transform:translateX(${-r * (re + g)}px)`], [drop[r] + 0.4, `transform:translateX(${-(r + 1) * (re + g)}px)`]);
      }
      d += `<rect class="${anim(frames)}" x="${px}" y="${bY}" width="${bw}" height="${BH}" rx="2.5" fill="var(--hp-sky)"/>`;
      px += bw + g;
    }
    d += text(40, bY + BH + 34, "dashed: recomputed blocks, skipped once kept", { size: 18 });
    d = `<g class="${sceneD}">${head("Spare memory, less recompute", 2)}${d}</g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 350" width="100%" height="100%" role="img" aria-label="Three ideas from the method: Mamba-2 kernels fused on-chip, CUDA graphs launching a block's kernels at once, and spare GPU memory replacing recomputation.">
<defs><pattern id="hp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.5" height="8" fill="var(--hp-ink-4)"/></pattern></defs>
<style>
.hp{--hp-paper:var(--v-surface);--hp-ink:var(--v-ink);--hp-ink-2:var(--v-ink-2);--hp-ink-3:var(--v-ink-3);--hp-ink-4:var(--v-ink-4);--hp-line:var(--v-line);--hp-line-strong:var(--v-line-strong);--hp-fill:var(--v-surface-3);--hp-blue:var(--v-accent);
--hp-sage:color-mix(in srgb,var(--v-tint-sage-ink) 45%,var(--v-tint-sage));--hp-sky:color-mix(in srgb,var(--v-tint-sky-ink) 45%,var(--v-tint-sky));--hp-ochre:color-mix(in srgb,var(--v-tint-ochre-ink) 45%,var(--v-tint-ochre));--hp-sand:color-mix(in srgb,var(--v-tint-sand-ink) 45%,var(--v-tint-sand))}
.hp .hp-sans{font-family:var(--font-sans);letter-spacing:-0.005em}
${css}@keyframes hp-trip{0%,100%{transform:translateY(0)}50%{transform:translateY(${252 - 110 - 36 - 12}px)}}.hp .hp-trip{animation:hp-trip .9s ease-in-out infinite}
.hp.hp-paused *{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.hp *{animation-play-state:paused!important;animation-delay:-${T - 0.4}s!important}}
</style>
<rect width="560" height="350" fill="var(--hp-paper)"/>
${b}${c}${d}
</svg>`;
}

/** The preview's markup, built once. */
export const HALO_PREVIEW_SVG = build();
