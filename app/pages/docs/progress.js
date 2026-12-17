import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Progress indicators — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Progress indicators</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-progress&gt;</code> — the status of a process in real time, for waits over ~5s or progress you can measure (short indeterminate waits belong to the loading indicator). Two variants — linear (default) and <code>[circular]</code> — in two generations: the M3 baseline (flat, fixed 4dp) and M3 Expressive (configurable thickness, and the <code>[wavy]</code> shape). <code>[value]</code> is 0–1; omit it for indeterminate.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Linear — determinate & indeterminate</headline>
        <nmui-body large>Note the anatomy from the specs: primary active indicator, secondary-container track, a 4dp gap, and the 4dp <strong>stop indicator</strong> dot at the end of the track — required when the track's contrast is under 3:1, so it always ships on determinate linear indicators. At very low values the active indicator starts as a dot.</nmui-body>
        ${demo(`<nmui-progress value="0.25" aria-label="Uploading file, 25 percent"></nmui-progress>
<nmui-progress value="0.6" aria-label="Uploading file, 60 percent"></nmui-progress>
<nmui-progress value="0.95" aria-label="Uploading file, 95 percent"></nmui-progress>
<nmui-progress aria-label="Loading article"></nmui-progress>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Wavy — the Expressive shape</headline>
        <nmui-body large><code>[wavy]</code> puts the sine wave on the <strong>active indicator only</strong> — the track underneath stays a straight line, with the usual 4dp gap before the track remainder and the stop dot. Wavelength 40dp, amplitude 1.5dp at the default thickness (scaling with thicker tracks), drawn at the element's real pixel width so the wave keeps its size at any container width; the container grows to fit it. The wave <strong>travels</strong> one wavelength per second in the direction of progress, and its amplitude is full except near the ends — flat at 10% and below, flat again at 95% and above — easing in and out as the value crosses those points.</nmui-body>
        ${demo(`<nmui-progress wavy value="0.6" aria-label="Uploading file, wavy"></nmui-progress>
<nmui-progress wavy aria-label="Loading article, wavy"></nmui-progress>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Motion</headline>
        <nmui-body large>A determinate value change runs on the spec's progress spring — damping ratio 1 (no bounce), stiffness 50 — so a value that changes mid-flight keeps its velocity instead of restarting a tween. Indeterminate linear runs the spec's 1750ms two-line cycle; indeterminate circular runs the 6000ms cycle (the arc grows from 10% to 87% of the ring and back, while the drawing turns three times plus one extra turn). A flat indeterminate circular indicator draws <strong>no track</strong>. Under <code>prefers-reduced-motion</code> the wave holds still and value changes jump; the indeterminate animations keep moving — the motion is the only cue that work goes on.</nmui-body>
        ${demo(`<nmui-progress value="0.2" aria-label="Slow progress"></nmui-progress>
<nmui-progress value="0.85" aria-label="Nearly done"></nmui-progress>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Thickness — Expressive configuration</headline>
        <nmui-body large>Baseline is fixed at 4dp; Expressive makes the track thickness configurable. Set it with the <code>--nmui-progress-thickness</code> property (a plain number of dp). The same configuration should be used for every instance of a process.</nmui-body>
        ${demo(`<nmui-progress value="0.6" style="--nmui-progress-thickness:10" aria-label="Thick progress"></nmui-progress>
<nmui-progress wavy value="0.6" style="--nmui-progress-thickness:8" aria-label="Thick wavy progress"></nmui-progress>
<nmui-progress circular value="0.6" style="--nmui-progress-thickness:8" aria-label="Thick circular progress"></nmui-progress>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Circular</headline>
        <nmui-body large>Centered in an element — a card, or inside a button for an action in progress (use the flat shape in very small buttons; the wave isn't visible at that size). Size with CSS <code>width</code>/<code>height</code> (specs: 24–240dp). Circular indicators never carry a stop dot.</nmui-body>
        ${demo(`<nmui-progress circular value="0.6" aria-label="Uploading file, circular"></nmui-progress>
<nmui-progress circular aria-label="Loading article, circular"></nmui-progress>
<nmui-progress circular wavy value="0.6" aria-label="Wavy circular progress"></nmui-progress>
<nmui-progress circular wavy aria-label="Wavy circular progress, indeterminate"></nmui-progress>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${evTable([
          ["(none)", "—", "—", "a progress indicator dispatches no events — it only reflects a process"],
        ])}
        <nmui-body large>The native way works: <code>progress.value</code> reads the progress as a number (or <code>null</code> when indeterminate); setting it — <code>progress.value = 0.75</code>, or removing it with <code>progress.value = null</code> — redraws and keeps <code>aria-valuenow</code> in sync. Semantics: <code>role="progressbar"</code>; give it an <code>aria-label</code> that says what is progressing ("Uploading file"), as every demo here does. Reduced motion: the wave holds still and value changes jump, but the indeterminate animations keep reporting that work is ongoing.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/progress-indicators/specs">m3.material.io/components/progress-indicators</a></nmui-body>
    </footer>
  </article>`;
}
