import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Card — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Card</display>
      <nmui-title large class="page-lede"><code>&lt;nmui-card&gt;</code> — one element, three variants. Elevated (the default) is surface-container-low at level 1, rising to level 2 on hover. Filled is surface-container-highest at level 0, rising to level 1 on hover. Outlined is surface with an outline-variant border at level 0, rising to level 1 on hover. Shape is a 12dp radius, padding 16dp, text start-aligned. The container is the only required element — the anatomy pieces (image, header, headline, subhead, supporting text, actions) style themselves when present. Pressed tints the container 12% toward on-surface; focus shows an outline. Hover, pressed, and ripple belong to directly actionable (<code>[href]</code>) cards only — a non-actionable card has no hover state. Dragging is app behavior; the card only owns the dragged look (<code>[dragging]</code> lifts it to level 3).</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Anatomy — everything at once</headline>
        <nmui-body large>The full M3 anatomy in one card: a full-bleed image, a title-large headline, a subhead, supporting text, and an actions row. Every piece is optional — leave one out and the rest just closes up.</nmui-body>
        ${demo(`<nmui-card outlined>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='360'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236750a4'/%3E%3Cstop offset='1' stop-color='%23d78ede'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23g)'/%3E%3Ccircle cx='490' cy='100' r='55' fill='%23fef7ff' opacity='.9'/%3E%3Cpath d='M0 300 L150 190 L300 280 L450 170 L640 290 L640 360 L0 360 Z' fill='%233c2d5e' opacity='.6'/%3E%3C/svg%3E" alt="">
  <headline>Trailhead Cafe</headline>
  <subhead>Est. 2019 · Portland, OR</subhead>
  <p>Counter coffee and pastries, five minutes off the trail. Beans roasted in-house, oat milk always free.</p>
  <actions>
    <nmui-button text>Directions</nmui-button>
    <nmui-button text>Menu</nmui-button>
  </actions>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Image</headline>
        <nmui-body large>An <code>&lt;img&gt;</code> (or <code>&lt;video&gt;</code>) as the card's first child goes full-bleed across the top — out of the 16dp padding, with the card's 12dp top corners. An image anywhere else in the card is ordinary content and stays inside the padding.</nmui-body>
        ${demo(`<nmui-card filled>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='360'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236750a4'/%3E%3Cstop offset='1' stop-color='%23d78ede'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23g)'/%3E%3Ccircle cx='490' cy='100' r='55' fill='%23fef7ff' opacity='.9'/%3E%3Cpath d='M0 300 L150 190 L300 280 L450 170 L640 290 L640 360 L0 360 Z' fill='%233c2d5e' opacity='.6'/%3E%3C/svg%3E" alt="">
  <headline>Sunset Ridge</headline>
  <p>The evening loop, looking west.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Header — thumbnail, headline, subhead</headline>
        <nmui-body large>A <code>&lt;header&gt;</code> row holds a 40dp thumbnail (initials in a <code>[avatar]</code> span, or an <code>&lt;img avatar&gt;</code>), the headline and subhead stacked, and an optional trailing action like an overflow icon button.</nmui-body>
        ${demo(`<nmui-card outlined>
  <header>
    <span avatar>TC</span>
    <span><headline>Trailhead Cafe</headline><subhead>2 hours ago</subhead></span>
    <nmui-button icon standard aria-label="More options"><icon>more_vert</icon></nmui-button>
  </header>
  <p>New seasonal menu is up — the cardamom bun is back.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Actions</headline>
        <nmui-body large>Buttons go in an <code>&lt;actions&gt;</code> row at the bottom — the same element the dialog uses — 8dp apart, start-aligned. Text buttons are the usual card action; icon buttons and other controls work in the row too.</nmui-body>
        ${demo(`<nmui-card outlined>
  <headline>Trailhead Cafe</headline>
  <p>Counter coffee and pastries, five minutes off the trail.</p>
  <actions>
    <nmui-button text>Directions</nmui-button>
    <nmui-button text>Menu</nmui-button>
    <nmui-button icon standard aria-label="Save"><icon>bookmark</icon></nmui-button>
  </actions>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Elevated</headline>
        ${demo(`<nmui-card elevated>
  <headline>Elevated</headline>
  <p>Rises above the surface.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Filled</headline>
        ${demo(`<nmui-card filled>
  <headline>Filled</headline>
  <p>Flat, tonal fill.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Outlined</headline>
        ${demo(`<nmui-card outlined>
  <headline>Outlined</headline>
  <p>Flat, hairline border.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Clickable</headline>
        ${demo(`<nmui-card outlined href="/docs/card">
  <headline>Clickable</headline>
  <p>The whole card is the link — keyboard-operable with Enter or Space. Clicking this one reloads this page.</p>
</nmui-card>`)}
        <nmui-body large class="docs-note">Hover it and it lifts, press it and it ripples — only directly actionable cards do that. Tab to it and the focus ring shows for keyboard focus, not mouse clicks.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Disabled</headline>
        ${demo(`<nmui-card filled disabled>
  <headline>Disabled</headline>
  <p>Faded, flat, and unwired.</p>
</nmui-card>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Draggable</headline>
        <div id="drag-box" style="position: relative; min-height: 220px; border: 1px dashed var(--md-sys-color-outline-variant, #cac4d0); border-radius: 12px; overflow: hidden;">
          <nmui-card elevated id="drag-card" style="position: absolute; left: 16px; top: 16px; width: 240px; cursor: grab; touch-action: none;">
            <headline>Drag me</headline>
            <p>Pointer-drag this card around the box. While dragging it rises to level 3.</p>
          </nmui-card>
        </div>
        <nmui-body large class="docs-note">Dragging is app behavior — this demo wires pointer events to the card and toggles [dragging] while it moves. The card itself only owns the dragged look.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${evTable([
          ["— no custom events —", "—", "—", "the card never dispatches its own event"],
          ["click", "an [href] card (the host)", "—", "a press anywhere on the card; the card then navigates to its href — your listener still runs"],
          ["keydown → click", "an [href] card", "—", "Enter or Space on a focused card synthesizes a click, so keyboard presses arrive as click too"],
          ["click / pointer events", "interactive children (they bubble through the card)", "the child's own detail", "buttons and links inside any card keep their own contracts — the drag demo above is the app wiring pointer events itself"],
        ])}
        <nmui-body large>The native way works: <code>card.setAttribute("href", "/somewhere")</code> in code makes a plain card clickable — the listeners check <code>[href]</code> when the event happens, not once at setup (and an author-set <code>tabindex</code> no longer unwires the card). <code>card.click()</code> in code is a real press, navigation included — call it only when you mean to go. A plain card with no <code>[href]</code> fires nothing of its own and adds no behavior to clicks beyond letting them bubble.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/cards/specs">m3.material.io/components/cards</a></nmui-body>
    </footer>
  </article>`;

  const box = mount.querySelector("#drag-box");
  const dragCard = mount.querySelector("#drag-card");
  if (box && dragCard) {
    let grabX = 0, grabY = 0, dragging = false;
    dragCard.addEventListener("pointerdown", (e) => {
      dragging = true;
      grabX = e.clientX - dragCard.offsetLeft;
      grabY = e.clientY - dragCard.offsetTop;
      dragCard.setAttribute("dragging", "");
      dragCard.style.cursor = "grabbing";
      dragCard.setPointerCapture(e.pointerId);
    });
    dragCard.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const maxX = box.clientWidth - dragCard.offsetWidth;
      const maxY = box.clientHeight - dragCard.offsetHeight;
      dragCard.style.left = `${Math.max(0, Math.min(maxX, e.clientX - grabX))}px`;
      dragCard.style.top = `${Math.max(0, Math.min(maxY, e.clientY - grabY))}px`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      dragCard.removeAttribute("dragging");
      dragCard.style.cursor = "grab";
    };
    dragCard.addEventListener("pointerup", endDrag);
    dragCard.addEventListener("pointercancel", endDrag);
  }
}
