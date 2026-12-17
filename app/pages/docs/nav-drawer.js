import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Navigation drawer — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Navigation drawer</display>
      <nmui-title large class="page-lede">In-flow by default; <code>modal</code> slides over content with a scrim.</nmui-title>
      <nmui-body large class="docs-note">The specs page carries a warning worth hearing: the drawer is <strong>no longer recommended in the Material 3 Expressive update</strong> — for new work, use an expanded navigation rail, which carries mostly the same functionality and adapts better across breakpoints. The drawer stays in the library for existing layouts.</nmui-body>
      <nmui-body large class="docs-note">Spec geometry: 360dp wide, 100% tall, corners 0,16,16,0 (rounded on the trailing side only). Destinations are 56dp rows, start-aligned, with a 336dp active pill in secondary-container; the label starts 28dp from the container edge (12dp container padding + 16dp row padding), icons are 24dp, and destinations sit directly adjacent — 0dp between them. The headline is title-small.</nmui-body>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Standard</headline>
        ${demo(`<nmui-nav-drawer>
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox</a>
  <a><icon>send</icon>Sent</a>
  <a><icon>draft</icon>Drafts</a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Badge</headline>
        <nmui-body large>A badge rides at the <strong>trailing</strong> end of its destination — the drawer is wide and the icon already sits inside the active pill, so the count lives on the right. Put an <code>&lt;nmui-badge&gt;</code> last in the destination: text is the large pill, empty is the small dot.</nmui-body>
        ${demo(`<nmui-nav-drawer>
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox<nmui-badge>3</nmui-badge></a>
  <a><icon>send</icon>Sent</a>
  <a><icon>draft</icon>Drafts<nmui-badge></nmui-badge></a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Dividers</headline>
        <nmui-body large>An authored <code>&lt;nmui-divider&gt;</code> between groups renders as a full-width rule — destinations sit directly adjacent, so the divider is what separates sections.</nmui-body>
        ${demo(`<nmui-nav-drawer>
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox</a>
  <a><icon>send</icon>Sent</a>
  <nmui-divider></nmui-divider>
  <nmui-title small>Labels</nmui-title>
  <a><icon>label</icon>Work</a>
  <a><icon>label</icon>Personal</a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Modal</headline>
        ${demo(`<nmui-button tonal id="demo-drawer-open">Open drawer</nmui-button>
<nmui-nav-drawer modal id="demo-drawer">
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox</a>
  <a><icon>send</icon>Sent</a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${evTable([
          ["change (custom)", "the drawer host", "detail: {value, destination}", "a destination is clicked; value is its value attribute, else its label text (never the icon ligature or the badge count); destination is the element"],
        ])}
        <nmui-body large>Live log — every drawer on this page reports here:</nmui-body>
        <pre><code id="demo-drawer-log">(pick a destination…)</code></pre>
        <nmui-title medium role="heading" aria-level="3">The native way works too</nmui-title>
        <nmui-body large><code>drawer.show()</code> and <code>drawer.close()</code> drive a modal drawer from code (they just set and remove <code>[open]</code>, silently — the drawer fires no open/close events). Clicking a destination in a modal drawer selects it and closes the drawer; in a standard drawer it just selects.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/">m3.material.io</a></nmui-body>
    </footer>
  </article>`;

  const drawer = mount.querySelector("#demo-drawer");
  mount.querySelector("#demo-drawer-open")?.addEventListener("click", () => drawer.show());

  const log = mount.querySelector("#demo-drawer-log");
  let logEmpty = true;
  mount.querySelectorAll("nmui-nav-drawer").forEach((d) => {
    d.addEventListener("change", (e) => {
      if (logEmpty) {
        log.textContent = "";
        logEmpty = false;
      }
      log.textContent += (log.textContent ? "\n" : "") + `change → ${e.detail.value}`;
    });
  });
}
