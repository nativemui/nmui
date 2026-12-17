import docsStyles from "../docs.css" with { type: "css" };
import { demo, evTable } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Time picker — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Time picker</display>
      <nmui-title large class="page-lede">Three views over one time: the Expressive <strong>scroll</strong> picker (three columns under a band), the <strong>input</strong> picker (typed fields), and the <strong>dial</strong> (a clock face). The field is a trigger — typing lives in the input view.</nmui-title>
      <nmui-body large class="docs-note">A modal picker is tentative until OK; an inline picker saves as you scroll or type. 12-hour or 24-hour follows your locale unless <code>[24h]</code> is set — a 24-hour dial has an outer ring (0–11) and an inner ring (12–23), the way the spec prints it. One honest limit: the scroll columns are finite, they run to the end of their range and stop instead of looping.</nmui-body>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Scroll — inline</headline>
        <nmui-body large>Scroll the columns; the row in the band is the time, and it saves as you go. Click a row to centre it, or use ↑/↓ on a focused row.</nmui-body>
        ${demo(`<nmui-time-picker value="07:30">
  <label>Wake up</label>
  <input>
</nmui-time-picker>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Scroll — modal</headline>
        <nmui-body large><code>[modal]</code> puts the same picker in a dialog — tentative until OK, Cancel or Escape discards it.</nmui-body>
        ${demo(`<nmui-button tonal id="demo-scroll-open">Pick a time</nmui-button>
<nmui-time-picker modal id="demo-scroll-modal" value="07:30">
  <label>Wake up</label>
  <input>
</nmui-time-picker>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Input</headline>
        <nmui-body large><code>[input]</code> makes the typed view the default — two fields and an AM/PM selector. The keyboard icon in any picker's header switches to this view; the clock icon switches back.</nmui-body>
        ${demo(`<nmui-time-picker input value="09:15">
  <label>Reminder</label>
  <input>
</nmui-time-picker>
<nmui-button tonal id="demo-input-open">Pick a time</nmui-button>
<nmui-time-picker modal input id="demo-input-modal" value="09:15">
  <label>Reminder</label>
  <input>
</nmui-time-picker>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Dial</headline>
        <nmui-body large><code>[dial]</code> is always a modal. Drag the hand or tap a number — picking the hour flips the dial to minutes, and tapping the big hour or minute switches the ring. <code>[horizontal]</code> lays it out sideways; <code>[24h]</code> drops AM/PM and adds the inner ring.</nmui-body>
        ${demo(`<nmui-button tonal id="demo-dial-open">Pick a time</nmui-button>
<nmui-time-picker dial id="demo-dial" value="07:30">
  <label>Wake up</label>
  <input>
</nmui-time-picker>
<nmui-button tonal id="demo-dial-h-open">Pick a time, sideways</nmui-button>
<nmui-time-picker dial horizontal id="demo-dial-h" value="14:45">
  <label>Meeting</label>
  <input>
</nmui-time-picker>
<nmui-button tonal id="demo-dial-24-open">Pick a time, 24-hour</nmui-button>
<nmui-time-picker dial 24h id="demo-dial-24" value="19:30">
  <label>Shift start</label>
  <input>
</nmui-time-picker>`)}
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Events</headline>
        ${evTable([
          ["change (custom)", "the picker host", "detail: {value, hours, minutes, picker, event}", "a time is committed — on OK in a modal, or as you scroll/type inline; value is \"HH:MM\" (24-hour)"],
          ["open (custom)", "the picker host", "detail: {picker}", "the surface opens"],
          ["close (custom)", "the picker host", "detail: {picker}", "the surface closes, committed or not"],
        ])}
        <nmui-body large>Live log — every picker on this page reports here:</nmui-body>
        <pre><code id="demo-time-log">(pick a time…)</code></pre>
        <nmui-title medium role="heading" aria-level="3">The native way works too</nmui-title>
        <nmui-body large><code>picker.value</code> is the committed time as <code>"HH:MM"</code> (24-hour); <code>picker.time</code> reads and writes <code>{ hours, minutes }</code>. <code>picker.open()</code>, <code>picker.close()</code> and <code>picker.toggle()</code> drive the surface from code.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — spec: <a href="https://m3.material.io/components/time-pickers">m3.material.io/components/time-pickers</a></nmui-body>
    </footer>
  </article>`;

  const wire = (btnId, pickerId) => {
    const btn = mount.querySelector(`#${btnId}`);
    const picker = mount.querySelector(`#${pickerId}`);
    btn?.addEventListener("click", () => picker?.open());
  };
  wire("demo-scroll-open", "demo-scroll-modal");
  wire("demo-input-open", "demo-input-modal");
  wire("demo-dial-open", "demo-dial");
  wire("demo-dial-h-open", "demo-dial-h");
  wire("demo-dial-24-open", "demo-dial-24");

  const log = mount.querySelector("#demo-time-log");
  let logEmpty = true;
  mount.querySelectorAll("nmui-time-picker").forEach((p) => {
    p.addEventListener("change", (e) => {
      if (logEmpty) {
        log.textContent = "";
        logEmpty = false;
      }
      log.textContent +=
        (log.textContent ? "\n" : "") +
        `change → ${e.detail.value} (${e.detail.hours}h ${e.detail.minutes}m)`;
    });
  });
}
