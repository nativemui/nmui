import docsStyles from "../docs.css" with { type: "css" };
import { demo } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Typography — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Typography</display>
      <nmui-title large class="page-lede">The M3 typescale, as type elements. Five roles, three sizes each — use them inside the body of your content wherever a page needs a title, a paragraph, or a label. They are children, not components: no <code>nmui-</code> element, no JS, just the element and a bare size attribute. The face is Roboto, falling back to system-ui where Roboto isn't installed — no webfont fetch, per the house rules.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">How it works</headline>
        <nmui-body large><code>title</code> and <code>body</code> take the <code>nmui-</code> prefix — a bare <code>&lt;title&gt;</code> parses as RCDATA and a second <code>&lt;body&gt;</code> merges into the document body. <code>label</code> stays bare: the selectors require a size (<code>small</code>, <code>medium</code>, <code>large</code>), so native form labels are untouched unless you opt in. <code>display</code> and <code>headline</code> are free. The emphasized weights (medium for display/headline, bold for title/label) exist as tokens for component use; the elements themselves render the regular scale.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Display</headline>
        <nmui-body large>The largest text on the page — hero moments and landing pages, not body copy.</nmui-body>
        ${demo(`<display small>Display small</display>`)}
        <nmui-body large class="docs-note">36px / 44px · Regular 400 · tracking 0 · Brand</nmui-body>
        ${demo(`<display medium>Display medium</display>`)}
        <nmui-body large class="docs-note">45px / 52px · Regular 400 · tracking 0 · Brand</nmui-body>
        ${demo(`<display large>Display large</display>`)}
        <nmui-body large class="docs-note">57px / 64px · Regular 400 · tracking −0.25px · Brand</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Headline</headline>
        <nmui-body large>Page and section titles — the heading a reader scans for first.</nmui-body>
        ${demo(`<headline small>Headline small</headline>`)}
        <nmui-body large class="docs-note">24px / 32px · Regular 400 · tracking 0 · Brand</nmui-body>
        ${demo(`<headline medium>Headline medium</headline>`)}
        <nmui-body large class="docs-note">28px / 36px · Regular 400 · tracking 0 · Brand</nmui-body>
        ${demo(`<headline large>Headline large</headline>`)}
        <nmui-body large class="docs-note">32px / 40px · Regular 400 · tracking 0 · Brand</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Title</headline>
        <nmui-body large>Card and dialog titles, list headers — the title of a thing, not a page.</nmui-body>
        ${demo(`<nmui-title small>Title small</nmui-title>`)}
        <nmui-body large class="docs-note">14px / 20px · Medium 500 · tracking 0.1px · Plain</nmui-body>
        ${demo(`<nmui-title medium>Title medium</nmui-title>`)}
        <nmui-body large class="docs-note">16px / 24px · Medium 500 · tracking 0.15px · Plain</nmui-body>
        ${demo(`<nmui-title large>Title large</nmui-title>`)}
        <nmui-body large class="docs-note">22px / 28px · Regular 400 · tracking 0 · Plain</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Body</headline>
        <nmui-body large>Paragraphs and long text — the workhorse. Medium is the default reading size.</nmui-body>
        ${demo(`<nmui-body small>Body small — captions and fine print live here, not in label.</nmui-body>`)}
        <nmui-body large class="docs-note">12px / 16px · Regular 400 · tracking 0.4px · Plain</nmui-body>
        ${demo(`<nmui-body medium>Body medium — the default reading size. Most of a page's words are this.</nmui-body>`)}
        <nmui-body large class="docs-note">14px / 20px · Regular 400 · tracking 0.25px · Plain</nmui-body>
        ${demo(`<nmui-body large>Body large — long-form reading, where the extra leading earns its keep.</nmui-body>`)}
        <nmui-body large class="docs-note">16px / 24px · Regular 400 · tracking 0.5px · Plain</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Label</headline>
        <nmui-body large>Buttons, tabs, captions, overlines — short text that labels something else.</nmui-body>
        ${demo(`<label small>Label small</label>`)}
        <nmui-body large class="docs-note">11px / 16px · Medium 500 · tracking 0.5px · Plain</nmui-body>
        ${demo(`<label medium>Label medium</label>`)}
        <nmui-body large class="docs-note">12px / 16px · Medium 500 · tracking 0.5px · Plain</nmui-body>
        ${demo(`<label large>Label large</label>`)}
        <nmui-body large class="docs-note">14px / 20px · Medium 500 · tracking 0.1px · Plain</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/styles/typography">m3.material.io/styles/typography</a></nmui-body>
    </footer>
  </article>`;
}
