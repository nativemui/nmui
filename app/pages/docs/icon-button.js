import docsStyles from "../docs.css" with { type: "css" };
import { demo, btn, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Icon button — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Icon button</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-button icon&gt;</code> — the content becomes the icon. Four color styles: filled (the default), tonal, outlined, standard. Icons are filled by default; author <code>&lt;icon outline&gt;</code> for the outlined glyph. Xsmall and small keep a 48dp target under the smaller visual.</nmui-title>


      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Styles</headline>
        ${demo(
          [
            btn("icon", "favorite"),
            btn("icon tonal", "favorite"),
            btn("icon outlined", "favorite"),
            btn("icon standard", "favorite"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Sizes</headline>
        ${demo(
          [
            btn("icon tonal xsmall", "favorite"),
            btn("icon tonal small", "favorite"),
            btn("icon tonal medium", "favorite"),
            btn("icon tonal large", "favorite"),
            btn("icon tonal xlarge", "favorite"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Widths — [narrow] and [wide]</headline>
        <nmui-body large>Expressive-only: an icon button can be narrower or wider than square. Widths per size (narrow / wide): XS 28 / 40 · S 32 / 52 · M 48 / 72 · L 64 / 128 · XL 104 / 184. The default is square — the size's height on both sides.</nmui-body>
        ${demo(
          [
            btn("icon tonal narrow", "favorite"),
            btn("icon tonal", "favorite"),
            btn("icon tonal wide", "favorite"),
            btn("icon tonal medium narrow", "favorite"),
            btn("icon tonal medium wide", "favorite"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Shapes</headline>
        ${demo(
          [
            btn("icon filled", "settings"),
            btn("icon filled square", "settings"),
            btn("icon filled medium", "settings"),
            btn("icon filled medium square", "settings"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Glyph — filled by default, [outline] on the icon for outlined</headline>
        ${demo(
          [
            btn("icon", "favorite"),
            btn("icon", "<icon outline>favorite</icon>"),
            btn("icon standard", "settings"),
            btn("icon standard", "<icon outline>settings</icon>"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Disabled — every style</headline>
        ${demo(
          [
            btn("icon disabled", "favorite"),
            btn("icon tonal disabled", "favorite"),
            btn("icon outlined disabled", "favorite"),
            btn("icon standard disabled", "favorite"),
          ].join("\n")
        )}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${demo(`<nmui-button icon filled id="demo-icon-ev" value="fav"><icon>favorite</icon></nmui-button>`)}
        <output id="demo-icon-ev-out" class="docs-output">press it…</output>
        ${evTable([
          ["click", "the host", "—", "every press — pointer, Enter, or Space"],
          ["change (custom)", "the host", "detail: {value, button, event}", "every press, right after click"],
        ])}
        <nmui-body large>An icon button is a button with only a glyph — the event contract is the standard button's. In code, <code>btn.click()</code> presses it for real; <code>btn.value</code> / <code>btn.disabled</code> properties reflect their attributes and fire nothing when set, the native pattern.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/icon-buttons/specs">m3.material.io/components/icon-buttons</a></nmui-body>
    </footer>
  </article>`;

  const iconOut = mount.querySelector("#demo-icon-ev-out");
  mount.querySelector("#demo-icon-ev")?.addEventListener("change", (e) => {
    iconOut.textContent = `change → value: ${e.detail.value}`;
  });
}
