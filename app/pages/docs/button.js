import docsStyles from "../docs.css" with { type: "css" };
import { demo, btn, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Button — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Button</display>
      <nmui-title large class="page-lede">The common button. <code>&lt;nmui-button&gt;</code> — variant, size, and shape are bare attributes. One page per button type; this page is only the standard button and all of its options.</nmui-title>


      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Variants</headline>
        ${demo(
          [
            btn("elevated", "Elevated"),
            btn("filled", "Filled"),
            btn("tonal", "Tonal"),
            btn("outlined", "Outlined"),
            btn("text", "Text"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Sizes</headline>
        ${demo(
          [
            btn("tonal xsmall", "Xsmall"),
            btn("tonal small", "Small"),
            btn("tonal medium", "Medium"),
            btn("tonal large", "Large"),
            btn("tonal xlarge", "Xlarge"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Shapes — press and hold: round morphs toward square, square toward its pressed shape</headline>
        ${demo([btn("tonal medium", "Round"), btn("tonal medium square", "Square")].join("\n"))}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">With icon</headline>
        ${demo(`<nmui-button filled><icon>send</icon>Send</nmui-button>
<nmui-button tonal medium><icon>download</icon>Download</nmui-button>
<nmui-button outlined>Next<icon>arrow_forward</icon></nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Disabled — every variant</headline>
        ${demo(
          [
            btn("elevated disabled", "Elevated"),
            btn("filled disabled", "Filled"),
            btn("tonal disabled", "Tonal"),
            btn("outlined disabled", "Outlined"),
            btn("text disabled", "Text"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Ripple and focus</headline>
        ${demo(btn("filled", "Press me"))}
        <nmui-body large class="docs-note">Every press ripples from the press point — pointer or keyboard (keyboard activation ripples from the center). Tab to a button and the focus ring appears; it uses the button's own content color, so it stays visible on every variant — a primary ring would vanish into a filled button. Mouse clicks don't show the ring: that's focus-visible doing its job. Disabled buttons leave the tab order entirely.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Density</headline>
        <nmui-body large>Opt-in, per component: <code>[density="1"]</code>, <code>[density="2"]</code>, or <code>[density="3"]</code> — each step takes 4dp off the height (a default button goes 40 → 36 → 32 → 28). Text size never changes, and the round radius follows the height. M3 numbers this scale 0 / -1 / -2 / -3 — nmui's <code>1</code> is M3's -1. Set it on a group or split host and the children inherit it. Icon buttons keep a 48dp target at every density; FABs don't take density, their sizes are fixed.</nmui-body>
        ${demo(`<nmui-button tonal density="1">Density 1</nmui-button>
<nmui-button tonal density="2">Density 2</nmui-button>
<nmui-button tonal density="3">Density 3</nmui-button>`)}
        <nmui-body large class="docs-note">Density is for scan-heavy layouts, not everywhere — M3 says don't densify menus, snackbars, or dialogs, and don't apply it by default. The denser the button, the smaller its target; that's the trade, and the user should be the one choosing it.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${demo(`<nmui-button outlined id="demo-event" value="hello">Click me</nmui-button>`)}
        <output id="demo-event-out" class="docs-output">waiting…</output>
        ${evTable([
          ["click", "the host", "—", "every press — pointer, Enter, or Space"],
          ["change (custom)", "the host", "detail: {value, button, event}", "every press, right after click; value is the host's value attribute"],
        ])}
        <nmui-body large>Pressed in code, the native way also works: <code>btn.click()</code> performs a full press (ripple, <code>click</code>, then <code>change</code>). The properties <code>btn.value</code>, <code>btn.selected</code>, and <code>btn.disabled</code> reflect their attributes — setting them in code updates the button but fires no event, exactly like setting a native button's properties. The component ignores presses on a disabled button — no <code>change</code> fires.</nmui-body>
        <pre><code>const btn = document.querySelector("#save");

btn.addEventListener("change", (e) =&gt; {
  console.log("pressed, value:", e.detail.value);
});

btn.disabled = true;   // attribute + visuals update; no event
btn.click();           // a full press, from code</code></pre>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/buttons/specs">m3.material.io/components/buttons</a></nmui-body>
    </footer>
  </article>`;

  const out = mount.querySelector("#demo-event-out");
  mount.querySelector("#demo-event")?.addEventListener("change", (e) => {
    out.textContent = `change → value: ${e.detail.value}`;
  });
}
