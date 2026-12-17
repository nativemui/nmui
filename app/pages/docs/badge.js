import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Badge — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Badge</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-badge&gt;</code> wraps its anchor; the host's own text becomes the label. No size attribute — size follows content, as in M3. Empty is the small badge, a 6dp dot tucked into the anchor's top-trailing corner. Text is the large badge, 16dp tall with a label-small count, straddling that corner. Cap the label at four characters including "+" (<code>999+</code>). Colors are error / on-error.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Small</headline>
        ${demo(`<nmui-badge><nmui-button icon standard>notifications</nmui-button></nmui-badge>
<nmui-badge><nmui-button icon standard>mail</nmui-button></nmui-badge>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Large</headline>
        ${demo(`<nmui-badge>3<nmui-button icon standard>notifications</nmui-button></nmui-badge>
<nmui-badge>27<nmui-button icon standard>mail</nmui-button></nmui-badge>
<nmui-badge>99+<nmui-button icon standard>chat</nmui-button></nmui-badge>
<nmui-badge>999+<nmui-button icon standard>chat</nmui-button></nmui-badge>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${evTable([
          ["— none —", "the badge itself", "—", "a badge is decoration on its anchor; it fires nothing and takes no input"],
        ])}
        <nmui-body large>Nothing to listen for here — deliberately. Changing the count in code: at authoring time the label is the host's text, but after connection it lives in the badge's dot — so use the <code>label</code> property (<code>badge.label = "5"</code>, or <code>""</code> for the dot) and the size follows the content. (Setting the host's <code>textContent</code> would replace the wrapped anchor along with the label — don't.) Clicks and events belong to the anchor — listen to the button or link inside, whose own contract is unchanged by wearing a badge.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/badges/specs">m3.material.io/components/badges</a></nmui-body>
    </footer>
  </article>`;
}
