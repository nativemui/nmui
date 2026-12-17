// Legacy: page chrome lives in the app shell (app.js) — an
// expanded <nmui-navigation rail> — so pages render no nav of
// their own. No page imports this anymore; the file stays only
// because the repo's push flow can't delete files.
export function nav() {
  return "";
}
