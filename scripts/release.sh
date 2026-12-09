#!/usr/bin/env bash
# One-command release: build both copies, check them, log the change, commit, push.
# Usage: scripts/release.sh "Short title" "What visitors will notice, in a sentence or two"
set -euo pipefail
cd "$(dirname "$0")/.."
title="$1"; body="$2"
node src/build.mjs
OFFLINE=1 node src/build.mjs
node scripts/pdfs.mjs dist
node scripts/pdfs.mjs dist-offline
node scripts/check.mjs dist
node scripts/check.mjs dist-offline
node scripts/check-settings.mjs
node scripts/check-graphics.mjs
node scripts/check-flow.mjs
today=$(date +%Y-%m-%d)
entry="## ${today}: ${title}"$'\n\n'"${body}"$'\n'
if [ -f CHANGELOG.md ]; then
  { head -n 2 CHANGELOG.md; echo "$entry"; tail -n +3 CHANGELOG.md; } > CHANGELOG.tmp && mv CHANGELOG.tmp CHANGELOG.md
else
  printf '# Changes to the Sotera Works website\n\n%s' "$entry" > CHANGELOG.md
fi
# ZIP=1 (or any value that isn't a path) writes the offline copy to the default
# place; ZIP=/some/where.zip writes it there. Never inside dist-offline, which
# would fold the previous zip into the next one.
if [ -n "${ZIP:-}" ]; then
  case "$ZIP" in
    */*.zip) out="$ZIP" ;;
    *) out="$(cd .. && pwd)/Sotera.zip" ;;
  esac
  rm -f -- "$out"
  (cd dist-offline && zip -qr "$out" . -x '*.zip')
  echo "Offline copy: $out ($(du -h "$out" | cut -f1))"
fi
git add -A
git -c user.name="EmotionalLeaves" -c user.email="EmotionalLeaves@users.noreply.github.com" commit -q \
  -m "$title" -m "$body" \
  -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01L2awDHqywCFf8nSyzR5hs2"
git push -q
echo "Released: $title"
