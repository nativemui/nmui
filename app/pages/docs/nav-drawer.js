import docsStyles from "../docs.css" with { type: "css" };
import { nav } from "../nav.js";
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Navigation drawer — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <div class="docs">
    ${nav("/docs/nav-drawer")}
    <header class="docs-header">
      <h1>Navigation drawer</h1>
      <p>In-flow by default; <code>modal</code> slides over content with a scrim.</p>
      <p class="docs-note">The specs page carries a warning worth hearing: the drawer is <strong>no longer recommended in the Material 3 Expressive update</strong> — for new work, use an expanded navigation rail, which carries mostly the same functionality and adapts better across breakpoints. The drawer stays in the library for existing layouts.</p>
      <p class="docs-note">Spec geometry: 360dp wide, 100% tall, corners 0,16,16,0 (rounded on the trailing side only). Destinations are 56dp rows, start-aligned, with a 336dp active pill in secondary-container; the label starts 28dp from the container edge (12dp container padding + 16dp row padding), icons are 24dp, and destinations sit directly adjacent — 0dp between them. The headline is title-small.</p>
    </header>

    <main>
      <section class="docs-section">
        <h2>Standard</h2>
        ${demo(`<nmui-nav-drawer>
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox</a>
  <a><icon>send</icon>Sent</a>
  <a><icon>draft</icon>Drafts</a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <h2>Badge</h2>
        <p>A badge rides at the <strong>trailing</strong> end of its destination — the drawer is wide and the icon already sits inside the active pill, so the count lives on the right. Put an <code>&lt;nmui-badge&gt;</code> last in the destination: text is the large pill, empty is the small dot.</p>
        ${demo(`<nmui-nav-drawer>
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox<nmui-badge>3</nmui-badge></a>
  <a><icon>send</icon>Sent</a>
  <a><icon>draft</icon>Drafts<nmui-badge></nmui-badge></a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <h2>Dividers</h2>
        <p>An authored <code>&lt;nmui-divider&gt;</code> between groups renders as a full-width rule — destinations sit directly adjacent, so the divider is what separates sections.</p>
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
        <h2>Modal</h2>
        ${demo(`<nmui-button tonal id="demo-drawer-open">Open drawer</nmui-button>
<nmui-nav-drawer modal id="demo-drawer">
  <nmui-title small>Mail</nmui-title>
  <a selected><icon>inbox</icon>Inbox</a>
  <a><icon>send</icon>Sent</a>
</nmui-nav-drawer>`)}
      </section>

      <section class="docs-section">
        <h2>Events</h2>
        ${evTable([
          ["change (custom)", "the drawer host", "detail: {value, destination}", "a destination is clicked; value is its value attribute, else its label text (never the icon ligature or the badge count); destination is the element"],
        ])}
        <p>Live log — every drawer on this page reports here:</p>
        <pre><code id="demo-drawer-log">(pick a destination…)</code></pre>
        <h3>The native way works too</h3>
        <p><code>drawer.show()</code> and <code>drawer.close()</code> drive a modal drawer from code (they just set and remove <code>[open]</code>, silently — the drawer fires no open/close events). Clicking a destination in a modal drawer selects it and closes the drawer; in a standard drawer it just selects.</p>
      </section>
    </main>

    <footer class="docs-footer">
      <p>nmui — spec: <a href="https://m3.material.io/">m3.material.io</a></p>
    </footer>
  </div>`;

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
