import docsStyles from "../docs.css" with { type: "css" };
import { demo } from "../demo.js";

if (!document.adoptedStyleSheets.includes(docsStyles)) {
  document.adoptedStyleSheets.push(docsStyles);
}

export const title = "Getting started — nmui docs";

export function render(mount, nmui) {
  mount.innerHTML = `
  <article class="docs">
      <display small role="heading" aria-level="1">Getting started</display>
      <nmui-title large class="page-lede">nmui is a library, not a framework: install it from npm, or copy the component folders into your project, import the ones you use, and write the tags. There is nothing to compile and no runtime to keep happy — every component is a self-registering custom element in plain JS with its CSS riding along.</nmui-title>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">1. Get the library</headline>
        <nmui-body large>Two ways in — npm is the easy one:</nmui-body>
        <pre class="docs-code">npm install @nativemui/nmui</pre>
        <nmui-body large>Or clone the repo and take the two folders that are the library — <code>components/</code> and <code>css/</code> (<code>layout/</code> too, if you want the Panes layout system). The rest of the repo is this documentation site, which is built with the library but isn't part of it. The package is also on npm at <a href="https://www.npmjs.com/package/@nativemui/nmui">npmjs.com/package/@nativemui/nmui</a>.</nmui-body>
        <pre class="docs-code">git clone https://github.com/nativemui/nmui.git</pre>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">2. Import a component and use it</headline>
        <nmui-body large>Importing a component registers it — that's the whole setup. Then the tag just works, in any HTML page, with or without the rest of nmui:</nmui-body>
        ${demo(`<nmui-button tonal>Save draft</nmui-button>
<nmui-button>Publish</nmui-button>`)}
        <pre class="docs-code">&lt;script type="module"&gt;
  import "@nativemui/nmui/components/button/button.js";
&lt;/script&gt;

&lt;nmui-button tonal&gt;Save draft&lt;/nmui-button&gt;</pre>
        <nmui-body small class="demo-hint">With the cloned folders instead of npm, the same import is a relative path: <code>import "./components/button/button.js";</code></nmui-body>
        <nmui-body small class="demo-hint">Variants are bare attributes — <code>tonal</code>, <code>outlined</code>, <code>xxlarge</code>, <code>rounded</code> — never classes or config objects. Settings live on the tag.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">3. Or import everything</headline>
        <nmui-body large>The barrel file registers every component at once. Fine for an app built entirely on nmui; import individually when you only need a few.</nmui-body>
        <pre class="docs-code">&lt;script type="module"&gt;
  import "@nativemui/nmui";
&lt;/script&gt;</pre>
        <nmui-body small class="demo-hint">With the cloned folders: <code>import "./components/index.js";</code></nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">4. Theme it</headline>
        <nmui-body large>Components read the standard M3 color roles (<code>--md-sys-color-*</code>), so they pick up any theme that defines them — and they ship with baseline fallbacks, so they look right with no theme at all. For the full light/dark themes, include the theme CSS and flip one attribute:</nmui-body>
        <pre class="docs-code">&lt;link rel="stylesheet" href="./css/themes.css"&gt;
&lt;html theme="dark"&gt;   &lt;!-- or "light" --&gt;</pre>
        <nmui-body large>With npm, the same file is <code>node_modules/@nativemui/nmui/css/themes.css</code> — serve it from there, or let your bundler or import map resolve it.</nmui-body>
        <nmui-body large>This site's theme toggle cycles light, dark, and system — system follows your OS and updates live when it changes. The library itself only reads the <code>theme</code> attribute; the preference is this site's own code.</nmui-body>
        <nmui-body large>Writing your own theme is one CSS file of color roles — the <a data-link href="/docs/theming">theming tool</a> edits them against a live preview and exports exactly that file.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">5. Working with components in code</headline>
        <nmui-body large>Components behave like the native elements they decorate. State is attributes and properties — <code>btn.selected = true</code> updates silently, <code>btn.click()</code> performs the full press, events included — and interactions report through a custom <code>change</code> event whose <code>event.detail</code> carries the value. Every component's docs page has an Events section with its exact payload. No framework bindings, no wrappers: if you can use a <code>&lt;button&gt;</code>, you can use these.</nmui-body>
      </section>

      <section class="docs-section">
        <headline medium role="heading" aria-level="2">Browser support</headline>
        <nmui-body large>Chrome/Edge 93+ and Firefox 147+. nmui imports each component's CSS as a native CSS module (<code>with { type: "css" }</code>), which Safari doesn't support (<a href="https://bugs.webkit.org/show_bug.cgi?id=227967">WebKit bug 227967</a>) — Safari is intentionally left behind. Everything else is standard web platform: custom elements, constructable stylesheets, <code>color-mix</code>.</nmui-body>
      </section>

    <footer class="docs-footer">
      <nmui-body medium>nmui — <a href="https://github.com/nativemui/nmui">github.com/nativemui/nmui</a> · <a href="https://www.npmjs.com/package/@nativemui/nmui">npm</a></nmui-body>
    </footer>
  </article>`;
}
