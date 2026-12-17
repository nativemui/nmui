import NavigationStyles from "./navigation.css" with { type: "css" };

if (!document.adoptedStyleSheets.includes(NavigationStyles)) {
  document.adoptedStyleSheets.push(NavigationStyles);
}

/**
 * <nmui-navigation> — Material 3 navigation. One element; the role is a
 * bare attribute. This pass builds the rail and the bar:
 *
 *   <nmui-navigation rail collapsed>…</nmui-navigation>
 *   <nmui-navigation rail expanded>…</nmui-navigation>
 *   <nmui-navigation bar>…</nmui-navigation>
 *
 * (The baseline rail is gone in M3 Expressive — collapsed replaces it.
 * With neither attribute, the rail starts collapsed. The bar is the
 * M3E flexible bar only: the live overview says it replaces the
 * baseline bar, which is no longer recommended, so no baseline bar
 * is implemented.)
 *
 * Configurations:
 *   [standard]   in the layout, beside the content (the default)
 *   [modal]      overlays the content on a scrim; hidden until opened
 *                with [open], show(), close(), or toggle()
 *
 * Children:
 *   <a> / <button>     destinations. Content is an <icon> plus a label:
 *                        <a href="/home" selected><icon>home</icon>Home</a>
 *                      The icons are wrapped in an <indicator>, the
 *                      label text in a <label>, so each can animate
 *                      on its own. Clicking selects (moves [selected],
 *                      emits "change" with { value, destination }); in
 *                      a modal rail it also closes. Author two icons
 *                      and mark one [selected] to swap glyphs with the
 *                      state.
 *   <section title="…">  a group of secondary destinations under
 *                      the destination before it. That destination
 *                      becomes the group's toggle: it gains a caret
 *                      (flipped while the group is open) and an
 *                      aria-expanded state, and clicking it opens
 *                      or closes the group inline instead of
 *                      selecting or firing "change". Groups start
 *                      closed; author [open] on the <section> to
 *                      start one open. Once a destination is
 *                      selected, the groups follow it: the chain
 *                      holding the selection stays open and the
 *                      rest roll up, so navigating out of a group
 *                      never leaves it expanded behind you. The
 *                      title renders above the
 *                      group; omit it for an untitled group. The
 *                      collapsed rail hides groups whole — the
 *                      parent destination stands for them.
 *   <nmui-button fab>  the rail's action — moved into the header zone
 *   <header>           optional authored header (menu button, brand…),
 *                      always at the top, above the FAB
 *   <nmui-divider>     a divider between destinations, moved into
 *                      the destinations with them
 *   Destinations take a badge on the icon: wrap the icon in an
 *   <nmui-badge> — <nmui-badge>3<icon>mail</icon></nmui-badge> —
 *   and the badge rides along into the indicator, still anchored
 *   to the icon. Empty is the small dot, text is the large pill.
 *   The same authoring works in the bar.
 *
 *   [center]  destinations align to the center (top is the default)
 *
 * Bar children are the same <a> / <button> destinations (icon +
 * label, 3–5 of them, compact and medium windows). The bar is the
 * flexible bar: 64dp tall, surface-container, no shadow. Labels
 * show for all destinations by default; [labels-selected] shows
 * only the selected destination's label, [labels-none] shows none.
 * At medium window widths (600dp and up) destinations lay out
 * horizontally — icon beside label — centred as a group.
 *
 * Labels: M3 requires one-word destination labels. A longer
 * phrase is never truncated and never shrunk — it breaks into
 * two lines, and the destination (collapsed rail or bar) grows
 * to fit. A single long word hyphenates; the component places
 * the break itself, so it works without a browser hyphenation
 * dictionary. Keep labels to one word where you can; the
 * wrapping is the sanctioned fallback, not the goal.
 */
class NMUINavigation extends HTMLElement {
  #ready = false;
  #inited = false;
  #groupsRolled = false;
  #switchTimer = null;
  #labelTimer = null;
  #measureCtx = null;
  #scrim = null;

  static observedAttributes = ["expanded", "collapsed"];

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.#inited) return;
    if (!this.hasAttribute("rail")) return;
    // The variant flipped at runtime. [switching] clips the header
    // for the whole width transition; [labels-out] hides the labels
    // only until the rail is wide enough for the text again, then
    // drops so they flash back mid-flight instead of after.
    this.setAttribute("switching", "");
    this.setAttribute("labels-out", "");
    // Collapsing: measure label wrapping now, while the labels
    // are faded out, so destination heights animate to their
    // final values with the rest of the switch.
    this.#measureLabels(true);
    clearTimeout(this.#switchTimer);
    clearTimeout(this.#labelTimer);
    this.#labelTimer = setTimeout(() => this.removeAttribute("labels-out"), 130);
    this.#switchTimer = setTimeout(() => {
      this.removeAttribute("switching");
      // Settled: re-measure at the rendered width as a
      // self-correction (a no-op when the switch-start
      // measurement was already right).
      this.#measureLabels();
    }, 270);
  }

  // M3's label rule: one word; a longer phrase breaks into two
  // lines rather than truncating. The collapsed label wraps in
  // CSS; here we count its lines and hand the count to CSS,
  // which grows the destination 16px per extra line. At switch
  // start the destinations' padding is mid-transition, so
  // measure at the collapsed content width the CSS geometry
  // is built on (96px rail, 12px side padding → 72px); the
  // label is absolutely positioned, so the temporary width
  // touches nothing else. At rest, measure as rendered.
  #measureLabels(atFinalWidth = false) {
    if (!this.hasAttribute("collapsed")) return;
    const destinations = this.querySelector(":scope > destinations");
    if (!destinations) return;
    destinations
      .querySelectorAll(":scope :is(a, button) > label")
      .forEach((label) => {
        let lines;
        if (atFinalWidth) {
          const prev = label.style.width;
          label.style.width = "72px";
          this.#fitLabelWords(label, 72);
          lines = Math.max(1, Math.round(label.scrollHeight / 16));
          label.style.width = prev;
        } else {
          this.#fitLabelWords(label, label.clientWidth);
          lines = Math.max(1, Math.round(label.scrollHeight / 16));
        }
        label.parentElement.style.setProperty("--nmui-label-lines", lines);
      });
  }

  // A single word wider than the label box gets soft hyphens
  // (U+00AD) at balanced break points, so it hyphenates —
  // M3's answer for long words — whether or not the browser
  // has a hyphenation dictionary for the page's language.
  // (Dictionary hyphenation alone left "Components" breaking
  // as "Component/s" in browsers without one.) Soft hyphens
  // render only at a break, so the expanded label is
  // untouched visually; the change event strips them from
  // its value. Re-fitting strips first, so it is idempotent.
  #fitLabelWords(label, width) {
    if (!width) return;
    const text = label.textContent.replace(/\u00AD/g, "");
    const words = text.split(" ");
    if (!words.some((w) => this.#wordWidth(label, w) > width)) {
      if (label.textContent !== text) label.textContent = text;
      return;
    }
    label.textContent = words
      .map((w) => this.#hyphenateWord(label, w, width))
      .join(" ");
  }

  #hyphenateWord(label, word, width) {
    if (this.#wordWidth(label, word) <= width || word.length < 4) return word;
    // Candidate splits have a head (carrying the hyphen) that
    // fits the box. Prefer a fuller first line — head at least
    // as wide as the tail, as in typeset hyphenation — and
    // among those, the closest balance. A word too long for
    // two lines splits again on its remainder.
    let best = -1;
    let bestScore = Infinity;
    for (const fullerFirst of [true, false]) {
      for (let i = 2; i <= word.length - 2; i++) {
        const head = this.#wordWidth(label, word.slice(0, i) + "-");
        const tail = this.#wordWidth(label, word.slice(i));
        if (head > width) continue;
        if (fullerFirst && head < tail) continue;
        const score = Math.abs(head - tail) + (tail > width ? width : 0);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      if (best >= 0) break;
    }
    if (best < 0) return word;
    return (
      word.slice(0, best) +
      "\u00AD" +
      this.#hyphenateWord(label, word.slice(best), width)
    );
  }

  #wordWidth(label, word) {
    this.#measureCtx ??= document.createElement("canvas").getContext("2d");
    const cs = getComputedStyle(label);
    this.#measureCtx.font = cs.font;
    this.#measureCtx.letterSpacing =
      cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    return this.#measureCtx.measureText(word).width;
  }

  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
    if (this.hasAttribute("rail")) this.#initRail();
    if (this.hasAttribute("bar")) this.#initBar();
    // [drawer] is deprecated in M3 Expressive in favour of the
    // expanded rail showing secondary destinations, so no drawer
    // pass is built; the rail already covers it.
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.#onKey);
    this._selObserver?.disconnect();
  }

  // -- rail -------------------------------------------------------------------

  #initRail() {
    if (!this.hasAttribute("expanded")) this.setAttribute("collapsed", "");
    if (this.hasAttribute("expanded")) this.removeAttribute("collapsed");

    // Header zone: an authored <header> wins; a FAB child moves into it.
    let header = this.querySelector(":scope > header");
    const fab = [...this.children].find(
      (el) => el.tagName === "NMUI-BUTTON" && el.hasAttribute("fab")
    );
    if (fab) {
      if (!header) {
        header = document.createElement("header");
        this.prepend(header);
      }
      header.appendChild(fab);
    }

    // Everything else that navigates becomes a destination. A
    // <section> moves as a whole — its destinations are secondaries.
    // A divider moves with them, between the destinations it
    // separates.
    const destinations = document.createElement("destinations");
    [...this.children].forEach((el) => {
      if (
        el !== header &&
        (el.tagName === "A" ||
          el.tagName === "BUTTON" ||
          el.tagName === "SECTION" ||
          el.tagName === "NMUI-DIVIDER")
      ) {
        destinations.appendChild(el);
      }
    });
    this.appendChild(destinations);

    // A <footer> child is the rail's bottom row (social links,
    // status): it is not a destination, so it stays out of
    // <destinations> — but <destinations> is appended last, so
    // re-append the footer after it to keep it at the bottom of
    // the rail instead of above the destinations.
    const footer = this.querySelector(":scope > footer");
    if (footer) this.appendChild(footer);

    // The active indicator hugs the icon: wrap each destination's icons.
    // The label text gets its own element too, so it can fade on its
    // own when the variant switches. Section destinations included.
    // A badge wrapping the icon moves as a unit — the badge stays
    // the icon's anchor, so the dot lands on the icon's corner.
    [...destinations.querySelectorAll("a, button")].forEach((dest) => {
      const icons = [...dest.childNodes].filter(
        (n) =>
          n instanceof Element &&
          (n.tagName === "ICON" ||
            (n.tagName === "NMUI-BADGE" && n.querySelector(":scope > icon")))
      );
      if (icons.length) {
        const indicator = document.createElement("indicator");
        dest.insertBefore(indicator, icons[0]);
        icons.forEach((icon) => indicator.appendChild(icon));
      }
      [...dest.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
          const label = document.createElement("label");
          label.textContent = node.textContent.trim();
          node.replaceWith(label);
        }
      });
    });

    // A destination directly before a <section> is that group's
    // parent: it stops being a plain destination and becomes the
    // group's toggle — a caret at its trailing edge, aria-expanded
    // tracking the section's [open].
    destinations.querySelectorAll("section").forEach((group) => {
      const parent = group.previousElementSibling;
      if (!parent?.matches("a, button")) return;
      const caret = document.createElement("icon");
      caret.setAttribute("caret", "");
      caret.textContent = "arrow_drop_down";
      parent.appendChild(caret);
      parent.setAttribute(
        "aria-expanded",
        group.hasAttribute("open") ? "true" : "false"
      );
    });

    // Clicking a destination selects it. (Anchors still navigate —
    // selection is the component's feedback, the app owns the route.)
    // Selection clears within the destination's own group: a section
    // keeps its siblings, and the primaries keep theirs. A group
    // parent is the exception: clicking it toggles its section
    // instead — no selection, no "change", and a modal rail stays
    // open.
    this.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const dest = t?.closest("a, button");
      if (!dest || dest.closest("destinations") !== destinations) return;
      const group = dest.nextElementSibling;
      if (group?.tagName === "SECTION") {
        this.#toggleGroup(group, dest);
        return;
      }
      this.#select(dest);
      if (this.hasAttribute("modal")) this.close();
    });

    // Modal rails live on a scrim, dismissed by it or by Escape.
    if (this.hasAttribute("modal")) {
      this.#ensureScrim();
      if (this.hasAttribute("open")) {
        document.addEventListener("keydown", this.#onKey);
      }
    }

    // Group parents carry [data-group-active] while one of
    // their children is selected, so the rail shows which
    // section the current page belongs to — and the groups
    // roll to match: the selected chain stays open, the rest
    // close. Selection can arrive from a click (#select) or
    // from the app syncing [selected] directly, so watch the
    // attribute too.
    this.#syncGroupActive();
    this._selObserver = new MutationObserver(() => this.#syncGroupActive());
    this._selObserver.observe(destinations, {
      attributes: true,
      attributeFilter: ["selected"],
      subtree: true,
    });

    // A rail that starts collapsed needs its label line counts
    // measured before first paint settles; a font swap can
    // change wrapping, so measure again when fonts land.
    this.#measureLabels();
    document.fonts?.ready.then(() => this.#measureLabels());

    this.#inited = true;
  }

  // -- bar --------------------------------------------------------------------

  #initBar() {
    // Destinations move into a <destinations> wrapper, like the rail's,
    // so selection clears within the bar's own group.
    const destinations = document.createElement("destinations");
    [...this.children].forEach((el) => {
      if (el.tagName === "A" || el.tagName === "BUTTON") {
        destinations.appendChild(el);
      }
    });
    this.appendChild(destinations);

    // Same wrapping as the rail: icons into an <indicator> pill,
    // label text into a <label>, so each animates on its own.
    // A badge wrapping the icon moves as a unit, like the rail's.
    [...destinations.querySelectorAll("a, button")].forEach((dest) => {
      const icons = [...dest.childNodes].filter(
        (n) =>
          n instanceof Element &&
          (n.tagName === "ICON" ||
            (n.tagName === "NMUI-BADGE" && n.querySelector(":scope > icon")))
      );
      if (icons.length) {
        const indicator = document.createElement("indicator");
        dest.insertBefore(indicator, icons[0]);
        icons.forEach((icon) => indicator.appendChild(icon));
      }
      [...dest.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
          const label = document.createElement("label");
          label.textContent = node.textContent.trim();
          node.replaceWith(label);
        }
      });
    });

    // Clicking a destination selects it. Anchors still navigate —
    // selection is the component's feedback, the app owns the route.
    this.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const dest = t?.closest("a, button");
      if (!dest || dest.closest("destinations") !== destinations) return;
      this.#select(dest);
    });

    // Bar labels wrap like the rail's; a word wider than its
    // destination gets soft hyphens. Destination widths move
    // with the bar, so re-fit on width changes.
    const fitBarLabels = () => {
      destinations.querySelectorAll(":scope :is(a, button)").forEach((dest) => {
        const label = dest.querySelector(":scope > label");
        if (!label) return;
        const cs = getComputedStyle(dest);
        const width =
          dest.clientWidth -
          parseFloat(cs.paddingInlineStart) -
          parseFloat(cs.paddingInlineEnd);
        this.#fitLabelWords(label, width);
      });
    };
    fitBarLabels();
    document.fonts?.ready.then(fitBarLabels);
    let lastBarWidth = this.clientWidth;
    new ResizeObserver(() => {
      if (this.clientWidth === lastBarWidth) return;
      lastBarWidth = this.clientWidth;
      fitBarLabels();
    }).observe(this);

    this.#inited = true;
  }

  // Group sections SLIDE open and closed: the section's height
  // animates between 0 and its natural height (clipped while it
  // moves) on the caret flip's spring, over a duration that
  // grows with the slide's distance, instead of the display
  // flip's instant pop. A re-click mid-slide reverses from the
  // current height. Reduced-motion (and the collapsed rail,
  // where sections never show) toggles at once.
  #toggleGroup(group, parent) {
    // The target state, not the [open] attribute: [open] stays
    // on for the whole closing slide, so deriving direction
    // from it would make a mid-slide click "close" again
    // instead of reversing.
    const opening = !(group._openTarget ?? group.hasAttribute("open"));
    group._openTarget = opening;
    parent.setAttribute("aria-expanded", opening ? "true" : "false");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (
      reduced ||
      !this.hasAttribute("expanded") ||
      typeof group.animate !== "function"
    ) {
      group._openTarget = undefined;
      group.toggleAttribute("open", opening);
      return;
    }
    // Capture the on-screen height BEFORE cancelling any
    // in-flight slide, so a reversal starts from where the
    // group actually is. (A closed group measures 0, a settled
    // open one its natural height.)
    const from = group.getBoundingClientRect().height;
    // The padding the slide starts from: the current (possibly
    // mid-flight) padding, except a closed group starts from
    // none — its computed padding is the natural value even
    // while display: none, and starting from that would pop
    // the section straight to the 28dp padding floor.
    const csNow = getComputedStyle(group);
    const padFrom =
      from === 0
        ? "0px 0px"
        : `${csNow.paddingTop} ${csNow.paddingBottom}`;
    // Invalidate the previous slide's callbacks BEFORE
    // cancelling it: a cancelled animation's handlers can fire
    // late, and the old code let a stale finish clear the clip
    // mid-close — the closing text then painted unclipped over
    // the items sliding up beneath it.
    const token = (group._animToken = (group._animToken ?? 0) + 1);
    if (group._anim?.playState === "running") group._anim.cancel();
    group._anim = null;
    // The natural padding, read once [open] reflects the
    // target state. While closed the section matches only the
    // base rule (0 block padding), so reading it before
    // setAttribute("open") returns 0 and the padding never
    // animates in — the rows then jump by the top padding when
    // the slide finishes. (Read here, not above: mid-flight
    // the computed padding is the animated value, not the
    // natural one — and the old animation is already gone.)
    let to;
    let padTo;
    if (opening) {
      group.setAttribute("open", "");
      to = group.offsetHeight;
    } else {
      to = 0;
    }
    const csNat = getComputedStyle(group);
    const padNatural = `${csNat.paddingTop} ${csNat.paddingBottom}`;
    padTo = opening ? padNatural : "0px 0px";
    group.setAttribute("data-sliding", "");
    // Height alone cannot reach 0 or start from 0: with
    // border-box the used height floors at the padding
    // (12dp top + 16dp bottom = 28dp), so a height-only slide
    // pops to 28dp on open and hangs at 28dp through the tail
    // of a close. Padding-block animates with the height, so
    // the section lands exactly on its natural height opening
    // and on 0 closing, with no snap at either end.
    // The slide's duration grows with its distance, so a big
    // group (Components, ~1300dp) takes longer to open or close
    // than a small one (~140dp): the same 250ms for both makes
    // the big one look instant — it covers the distance before
    // the eye can follow it — while the small one is already
    // unhurried. Capped at 450ms so even the biggest group
    // never feels sluggish.
    const distance = Math.abs(to - from);
    const duration = Math.min(
      450,
      250 + Math.max(0, distance - 300) / 4
    );
    const anim = group.animate(
      [
        { height: `${from}px`, paddingBlock: padFrom },
        { height: `${to}px`, paddingBlock: padTo },
      ],
      { duration, easing: "cubic-bezier(0.2, 0, 0, 1)" }
    );
    group._anim = anim;
    anim.onfinish = () => {
      if (group._animToken !== token) return; // superseded
      group._anim = null;
      group._openTarget = undefined;
      group.removeAttribute("data-sliding");
      if (!opening) group.removeAttribute("open");
    };
    anim.oncancel = () => {
      if (group._animToken !== token) return; // a newer slide owns it
      group._anim = null;
      group._openTarget = undefined;
      group.removeAttribute("data-sliding");
    };
  }

  /**
   * Mark each group parent whose section holds the selected
   * destination, and roll the groups to match: the chain
   * holding the current page stays open, every other group
   * closes — navigating out of a group rolls it up instead of
   * leaving it expanded behind you. Selection can arrive from
   * a click (#select) or from the app syncing [selected]
   * directly, so this runs on the attribute too. With no
   * selection at all, authored [open] state stands.
   */
  #syncGroupActive() {
    const destinations = this.querySelector("destinations");
    if (!destinations) return;
    const selected = [...destinations.querySelectorAll("[selected]")];
    // The page is the selected destination that isn't a group
    // parent. Apps may also mark parents [selected] as the
    // collapsed rail's stand-in pill; a parent only counts as
    // the page when no destination is selected (an unlisted
    // sibling page standing under its parent).
    const isParent = (d) => d.nextElementSibling?.tagName === "SECTION";
    const page = selected.find((d) => !isParent(d)) ?? selected[0];
    // The first selection-driven sync lands instantly — a rail
    // booting with its group already open shouldn't slide it
    // open on page load. Later changes roll.
    const instant = !this.#groupsRolled;
    if (page) this.#groupsRolled = true;
    const keepOpen = new Set();
    if (page && isParent(page)) keepOpen.add(page.nextElementSibling);
    let el = page;
    while (el) {
      const section = el.closest("section");
      if (!section) break;
      keepOpen.add(section);
      el = section.previousElementSibling;
    }
    destinations.querySelectorAll("section").forEach((group) => {
      const parent = group.previousElementSibling;
      if (!parent?.matches("a, button")) return;
      parent.toggleAttribute("data-group-active", !!group.querySelector("[selected]"));
      if (!page) return;
      const shouldOpen = keepOpen.has(group);
      const isOpen = group._openTarget ?? group.hasAttribute("open");
      if (shouldOpen === isOpen) return;
      if (instant) {
        group.toggleAttribute("open", shouldOpen);
        parent.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
      } else {
        this.#toggleGroup(group, parent);
      }
    });
  }

  #select(dest) {
    // One selected destination at a time, across the whole
    // rail — a section child and a top-level item must never
    // both wear the pill. (Clearing only within the
    // destination's own parent left a stale [selected] on
    // the other side of a group boundary.)
    this.querySelectorAll("destinations [selected]").forEach((d) => {
      if (d !== dest) d.removeAttribute("selected");
    });
    dest.setAttribute("selected", "");
    this.#syncGroupActive();
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: {
          // The label's own text, not the destination's whole
          // textContent — that concatenates the icon ligature
          // ("mail") and, on a badged destination, the badge
          // count ("3mailInbox"). Icon-only destinations have
          // no label and fall back to it.
          value:
            dest.getAttribute("value") ||
            dest.getAttribute("href") ||
            // Soft hyphens the component inserted for wrapping
            // are not part of the label's text.
            dest
              .querySelector(":scope > label")
              ?.textContent.replace(/\u00AD/g, "")
              .trim() ||
            dest.textContent.replace(/\u00AD/g, "").trim(),
          destination: dest,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  // -- modal open / close -------------------------------------------------------

  #onKey = (e) => {
    if (e.key === "Escape") this.close();
  };

  // The scrim is built lazily: [modal] can be added at runtime
  // (an app shell switching to a modal rail on a compact window),
  // not just authored before connect.
  #ensureScrim() {
    if (this.#scrim?.isConnected) return;
    const scrim = document.createElement("scrim");
    scrim.addEventListener("click", () => this.close());
    this.after(scrim);
    this.#scrim = scrim;
  }

  show() {
    if (!this.hasAttribute("modal")) return;
    this.#ensureScrim();
    this.setAttribute("open", "");
    document.addEventListener("keydown", this.#onKey);
  }

  close() {
    if (!this.hasAttribute("modal")) return;
    this.removeAttribute("open");
    document.removeEventListener("keydown", this.#onKey);
  }

  toggle() {
    if (this.hasAttribute("open")) this.close();
    else this.show();
  }
}

if (!customElements.get("nmui-navigation")) {
  customElements.define("nmui-navigation", NMUINavigation);
}

export { NMUINavigation };
