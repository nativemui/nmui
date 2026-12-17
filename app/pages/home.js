import homeStyles from "./home.css" with { type: "css" };

if (!document.adoptedStyleSheets.includes(homeStyles)) {
  document.adoptedStyleSheets.push(homeStyles);
}

export const title = "Native MUI";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="home">
    <header class="home-hero">
      <img class="home-mark" src="/assets/mark.svg" alt="">
      <display large class="brand-word" role="heading" aria-level="1"><span class="brand-name">NATIVE <span>MUI</span></span></display>
      <nmui-chip class="home-version">v${nmui.version}</nmui-chip>
      <headline small class="home-tagline">
        Material&nbsp;3 Expressive, in vanilla JS/HTML/CSS.
        No framework. No build step. No dependencies.
      </headline>
      <nmui-button tonal large id="home-docs">Read the docs</nmui-button>
      <nmui-button outlined large id="home-theme">Toggle theme</nmui-button>
      <nmui-button outlined large href="https://github.com/nativemui/nmui" target="_blank">GitHub</nmui-button>
    </header>
    <section class="home-points">
      <nmui-card outlined>
        <headline small>One tag</headline>
        <nmui-body medium>Bare attributes declare role and variants. <code>&lt;nmui-button tonal large&gt;</code> is the whole API.</nmui-body>
      </nmui-card>
      <nmui-card outlined>
        <headline small>One attribute theme</headline>
        <nmui-body medium><code>&lt;html theme="dark"&gt;</code> recolors the library. Try the toggle — this page is the demo.</nmui-body>
      </nmui-card>
      <nmui-card outlined>
        <headline small>Zero baggage</headline>
        <nmui-body medium>Import one component, use one component. No runtime, no bundle, no build.</nmui-body>
      </nmui-card>
    </section>
    <section class="home-showcase">
      <headline medium role="heading" aria-level="2">The library, live</headline>
      <nmui-body medium>Every component below is the real thing — this page is built with nmui. Click them; they work.</nmui-body>
      <div class="home-showcase-row">
        <nmui-button tonal>Save draft</nmui-button>
        <nmui-button>Publish</nmui-button>
        <nmui-button outlined>Share</nmui-button>
        <nmui-chip assist><icon>calendar_month</icon>Add to calendar</nmui-chip>
        <nmui-badge>3<nmui-button icon standard>notifications</nmui-button></nmui-badge>
        <nmui-switch><input type="checkbox" checked>Airplane mode</nmui-switch>
      </div>
      <nmui-button outlined id="home-components">Browse all components</nmui-button>
    </section>
    <section class="home-get">
      <headline medium role="heading" aria-level="2">Get it</headline>
      <nmui-body medium>Install it from npm, or clone the repo and copy <code>components/</code> and <code>css/</code> into your project. That's the whole install.</nmui-body>
      <pre class="home-code">npm install @nativemui/nmui</pre>
      <pre class="home-code">git clone https://github.com/nativemui/nmui.git</pre>
      <pre class="home-code">&lt;script type="module"&gt;
  import "./components/index.js";
&lt;/script&gt;</pre>
      <nmui-body medium>Full setup, theming, and the browser note — <a data-link href="/docs/getting-started">Getting started</a>.</nmui-body>
      <nmui-body medium>Package page: <a href="https://www.npmjs.com/package/@nativemui/nmui">npmjs.com/package/@nativemui/nmui</a></nmui-body>
    </section>
    <section class="home-why">
      <headline medium role="heading" aria-level="2">Why native?</headline>
      <nmui-body medium>Frontend tooling got heavy. The browser didn't. If the browser can do it, NMUI lets the browser do it.</nmui-body>
      <nmui-button outlined id="home-why">Why NMUI?</nmui-button>
    </section>
    <section class="home-support">
      <headline medium role="heading" aria-level="2">Support the project</headline>
      <nmui-body medium>Free and open source, and it stays that way. If NMUI saves you time, you can support its development on Ko-fi — appreciated, never expected.</nmui-body>
      <nmui-button tonal href="https://ko-fi.com/nativemui" target="_blank">Support on Ko-fi</nmui-button>
    </section>
    <footer class="home-footer">
      <nmui-body medium><span class="brand-word">NATIVE MUI</span> — Material 3 Expressive, in vanilla JS/HTML/CSS.</nmui-body>
      <nmui-body medium><a href="https://github.com/nativemui/nmui">GitHub</a> · <a data-link href="/docs">Docs</a> · <a data-link href="/about">About</a> · <a href="https://ko-fi.com/nativemui">Ko-fi</a></nmui-body>
    </footer>
  </article>`;

  mount.querySelector("#home-docs")?.addEventListener("click", () => nmui.navigate("/docs"));
  mount
    .querySelector("#home-theme")
    ?.addEventListener("click", () => {
      nmui.cycleTheme();
      nmui.syncThemeIcons?.();
    });
  mount.querySelector("#home-components")?.addEventListener("click", () => nmui.navigate("/docs"));
  mount.querySelector("#home-why")?.addEventListener("click", () => nmui.navigate("/why-nmui"));
}
