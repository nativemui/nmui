import timePickerStyles from "./time-picker.css" with { type: "css" };

if (!document.adoptedStyleSheets.includes(timePickerStyles)) {
  document.adoptedStyleSheets.push(timePickerStyles);
}

const pad2 = (n) => String(n).padStart(2, "0");
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Parse "HH:MM" (24-hour) into { hours, minutes }, or null. */
function parseTime(v) {
  const m = /^(\d{1,2}):(\d{2})$/.exec((v ?? "").trim());
  if (!m) return null;
  const hours = +m[1];
  const minutes = +m[2];
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
}

/** The locale's hour cycle: true when this browser runs 24-hour time. */
function localeIs24() {
  try {
    const c = new Intl.DateTimeFormat(undefined, { hour: "numeric" })
      .resolvedOptions().hourCycle;
    return c === "h23" || c === "h24";
  } catch {
    return false;
  }
}

/**
 * <nmui-time-picker> — M3 time picker. Decorates a <label> + <input>
 * field; the field is a trigger (read-only) and the picker is the
 * surface, in three views that share one tentative selection:
 *
 *   <nmui-time-picker value="07:30">
 *     <label>Wake up</label>
 *     <input>
 *   </nmui-time-picker>
 *
 * Bare = the Expressive scroll picker, inline below the field: three
 * scroll columns (hour, minute, AM/PM) with the selected row in a
 * primary-container band. [input] makes the typed view the default
 * (two fields + a period selector). [dial] is the clock-face view —
 * always a modal. [modal] puts the scroll or input picker in a
 * dialog with Cancel/OK instead of inline. [24h] drops the AM/PM
 * selector (the dial gains an inner ring, 12–23, around the outer
 * 0–11). [horizontal] lays a dial modal out sideways.
 *
 * The keyboard/clock toggle in the header swaps scroll or dial with
 * the input view. In a modal the selection is tentative until OK;
 * inline it commits as you scroll or type. [value] is the committed
 * time as "HH:MM" (24-hour); .time reads and writes { hours, minutes }.
 * Emits "change" with { value, hours, minutes, picker, event } and
 * "open"/"close" with { picker }.
 *
 * Not in this pass: the scroll columns are finite — they run to the
 * end of their range and stop, they don't loop the way a native
 * spinner does.
 */
class NMUITimePicker extends HTMLElement {
  #ready = false;
  #input;
  #label;
  #surface; // <panel> inline, <dialog> modal
  #sel = { hours: 7, minutes: 30 }; // tentative selection
  #view = "scroll"; // "scroll" | "input" | "dial"
  #dialMode = "hour"; // "hour" | "minute" — which ring the dial shows
  #scrollEnd = 0; // debounce timer for scroll settle
  #scrollRaf = null;
  #dialPointer = false; // a drag is in progress on the dial
  #is24 = false;
  #lastCommitted = "";

  static get observedAttributes() {
    return ["value"];
  }

  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    this.#is24 = this.hasAttribute("24h") || localeIs24();

    this.#label = this.querySelector(":scope > label");
    this.#input = this.querySelector(":scope > input");
    if (!this.#input) return;

    // The field is a trigger, not a typing surface — typing lives
    // in the input view. The value arrives as "HH:MM" whether the
    // author wrote type="time" or a plain input.
    const initial = parseTime(this.#input.value) ?? parseTime(this.getAttribute("value"));
    const now = new Date();
    this.#sel = initial ?? { hours: now.getHours(), minutes: now.getMinutes() };
    this.#input.type = "text";
    this.#input.readOnly = true;
    this.#input.autocomplete = "off";
    if (!this.#input.hasAttribute("placeholder")) this.#input.setAttribute("placeholder", " ");
    this.#syncField();
    this.setAttribute("value", this.#fmt24(this.#sel));
    this.#lastCommitted = this.#fmt24(this.#sel);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "toggle";
    toggle.setAttribute("aria-label", "Open time picker");
    toggle.innerHTML = "<icon>schedule</icon>";
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggle();
    });
    this.appendChild(toggle);

    this.#view = this.hasAttribute("dial")
      ? "dial"
      : this.hasAttribute("input")
        ? "input"
        : "scroll";

    this.#surface = document.createElement(this.#modal ? "dialog" : "panel");
    this.#surface.className = "time-surface";
    this.#surface.tabIndex = -1;
    this.appendChild(this.#surface);
    this.#render();

    this.#input.addEventListener("click", () => this.open());
    // Focus opens the picker only when it is inline. A modal dialog
    // restores focus to the field when it closes, so a focus-opens
    // listener on a modal would reopen it the instant OK/Cancel
    // closed it. (The date picker guards its focus listener the
    // same way; a modal picker still opens from a tap or its toggle.)
    this.#input.addEventListener("focus", () => {
      if (!this.#modal) this.open();
    });
    this.#surface.addEventListener("click", (e) => this.#onSurfaceClick(e));
    this.#surface.addEventListener("pointerdown", (e) => this.#onDialPointer(e));
    this.#surface.addEventListener("pointermove", (e) => this.#onDialPointer(e));
    this.#surface.addEventListener("pointerup", (e) => this.#onDialPointer(e));
    this.#surface.addEventListener("pointercancel", (e) => this.#onDialPointer(e));
    this.#surface.addEventListener("input", (e) => this.#onSurfaceInput(e));
    // The typed fields' native input/change events are internals —
    // they must not leak out of the host as if they were the
    // picker's own events (the picker's change is the CustomEvent
    // #commit dispatches on the host). Stopping them here keeps the
    // host's "change" clean for anyone listening on the picker.
    this.#surface.addEventListener("input", (e) => e.stopPropagation());
    this.#surface.addEventListener("change", (e) => e.stopPropagation());
    this.#surface.addEventListener("focusout", (e) => this.#onSurfaceFocusOut(e));
    this.#surface.addEventListener("scroll", (e) => this.#onColumnScroll(e), true);
    this.#surface.addEventListener("keydown", (e) => this.#onSurfaceKey(e));
    if (this.#modal) {
      this.#surface.addEventListener("cancel", (e) => {
        e.preventDefault();
        this.#cancel();
      });
      this.#surface.addEventListener("close", () => this.#onDialogClose());
    } else {
      document.addEventListener("pointerdown", (e) => {
        if (this.#open && !this.contains(e.target)) this.close();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.#open) this.#cancel();
      });
    }
  }

  attributeChangedCallback(name) {
    if (name !== "value" || !this.#ready) return;
    // connectedCallback sets [value] before the surface exists —
    // the callback fires synchronously on that set, and #open
    // reads the surface. (The throw was reported, not fatal, but
    // seven of them on every page load is not a clean console.)
    if (!this.#surface) return;
    const t = parseTime(this.getAttribute("value"));
    if (t) {
      this.#sel = t;
      this.#syncField();
      // Don't rebuild the surface while it's open: a commit fires
      // this callback, and rebuilding would destroy the control
      // the user is typing in or dragging. The next open() renders
      // from the value anyway.
      if (!this.#open) this.#render();
    }
  }

  get value() {
    return this.getAttribute("value") ?? "";
  }

  set value(v) {
    const t = parseTime(v);
    if (!t) return;
    this.#sel = t;
    this.setAttribute("value", this.#fmt24(t));
    this.#syncField();
    if (this.#open) this.#render();
  }

  /** { hours, minutes } in 24-hour form, or null. */
  get time() {
    return { ...this.#sel };
  }

  set time(v) {
    const t = typeof v === "string" ? parseTime(v) : v;
    if (!t || t.hours == null || t.minutes == null) return;
    this.value = `${pad2(t.hours)}:${pad2(t.minutes)}`;
  }

  get #modal() {
    return this.hasAttribute("modal") || this.hasAttribute("dial");
  }

  get #open() {
    return this.#modal ? this.#surface.open : this.#surface.hasAttribute("open");
  }

  open() {
    if (this.#open) return;
    // A modal re-opens from the committed value; an inline panel
    // keeps whatever it was showing.
    if (this.#modal) this.#sel = parseTime(this.value) ?? this.#sel;
    this.#view = this.hasAttribute("dial")
      ? "dial"
      : this.hasAttribute("input")
        ? "input"
        : "scroll";
    this.#dialMode = "hour";
    this.#render();
    if (this.#modal) {
      this.#surface.showModal();
    } else {
      this.#surface.setAttribute("open", "");
    }
    // Scroll positions only take once the surface is laid out — a
    // display:none panel (or a closed dialog) swallows scrollTop.
    if (this.#view === "scroll") this.#scrollToSel(false);
    this.#focusCurrent();
    this.dispatchEvent(
      new CustomEvent("open", { detail: { picker: this }, bubbles: true, composed: true })
    );
  }

  close() {
    if (!this.#open) return;
    if (this.#modal) {
      this.#surface.close();
    } else {
      this.#surface.removeAttribute("open");
      this.#emitClose();
    }
  }

  toggle() {
    if (this.#open) this.close();
    else this.open();
  }

  #onDialogClose() {
    // A modal that closed without OK discards the tentative time.
    this.#sel = parseTime(this.value) ?? this.#sel;
    this.#emitClose();
  }

  #emitClose() {
    this.dispatchEvent(
      new CustomEvent("close", { detail: { picker: this }, bubbles: true, composed: true })
    );
  }

  #cancel() {
    this.#sel = parseTime(this.value) ?? this.#sel;
    this.close();
  }

  #ok() {
    if (this.#view === "input" && !this.#readInputView()) return; // invalid typed time
    this.#commit();
    this.close();
  }

  #commit(event) {
    const v = this.#fmt24(this.#sel);
    this.setAttribute("value", v);
    this.#lastCommitted = v;
    this.#syncField();
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: {
          value: v,
          hours: this.#sel.hours,
          minutes: this.#sel.minutes,
          picker: this,
          event,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  #fmt24(t) {
    return `${pad2(t.hours)}:${pad2(t.minutes)}`;
  }

  #fmtField(t) {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hourCycle: this.#is24 ? "h23" : "h12",
    }).format(new Date(2000, 0, 1, t.hours, t.minutes));
  }

  #syncField() {
    if (this.#input) this.#input.value = this.#fmtField(this.#sel);
  }

  /** Hour as the picker shows it: 1–12, or 0–23 in 24-hour mode. */
  #hourShown(h) {
    return this.#is24 ? h : h % 12 || 12;
  }

  #period(h) {
    return h < 12 ? "AM" : "PM";
  }

  /** Set the tentative hour from a shown value (1–12 / 0–23). */
  #setHourShown(v) {
    this.#sel.hours = this.#is24 ? v : (this.#period(this.#sel.hours) === "PM" ? (v % 12) + 12 : v % 12);
  }

  #setPeriod(p) {
    const h = this.#sel.hours;
    this.#sel.hours = p === "PM" ? (h % 12) + 12 : h % 12;
  }

  // ---------- rendering ----------

  #render() {
    const s = this.#surface;
    const modal = this.#modal;
    const toggleIcon = this.#view === "input" ? "schedule" : "keyboard";
    const toggleLabel = this.#view === "input" ? "Switch to clock view" : "Switch to text input";
    s.innerHTML = `
      <header>
        <span class="support">${this.#label?.textContent?.trim() || "Select time"}</span>
        <headline large>
          <button class="hm" data-hm="hour" aria-label="Hour">${this.#hourShown(this.#sel.hours)}</button><span class="colon">:</span><button class="hm" data-hm="minute" aria-label="Minute">${pad2(this.#sel.minutes)}</button>
        </headline>
        ${this.#view === "dial" && !this.#is24 ? this.#periodHTML() : ""}
        <button class="mode" data-fk="mode" aria-label="${toggleLabel}"><icon>${toggleIcon}</icon></button>
      </header>
      <content>
        ${this.#view === "scroll" ? this.#scrollHTML() : this.#view === "input" ? this.#inputHTML() : this.#dialHTML()}
      </content>
      ${modal ? `<actions>
        <button class="cancel" data-fk="close">Cancel</button>
        <button class="ok" data-fk="ok">OK</button>
      </actions>` : ""}`;
    if (this.#view === "dial") this.#placeHand();
    if (this.#view === "scroll") this.#scrollToSel(false);
    this.#syncHead();
  }

  /** The AM/PM selector: a vertical pair, or a horizontal pair in a sideways dial. */
  #periodHTML() {
    const p = this.#period(this.#sel.hours);
    return `<period>
      <button data-fk="period" data-p="AM" ${p === "AM" ? "selected" : ""}>AM</button>
      <button data-fk="period" data-p="PM" ${p === "PM" ? "selected" : ""}>PM</button>
    </period>`;
  }

  #scrollHTML() {
    const hourVals = this.#is24
      ? Array.from({ length: 24 }, (_, i) => i)
      : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const minuteVals = Array.from({ length: 60 }, (_, i) => i);
    const col = (name, vals, shown, label) => `
      <col-wrap>
        <scroll-col data-col="${name}" role="listbox" aria-label="${label}">
          ${vals.map((v) => `<button class="row" role="option" data-v="${v}" tabindex="-1" aria-selected="false">${shown(v)}</button>`).join("")}
        </scroll-col>
        <band></band>
      </col-wrap>`;
    return `<scroll-cols>
      ${col("hour", hourVals, (v) => (this.#is24 ? pad2(v) : v), "Hour")}
      <sep>:</sep>
      ${col("minute", minuteVals, (v) => pad2(v), "Minute")}
      ${this.#is24 ? "" : col("period", ["AM", "PM"], (v) => v, "AM or PM")}
    </scroll-cols>
    <p class="hint">Scroll to pick — it saves as you go.</p>`;
  }

  #inputHTML() {
    const h = this.#hourShown(this.#sel.hours);
    return `<input-row>
      <input class="h" inputmode="numeric" maxlength="2" value="${h}" aria-label="Hour">
      <sep>:</sep>
      <input class="m" inputmode="numeric" maxlength="2" value="${pad2(this.#sel.minutes)}" aria-label="Minute">
      ${this.#is24 ? "" : this.#periodHTML()}
    </input-row>
    <p class="hint">${this.#is24 ? "Hour 0–23, minute 00–59." : "Hour 1–12, minute 00–59."}</p>`;
  }

  #dialHTML() {
    const vals = this.#dialMode === "hour"
      ? this.#is24
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
        : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const current = this.#dialMode === "hour" ? this.#sel.hours : this.#sel.minutes;
    const nums = vals.map((v) => {
      const shown = this.#dialMode === "hour" ? (this.#is24 ? v : v) : v;
      const angle = this.#dialMode === "hour" ? (v % 12) * 30 : v * 6;
      const ring = this.#dialMode === "hour" && this.#is24 ? (v < 12 ? 96 : 48) : 96;
      const x = 128 + ring * Math.sin((angle * Math.PI) / 180);
      const y = 128 - ring * Math.cos((angle * Math.PI) / 180);
      const sel = v === current;
      return `<button class="num${ring === 48 ? " inner" : ""}" role="radio" data-v="${v}" tabindex="${sel ? 0 : -1}" aria-label="${this.#dialMode === "hour" ? `${shown} o'clock` : `${v} minutes`}" aria-checked="${sel}" ${sel ? "selected" : ""} style="left:${x - 24}px;top:${y - 24}px">${shown}</button>`;
    }).join("");
    return `<dial-face role="radiogroup" aria-label="${this.#dialMode === "hour" ? "Hour" : "Minute"}">
      <track></track>
      <center-dot></center-dot>
      ${nums}
    </dial-face>`;
  }

  /** Move the dial's hand to the selected value without rebuilding. */
  #placeHand() {
    const face = this.#surface.querySelector("dial-face");
    if (!face) return;
    const angle = this.#dialMode === "hour"
      ? (this.#sel.hours % 12) * 30
      : this.#sel.minutes * 6;
    const ring = this.#dialMode === "hour" && this.#is24
      ? this.#sel.hours < 12 ? 96 : 48
      : 96;
    const track = face.querySelector("track");
    track.style.height = `${ring}px`;
    track.style.top = `${128 - ring}px`;
    track.style.transform = `rotate(${angle}deg)`;
  }

  /** Scroll every column so the selected row sits in the band. */
  #scrollToSel(smooth) {
    this.#surface.querySelectorAll("scroll-col").forEach((col) => {
      const idx = this.#colIndex(col);
      col.scrollTo({ top: idx * 48, behavior: smooth ? "smooth" : "instant" });
    });
  }

  #colIndex(col) {
    const name = col.dataset.col;
    if (name === "hour") {
      return this.#is24
        ? this.#sel.hours
        : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].indexOf(this.#hourShown(this.#sel.hours));
    }
    if (name === "minute") return this.#sel.minutes;
    return this.#period(this.#sel.hours) === "AM" ? 0 : 1;
  }

  #colValue(col, idx) {
    const name = col.dataset.col;
    if (name === "hour") {
      return this.#is24 ? idx : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11][idx];
    }
    if (name === "minute") return idx;
    return idx === 0 ? "AM" : "PM";
  }

  /** Mark the centered row in each column and sync the headline. */
  #syncScroll() {
    this.#surface.querySelectorAll("scroll-col").forEach((col) => {
      const idx = clamp(Math.round(col.scrollTop / 48), 0, col.children.length - 1);
      const rows = [...col.children];
      rows.forEach((r, i) => {
        r.setAttribute("aria-selected", i === idx ? "true" : "false");
        r.toggleAttribute("selected", i === idx);
        r.tabIndex = i === idx ? 0 : -1;
      });
      const v = this.#colValue(col, idx);
      if (col.dataset.col === "hour") this.#setHourShown(v);
      else if (col.dataset.col === "minute") this.#sel.minutes = v;
      else this.#setPeriod(v);
    });
    this.#syncHead();
  }

  /** The headline hour/minute + the period buttons, after any change. */
  #syncHead() {
    const hourBtn = this.#surface.querySelector('[data-hm="hour"]');
    const minBtn = this.#surface.querySelector('[data-hm="minute"]');
    if (hourBtn) hourBtn.textContent = this.#hourShown(this.#sel.hours);
    if (minBtn) minBtn.textContent = pad2(this.#sel.minutes);
    this.#surface.querySelectorAll("period [data-fk='period']").forEach((b) => {
      b.toggleAttribute("selected", b.dataset.p === this.#period(this.#sel.hours));
    });
    this.#surface.querySelectorAll("headline [data-hm]").forEach((b) => {
      b.toggleAttribute("selected", this.#view === "dial" && b.dataset.hm === this.#dialMode);
    });
  }

  #focusCurrent() {
    const s = this.#surface;
    const target =
      this.#view === "input"
        ? s.querySelector("input.h")
        : this.#view === "dial"
          ? s.querySelector(".num[selected]")
          : s.querySelector("scroll-col[data-col='hour'] .row[selected]") ??
            s.querySelector("scroll-col[data-col='hour'] .row");
    target?.focus({ preventScroll: true });
  }

  // ---------- interaction ----------

  #onSurfaceClick(e) {
    const fk = e.target.closest("[data-fk]");
    const hm = e.target.closest("[data-hm]");
    if (hm && !fk) {
      // Tapping the big time display: in the dial it switches the
      // ring; in scroll/input it jumps to that part.
      if (this.#view === "dial") {
        this.#dialMode = hm.dataset.hm;
        this.#render();
        this.#focusCurrent();
      } else if (this.#view === "scroll") {
        const row = this.#surface.querySelector(
          `scroll-col[data-col='${hm.dataset.hm === "hour" ? "hour" : "minute"}'] .row[selected]`
        );
        row?.focus({ preventScroll: true });
      } else {
        this.#surface.querySelector(`input.${hm.dataset.hm === "hour" ? "h" : "m"}`)?.focus();
      }
      return;
    }
    if (e.target.closest(".row")) {
      const row = e.target.closest(".row");
      const col = row.closest("scroll-col");
      const idx = [...col.children].indexOf(row);
      col.scrollTo({ top: idx * 48, behavior: "smooth" });
      return;
    }
    if (e.target.closest(".num")) {
      // Mouse/touch already went through pointerdown; a click with
      // detail 0 is a keyboard activation (Enter/Space).
      if (e.detail !== 0) return;
      const v = +e.target.closest(".num").dataset.v;
      this.#dialSet(v);
      if (this.#dialMode === "hour") {
        this.#dialMode = "minute";
        this.#render();
        this.#focusCurrent();
      }
      return;
    }
    if (!fk) return;
    const kind = fk.dataset.fk;
    if (kind === "close") this.#cancel();
    else if (kind === "ok") this.#ok();
    else if (kind === "mode") {
      this.#view =
        this.#view === "input"
          ? this.hasAttribute("dial")
            ? "dial"
            : "scroll"
          : "input";
      this.#render();
      this.#focusCurrent();
    } else if (kind === "period") {
      this.#setPeriod(fk.dataset.p);
      this.#syncHead();
      if (this.#view === "scroll") this.#scrollToSel(true);
      if (!this.#modal) this.#commitIfChanged();
    }
  }

  #onColumnScroll(e) {
    const col = e.target;
    if (!col.matches?.("scroll-col")) return;
    if (!this.#scrollRaf) {
      this.#scrollRaf = requestAnimationFrame(() => {
        this.#scrollRaf = null;
        this.#syncScroll();
      });
    }
    clearTimeout(this.#scrollEnd);
    this.#scrollEnd = setTimeout(() => {
      // Inline commits as the columns settle; a modal waits for OK.
      if (!this.#modal) this.#commitIfChanged();
    }, 150);
  }

  #commitIfChanged() {
    if (this.#fmt24(this.#sel) !== this.#lastCommitted) this.#commit();
  }

  #onSurfaceInput(e) {
    const t = e.target;
    if (!t.matches?.("input.h, input.m")) return;
    t.value = t.value.replace(/\D/g, "");
    // Live: a fully-typed, in-range pair moves the tentative time
    // (and the headline) as you type — and inline it commits the
    // way the scroll columns do, so the field follows the typing
    // instead of waiting for focus to leave the picker.
    if (this.#readInputView(false)) {
      this.#syncHead();
      if (!this.#modal) this.#commitIfChanged();
    }
  }

  #onSurfaceFocusOut(e) {
    const t = e.target;
    if (!t.matches?.("input.h, input.m")) return;
    // Tabbing between the two fields is still inside the picker —
    // commit only when focus leaves the surface entirely, so one
    // edit fires one change instead of one per field.
    if (this.#surface.contains(e.relatedTarget)) return;
    if (this.#readInputView(true) && !this.#modal) this.#commitIfChanged();
  }

  /** Parse the typed fields into #sel. Returns false when invalid. */
  #readInputView(validate) {
    const hField = this.#surface.querySelector("input.h");
    const mField = this.#surface.querySelector("input.m");
    if (!hField || !mField) return false;
    const h = parseInt(hField.value, 10);
    const m = parseInt(mField.value, 10);
    const hOk =
      Number.isInteger(h) && (this.#is24 ? h >= 0 && h <= 23 : h >= 1 && h <= 12);
    const mOk = Number.isInteger(m) && m >= 0 && m <= 59;
    if (validate || hField.value.length + mField.value.length > 0) {
      hField.toggleAttribute("aria-invalid", !hOk);
      mField.toggleAttribute("aria-invalid", !mOk);
      this.toggleAttribute("error", !hOk || !mOk);
    }
    if (!hOk || !mOk) return false;
    this.#setHourShown(h);
    this.#sel.minutes = m;
    return true;
  }

  #onSurfaceKey(e) {
    const row = e.target.closest?.(".row");
    if (row) {
      const col = row.closest("scroll-col");
      const idx = [...col.children].indexOf(row);
      let next = null;
      if (e.key === "ArrowDown") next = idx + 1;
      else if (e.key === "ArrowUp") next = idx - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = col.children.length - 1;
      if (next != null) {
        e.preventDefault();
        next = clamp(next, 0, col.children.length - 1);
        col.scrollTo({ top: next * 48, behavior: "smooth" });
        col.children[next]?.focus({ preventScroll: true });
      }
      return;
    }
    const num = e.target.closest?.(".num");
    if (num) {
      const nums = [...num.parentElement.querySelectorAll(".num")];
      const idx = nums.indexOf(num);
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = idx + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = idx - 1;
      if (next != null) {
        e.preventDefault();
        next = (next + nums.length) % nums.length;
        nums[next]?.focus();
      }
      return;
    }
    if (e.target.matches?.("input.h, input.m") && e.key === "Enter") {
      e.preventDefault();
      if (this.#modal) this.#ok();
      else if (this.#readInputView(true)) this.#commitIfChanged();
    }
  }

  // ---------- the dial ----------

  #onDialPointer(e) {
    const face = e.target.closest?.("dial-face");
    if (!face) return;
    if (e.type === "pointerdown") {
      e.preventDefault();
      this.#dialPointer = true;
      try {
        face.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic events have no active pointer to capture.
      }
      this.#dialFromPoint(e);
    } else if (e.type === "pointermove") {
      if (this.#dialPointer) this.#dialFromPoint(e);
    } else if (e.type === "pointerup" || e.type === "pointercancel") {
      if (!this.#dialPointer) return;
      this.#dialPointer = false;
      // Picking the hour flips the dial to minutes, the M3 way.
      if (this.#dialMode === "hour") {
        this.#dialMode = "minute";
        this.#render();
        this.#focusCurrent();
      }
    }
  }

  #dialFromPoint(e) {
    const face = this.#surface.querySelector("dial-face");
    if (!face) return;
    const r = face.getBoundingClientRect();
    const x = e.clientX - r.left - 128;
    const y = e.clientY - r.top - 128;
    let deg = (Math.atan2(x, -y) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    const dist = Math.hypot(x, y);
    if (this.#dialMode === "hour") {
      let v = Math.round(deg / 30) % 12;
      if (this.#is24 && dist < 72) v += 12;
      this.#dialSet(v);
    } else {
      this.#sel.minutes = Math.round(deg / 6) % 60;
      this.#syncDialSelection();
    }
    this.#syncHead();
  }

  /** Set the hour from a dial value (0–23 in 24h, 12/1–11 in 12h). */
  #dialSet(v) {
    if (this.#dialMode === "hour") {
      if (this.#is24) this.#sel.hours = v;
      else this.#setHourShown(v);
    } else {
      this.#sel.minutes = v;
    }
    this.#syncDialSelection();
  }

  /** Move the hand and the selected number without rebuilding. */
  #syncDialSelection() {
    const face = this.#surface.querySelector("dial-face");
    if (!face) return;
    this.#placeHand();
    const current = this.#dialMode === "hour" ? this.#sel.hours : this.#sel.minutes;
    face.querySelectorAll(".num").forEach((n) => {
      const sel = +n.dataset.v === current;
      n.toggleAttribute("selected", sel);
      n.tabIndex = sel ? 0 : -1;
      n.setAttribute("aria-checked", sel ? "true" : "false");
    });
  }
}

if (!customElements.get("nmui-time-picker")) {
  customElements.define("nmui-time-picker", NMUITimePicker);
}

export { NMUITimePicker };
