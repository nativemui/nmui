import docsStyles from "../docs.css" with { type: "css" };
import { demo } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Motion — nmui docs";

// One resize listener at a time — render() runs on every
// visit to the page, so the previous one is removed first.
let travelResize = null;

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Motion</display>
      <nmui-title large class="page-lede">Motion in M3 Expressive is physics: springs with a damping ratio and a stiffness, in two schemes. Spatial springs move things and may overshoot; effects springs fade and recolor, and never do. Expressive is the default scheme — the opinionated one, for hero moments and key interactions. Every spring below is a <code>linear()</code> approximation of a real spring, used as a transition or animation easing: <code>transition: transform var(--md-sys-motion-spring-fast-effects);</code>. Press Run on any of them and watch the dot travel — the difference between the curves is the whole point of the page.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">The springs</headline>
        <nmui-body large>Each scheme has six springs: fast, default and slow, for spatial and for effects changes. Use <strong>spatial</strong> springs for position, size, scale, rotation, corner radius and shape morph; <strong>effects</strong> springs for color, opacity and elevation. Fast suits small components, default most transitions, slow large or full-screen ones.</nmui-body>
        <div class="docs-table-wrap">
          <table class="docs-evtable">
            <thead><tr><th>Spring</th><th>Expressive ζ / k</th><th>Standard ζ / k</th><th>Duration</th></tr></thead>
            <tbody>
              <tr><td><code>fast-spatial</code></td><td>0.6 / 800</td><td>0.9 / 1400</td><td>350ms</td></tr>
              <tr><td><code>default-spatial</code></td><td>0.8 / 380</td><td>0.9 / 700</td><td>500ms</td></tr>
              <tr><td><code>slow-spatial</code></td><td>0.8 / 200</td><td>0.9 / 300</td><td>650ms</td></tr>
              <tr><td><code>fast-effects</code></td><td>1 / 3800</td><td>1 / 3800</td><td>150ms</td></tr>
              <tr><td><code>default-effects</code></td><td>1 / 1600</td><td>1 / 1600</td><td>200ms</td></tr>
              <tr><td><code>slow-effects</code></td><td>1 / 800</td><td>1 / 800</td><td>300ms</td></tr>
            </tbody>
          </table>
        </div>
        <nmui-body large class="docs-note">ζ is the damping ratio (1 never overshoots) and k the stiffness, with a mass of 1 — from Compose's <code>ExpressiveMotionTokens.kt</code> and <code>StandardMotionTokens.kt</code>. Duration is the CSS curve's duration, the duration of the <code>--md-sys-motion-spring-*</code> token. Standard's effects springs are identical to Expressive's; only the spatial ones are stiffer.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Curves</headline>
        <nmui-body large>Progress over each Expressive spring's duration, plotted from the token's own <code>linear()</code> stops; the dashed line is the end value. Spatial springs overshoot and come back; effects springs approach it from below.</nmui-body>
        <svg class="motion-curves-chart" viewBox="0 0 600 220" role="img" aria-label="Progress curves for the six Expressive springs">
          <line x1="34" y1="60" x2="590" y2="60" stroke="var(--md-sys-color-outline, #79747e)" stroke-width="1" stroke-dasharray="4 4" />
          <text x="28" y="64" text-anchor="end" font-size="11" fill="var(--md-sys-color-on-surface-variant, #49454f)">1</text>
          <text x="28" y="204" text-anchor="end" font-size="11" fill="var(--md-sys-color-on-surface-variant, #49454f)">0</text>
          <polyline points="34.0,200.0 53.2,193.8 72.3,187.7 91.5,174.5 110.7,160.8 129.9,145.3 149.0,129.6 168.2,115.0 187.4,100.7 206.6,88.7 225.7,77.6 244.9,69.0 264.1,61.5 283.2,56.1 302.4,52.0 321.6,49.2 340.8,47.8 359.9,47.0 379.1,47.1 398.3,47.7 417.4,48.8 436.6,50.1 455.8,51.6 475.0,53.0 494.1,54.4 513.3,55.8 532.5,56.9 551.7,58.2 570.8,59.0 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" />
          <polyline points="34.0,200.0 53.2,195.4 72.3,186.8 91.5,175.1 110.7,160.8 129.9,146.0 149.0,131.3 168.2,117.1 187.4,104.5 206.6,93.3 225.7,83.7 244.9,75.4 264.1,69.1 283.2,64.1 302.4,60.0 321.6,57.2 340.8,55.5 359.9,54.3 379.1,53.7 398.3,53.7 417.4,53.8 436.6,54.3 455.8,55.0 475.0,55.5 494.1,56.2 513.3,56.9 532.5,57.6 551.7,58.2 570.8,58.9 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="7 3" />
          <polyline points="34.0,200.0 53.2,196.6 72.3,188.2 91.5,176.5 110.7,162.8 129.9,148.3 149.0,133.9 168.2,120.2 187.4,107.6 206.6,96.3 225.7,86.5 244.9,78.2 264.1,71.3 283.2,65.9 302.4,61.7 321.6,58.5 340.8,56.2 359.9,54.8 379.1,54.0 398.3,53.6 417.4,53.7 436.6,54.0 455.8,54.4 475.0,55.1 494.1,55.7 513.3,56.4 532.5,57.1 551.7,57.6 570.8,58.2 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3" />
          <polyline points="34.0,200.0 53.2,190.8 72.3,181.5 91.5,172.1 110.7,162.9 129.9,152.0 149.0,140.6 168.2,129.3 187.4,118.0 206.6,109.8 225.7,103.0 244.9,96.1 264.1,89.1 283.2,84.2 302.4,80.7 321.6,77.2 340.8,73.7 359.9,71.1 379.1,69.4 398.3,67.8 417.4,66.2 436.6,64.9 455.8,64.2 475.0,63.4 494.1,62.7 513.3,62.1 532.5,61.5 551.7,61.0 570.8,60.6 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="11 4" />
          <polyline points="34.0,200.0 53.2,193.0 72.3,186.0 91.5,178.6 110.7,167.0 129.9,155.3 149.0,144.1 168.2,134.1 187.4,123.8 206.6,114.6 225.7,107.3 244.9,100.0 264.1,93.7 283.2,88.8 302.4,84.1 321.6,80.2 340.8,77.1 359.9,74.0 379.1,71.8 398.3,69.8 417.4,68.0 436.6,66.7 455.8,65.6 475.0,64.5 494.1,63.8 513.3,63.1 532.5,62.5 551.7,61.7 570.8,60.8 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="1 2.5" />
          <polyline points="34.0,200.0 53.2,194.1 72.3,187.8 91.5,176.1 110.7,164.3 129.9,152.0 149.0,140.1 168.2,129.2 187.4,118.9 206.6,110.3 225.7,102.3 244.9,95.7 264.1,89.7 283.2,84.8 302.4,80.6 321.6,77.1 340.8,74.0 359.9,71.5 379.1,69.5 398.3,67.7 417.4,66.4 436.6,65.2 455.8,64.2 475.0,63.4 494.1,62.8 513.3,62.2 532.5,61.8 551.7,61.5 570.8,60.7 590.0,60.0" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="15 4 2 4" />
        </svg>
        <ul class="motion-curves-legend">
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" /></svg>fast-spatial</li>
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="7 3" /></svg>default-spatial</li>
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3" /></svg>slow-spatial</li>
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="11 4" /></svg>fast-effects</li>
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="1 2.5" /></svg>default-effects</li>
          <li><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="15 4 2 4" /></svg>slow-effects</li>
        </ul>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Effects — no overshoot</headline>
        <nmui-body large>For fades, color, and size changes — anything that is not moving from one place to another. Effects springs are monotonic: they approach the target and stop, never passing it.</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-fast-effects);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">150ms · <code>--md-sys-motion-spring-fast-effects</code></nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-default-effects);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">200ms · <code>--md-sys-motion-spring-default-effects</code></nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-medium-effects);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">250ms · <code>--md-sys-motion-spring-medium-effects</code> — not an M3 token. Interpolated stop-by-stop between the default (200ms) and slow (300ms) effects springs, monotonic with no overshoot. It is the spring the library's own slides and variant switches run on.</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-slow-effects);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">300ms · <code>--md-sys-motion-spring-slow-effects</code></nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Spatial — overshoots by design</headline>
        <nmui-body large>For movement between places — a sheet sliding in, a page turning, a panel docking. Spatial springs overshoot their target (default-spatial peaks around 4–5% past it) and settle back: that overshoot is what makes the movement feel physical. Never use a spatial spring for geometry that has to land exactly — widths, docks, slides, indicators, notches. Use a monotonic effects spring for those.</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-fast-spatial);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">350ms · <code>--md-sys-motion-spring-fast-spatial</code></nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-default-spatial);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">500ms · <code>--md-sys-motion-spring-default-spatial</code></nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-slow-spatial);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">650ms · <code>--md-sys-motion-spring-slow-spatial</code></nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Standard — the plain scheme</headline>
        <nmui-body large>The standard scheme (<code>--md-sys-motion-spring-*-standard</code>) is the functional one: stiffer spatial springs, minimal bounce, for utilitarian products. Expressive is the default; use standard when a product genuinely wants to feel plain.</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-fast-spatial-standard);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">350ms · <code>--md-sys-motion-spring-fast-spatial-standard</code> — ζ 0.9 / k 1400</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-default-spatial-standard);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">500ms · <code>--md-sys-motion-spring-default-spatial-standard</code> — ζ 0.9 / k 700</nmui-body>
        ${demo(`<div class="motion-demo"><div class="motion-track"><span class="motion-dot" style="transition: transform var(--md-sys-motion-spring-slow-spatial-standard);"></span></div><nmui-button outlined class="motion-run">Run</nmui-button></div>`)}
        <nmui-body large class="docs-note">750ms · <code>--md-sys-motion-spring-slow-spatial-standard</code> — ζ 0.9 / k 300. Standard's effects springs are identical to Expressive's, so they aren't repeated here.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">In CSS</headline>
        <nmui-body large>Each token is a duration plus its <code>linear()</code> easing, so it drops straight into a transition — spatial for the moving property, effects for the fading one:</nmui-body>
        <pre><code>.panel {
  transition:
    translate var(--md-sys-motion-spring-default-spatial),
    opacity var(--md-sys-motion-spring-default-effects);
}</code></pre>
        <nmui-body large>A CSS curve can't carry velocity into an interruption: it restarts from where the element is. And the tokens don't change under <code>prefers-reduced-motion</code> — components that animate continuously handle that themselves (the loading indicator slows its morph and stops rotating; menu, sheet and snackbar snap instead of sliding).</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/styles/motion">m3.material.io/styles/motion</a> · spring parameters: Compose <code>ExpressiveMotionTokens.kt</code> / <code>StandardMotionTokens.kt</code></nmui-body>
    </footer>
  </article>`;

  // The dot travels the track's inner width minus its own
  // width, so it always ends 12px inside the right edge no
  // matter how wide the track is — a fixed distance (the old
  // 240px) overshoots a narrow track and undershoots a wide
  // one. Re-measure on resize so a moved dot stays inside.
  const measureTravel = () => {
    mount.querySelectorAll(".motion-demo").forEach((demo) => {
      const track = demo.querySelector(".motion-track");
      if (track) demo.style.setProperty("--_travel", `${track.clientWidth - 48}px`);
    });
  };
  measureTravel();
  if (travelResize) window.removeEventListener("resize", travelResize);
  travelResize = measureTravel;
  window.addEventListener("resize", travelResize);

  mount.querySelectorAll(".motion-run").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn
        .closest(".motion-demo")
        ?.querySelector(".motion-dot")
        ?.classList.toggle("moved");
    });
  });
}
