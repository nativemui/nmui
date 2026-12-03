import navDrawerStyles from "./nav-drawer.css" with { type: "css" };

if (!document.adoptedStyleSheets.includes(navDrawerStyles)) {
  document.adoptedStyleSheets.push(navDrawerStyles);
}

/**
 * <nmui-nav-drawer> — M3 navigation drawer. Decorates <a> / <button>
 * children as destinations with an active pill.
 *
 *   <nmui-nav-drawer>
 *     <nmui-title small>Mail</nmui-title>
 *     <a data-link href="/" selected><icon>inbox</icon>Inbox<nmui-badge>3</nmui-badge></a>
 *     <a data-link href="/sent"><icon>send</icon>Sent</a>
 *   </nmui-nav-drawer>
 *
 * The headline is title-small (an <nmui-title small> or a
 * <headline> — the component only styles it). A badge rides at
 * the trailing end of its destination: an <nmui-badge> as the
 * destination's last child (text = the large pill, empty = the
 * small dot). An <nmui-divider> between groups renders as a
 * full-width rule. [modal] slides over content with a scrim —
 * toggle with [open] (or show()/close()). Without [modal] it's
 * the standard in-flow drawer. Emits "change" with
 * { value, destination } — value is the destination's value
 * attribute, else its label text (never the icon ligature or
 * the badge count).
 *
 * Note: M3 Expressive no longer recommends the drawer — for new
 * work, prefer an expanded navigation rail, which carries mostly
 * the same functionality and adapts better across breakpoints.
 */
class NMUINavDrawer extends HTMLElement {
  #ready = false;

  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;

    // Modal drawers need a panel wrapper (the host is the scrim).
    if (this.hasAttribute("modal") && !this.querySelector(":scope > drawer")) {
      const drawer = document.createElement("drawer");
      while (this.firstChild) drawer.appendChild(this.firstChild);
      this.appendChild(drawer);
    }

    const scope = () => this.querySelector(":scope > drawer") || this;
    const dests = () => [...scope().querySelectorAll(":scope > a, :scope > button")];

    // The label's own text — not the destination's whole
    // textContent, which concatenates the icon ligature
    // ("inbox") and, on a badged destination, the badge count
    // ("3inboxInbox"). The tabs component and the navigation
    // component read their labels the same way.
    const labelText = (d) => {
      let t = "";
      d.childNodes.forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) t += n.textContent;
        else if (
          n.nodeType === Node.ELEMENT_NODE &&
          n.tagName !== "ICON" &&
          n.tagName !== "NMUI-BADGE"
        ) {
          t += n.textContent;
        }
      });
      return t.trim();
    };

    const select = (d, emit) => {
      dests().forEach((x) => x.removeAttribute("selected"));
      if (d) {
        d.setAttribute("selected", "");
        if (emit) {
          this.dispatchEvent(
            new CustomEvent("change", {
              detail: {
                value:
                  d.getAttribute("value") ||
                  labelText(d) ||
                  d.textContent.trim(),
                destination: d,
              },
              bubbles: true,
              composed: true,
            })
          );
        }
      }
    };

    dests().forEach((d) => d.addEventListener("click", () => {
      select(d, true);
      if (this.hasAttribute("modal")) this.close();
    }));

    if (this.hasAttribute("modal")) {
      this.addEventListener("click", (e) => {
        if (e.target === this) this.close();
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape") this.close();
      });
      new MutationObserver(() => {
        document.body.style.overflow = this.hasAttribute("open") ? "hidden" : "";
      }).observe(this, { attributes: true, attributeFilter: ["open"] });
    }

    if (!this.querySelector(":scope > [selected]")) select(dests()[0], false);
  }

  show() {
    this.setAttribute("open", "");
  }

  close() {
    this.removeAttribute("open");
  }
}

if (!customElements.get("nmui-nav-drawer")) {
  customElements.define("nmui-nav-drawer", NMUINavDrawer);
}

export { NMUINavDrawer };
