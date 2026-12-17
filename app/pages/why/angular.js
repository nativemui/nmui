import docsStyles from "../docs.css" with { type: "css" };

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "NMUI vs Angular";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">NMUI vs Angular</display>
      <nmui-title large class="page-lede">Angular is the full platform — TypeScript-first, batteries included, built for enterprise teams. NMUI is the opposite bet: the page, not the platform.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">At a glance</headline>
        <div class="docs-table-wrap">
        <table class="docs-compare">
          <thead>
            <tr><th></th><th>Build step</th><th>Runtime shipped</th><th>M3 Expressive</th></tr>
          </thead>
          <tbody>
            <tr><td>NMUI</td><td>None — import a file</td><td>None (native custom elements)</td><td>Built in</td></tr>
            <tr><td>Angular</td><td>Yes</td><td>Angular</td><td>Bring your own (Angular Material)</td></tr>
          </tbody>
        </table>
        </div>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Where Angular wins</headline>
        <nmui-body large><strong>Everything included.</strong> Router, forms, HTTP, dependency injection, testing — all in the box, all documented together.</nmui-body>
        <nmui-body large><strong>Enterprise scale.</strong> Strong opinions and long-term support for huge teams and codebases that live for a decade.</nmui-body>
        <nmui-body large><strong>TypeScript throughout.</strong> Types are not bolted on; the whole platform is written in them.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Where NMUI wins</headline>
        <nmui-body large><strong>Everything included, answered.</strong> Everything included is everything to learn, configure, and keep updated. NMUI includes the components, the type, the motion, and the theme — and the router, state, and theming tool live as guides, not as a platform you must adopt whole.</nmui-body>
        <nmui-body large><strong>Enterprise scale, answered.</strong> The scale story is real for huge teams — but the scale comes with a cost every engineer pays daily: the toolchain, the concepts, the build. Most of that weight isn't the app, it's the platform.</nmui-body>
        <nmui-body large><strong>TypeScript, answered.</strong> You can write TypeScript with NMUI if you want it. The difference is nothing in the library demands it — types are your choice, not the framework's admission price.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">When to pick which</headline>
        <nmui-body large>Pick Angular when you're building enterprise software with a large team and want the whole platform under one roof. Pick NMUI when the page is small and the platform is overhead.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium><a data-link href="/why-nmui">← Why NMUI</a></nmui-body>
    </footer>
  </article>`;
}
