import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "FAB — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">FAB</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-button fab&gt;</code> — the floating action button, as a role of the button tag. The content becomes the icon. Colors are the container set: primary container by default, or <code>[secondary]</code> / <code>[tertiary]</code>.</nmui-title>


      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Sizes — small 40 · default 56 · medium 80 · large 96</headline>
        ${demo(`<nmui-button fab small><icon>add</icon></nmui-button>
<nmui-button fab><icon>edit</icon></nmui-button>
<nmui-button fab medium><icon>edit</icon></nmui-button>
<nmui-button fab large><icon>edit</icon></nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Colors</headline>
        ${demo(`<nmui-button fab><icon>edit</icon></nmui-button>
<nmui-button fab secondary><icon>photo</icon></nmui-button>
<nmui-button fab tertiary><icon outline>share</icon></nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Disabled</headline>
        ${demo(`<nmui-button fab disabled><icon>edit</icon></nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${demo(`<nmui-button fab id="demo-fab-ev" value="compose"><icon>edit</icon></nmui-button>`)}
        <output id="demo-fab-ev-out" class="docs-output">press it…</output>
        ${evTable([
          ["click", "the host", "—", "every press — pointer, Enter, or Space"],
          ["change (custom)", "the host", "detail: {value, button, event}", "every press, right after click"],
        ])}
        <nmui-body large>A FAB is a button — same contract as the standard button. <code>btn.click()</code> presses it from code; <code>btn.value</code> / <code>btn.disabled</code> reflect their attributes silently, the native pattern.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/floating-action-button/specs">m3.material.io/components/floating-action-button</a></nmui-body>
    </footer>
  </article>`;

  const fabOut = mount.querySelector("#demo-fab-ev-out");
  mount.querySelector("#demo-fab-ev")?.addEventListener("change", (e) => {
    fabOut.textContent = `change → value: ${e.detail.value}`;
  });
}
