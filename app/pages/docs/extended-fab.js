import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Extended FAB — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Extended FAB</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-button fab extended&gt;</code> — a FAB with a label. Icon is optional; the label is the point.</nmui-title>


      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Sizes — small/default 56 · medium 80 · large 96</headline>
        ${demo(`<nmui-button fab extended><icon>edit</icon>Compose</nmui-button>
<nmui-button fab extended medium><icon>add</icon>Create</nmui-button>
<nmui-button fab extended large><icon>send</icon>Send</nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Colors</headline>
        ${demo(`<nmui-button fab extended><icon>edit</icon>Compose</nmui-button>
<nmui-button fab extended secondary><icon>photo</icon>Upload</nmui-button>
<nmui-button fab extended tertiary><icon>share</icon>Share</nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Label only</headline>
        ${demo(`<nmui-button fab extended>Compose</nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Disabled</headline>
        ${demo(`<nmui-button fab extended disabled><icon>edit</icon>Compose</nmui-button>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${demo(`<nmui-button fab extended id="demo-xfab-ev" value="compose"><icon>edit</icon>Compose</nmui-button>`)}
        <output id="demo-xfab-ev-out" class="docs-output">press it…</output>
        ${evTable([
          ["click", "the host", "—", "every press — pointer, Enter, or Space"],
          ["change (custom)", "the host", "detail: {value, button, event}", "every press, right after click"],
        ])}
        <nmui-body large>Same button contract — the label changes nothing. <code>btn.click()</code> presses it from code; <code>btn.value</code> / <code>btn.disabled</code> reflect their attributes silently, the native pattern.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/extended-fab/specs">m3.material.io/components/extended-fab</a></nmui-body>
    </footer>
  </article>`;

  const xfabOut = mount.querySelector("#demo-xfab-ev-out");
  mount.querySelector("#demo-xfab-ev")?.addEventListener("change", (e) => {
    xfabOut.textContent = `change → value: ${e.detail.value}`;
  });
}
