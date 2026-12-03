#!/usr/bin/env bash
# Accessibility smoke test against the built site, using the axe-core that
# Storybook already depends on. No new dependency, no browser driver: it builds,
# serves dist on a throwaway port, loads each page in an iframe, injects axe into
# that iframe and fails when any WCAG A/AA violation is reported.
#
#   scripts/a11y-check.sh                      # the default page set
#   scripts/a11y-check.sh / /notes/ /en/       # your own paths
#   A11Y_THEMES=light scripts/a11y-check.sh    # one palette (default: both)
set -euo pipefail

PORT="${A11Y_PORT:-4399}"
DEFAULT_PAGES=(/ /tracks/ /tracks/data-engineer/ /courses/de-101-databases/ /notes/ /notes/scd-type-2/ /lessons/de-101-databases-1/ /certifications/ /certifications/gcp-pde/ /flashcards/ /privacy/ /contributing/ /en/)
PAGES=("${@:-}")
[[ -z "${PAGES[0]:-}" ]] && PAGES=("${DEFAULT_PAGES[@]}")
THEMES="${A11Y_THEMES:-light,dark}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bun run build >/dev/null
cp node_modules/axe-core/axe.min.js dist/client/axe.min.js

cat > dist/client/__axe.html <<'HTML'
<!doctype html><html><head><meta charset="utf-8"><title>axe</title></head><body><pre id="out">running</pre><script>
(async () => {
  const targets = (new URLSearchParams(location.search).get('p') || '/').split(',');
  const themes = (new URLSearchParams(location.search).get('t') || 'light').split(',');
  const axeSource = await (await fetch('/axe.min.js')).text();
  const results = [];
  for (const theme of themes) {
    try { localStorage.setItem('dcg:theme', theme); } catch (error) { /* first paint still follows the system */ }
  for (const target of targets) {
    try {
      const frame = document.createElement('iframe');
      frame.style.cssText = 'width:1280px;height:900px;border:0;position:absolute;left:-9999px;top:0';
      const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      frame.src = target.trim();
      document.body.appendChild(frame);
      await loaded;
      const doc = frame.contentDocument;
      const script = doc.createElement('script');
      script.textContent = axeSource;
      doc.head.appendChild(script);
      const res = await frame.contentWindow.axe.run(doc, { resultTypes: ['violations'] });
      results.push({ theme, page: target.trim(), violations: res.violations.length, ids: res.violations.map((v) => v.id + ':' + v.nodes.length) });
      frame.remove();
    } catch (error) { results.push({ theme, page: target.trim(), failed: String(error) }); }
  }
  }
  document.getElementById('out').textContent = JSON.stringify(results);
})();
</script></body></html>
HTML

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory dist/client >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
sleep 1

QUERY=$(printf '%s,' "${PAGES[@]}" | sed 's/,$//')
THEME_QUERY="$THEMES"
REPORT=$(google-chrome --headless=new --disable-gpu --virtual-time-budget=30000 --window-size=1400,1000 \
  --dump-dom "http://127.0.0.1:${PORT}/__axe.html?p=${QUERY}&t=${THEME_QUERY}" 2>/dev/null | grep -o '\[{"theme"[^<]*')

echo "$REPORT" | tr '}' '}\n' | sed 's/^,\?//' | grep -v '^\[\?\]\?$' || true

if echo "$REPORT" | grep -q '"violations":[1-9]'; then
  echo "FAIL: accessibility violations found" >&2
  exit 1
fi
echo "ok: no WCAG A/AA violations on ${#PAGES[@]} page(s) x $(echo "$THEMES" | tr ',' ' ') theme(s)"
