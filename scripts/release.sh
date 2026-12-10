#!/usr/bin/env bash
# One-command release: build both copies, check them, log the change, commit, push.
# Usage: scripts/release.sh "Short title" "What visitors will notice, in a sentence or two"
# Set OFFLINE_ZIP=1 to refresh the downloadable offline copy as well.
set -euo pipefail
cd "$(dirname "$0")/.."
title="$1"; body="$2"
node src/build.mjs
# The link-preview card is drawn from the built home page, so it has to be made after the
# build and then built in. It used to be a "run it after a design change" script, which is
# exactly how it ended up showing a knife the site had stopped using.
node scripts/og.mjs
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
# OFFLINE_ZIP=1 writes the offline copy to the default place next to the repo;
# OFFLINE_ZIP=/some/where.zip writes it there. Not inside dist-offline, which
# would fold the previous zip into the next one.
#
# The variable is deliberately not called ZIP: Info-ZIP's zip reads ZIP and
# ZIPOPT as default command-line options, so ZIP=1 quietly told zip to name the
# archive "1" and dropped a 1.zip inside the build instead of writing the
# download. Both are cleared here so a stray one in the environment cannot do
# that again.
if [ -n "${OFFLINE_ZIP:-}" ]; then
  unset ZIP ZIPOPT
  root="$(pwd)"
  case "$OFFLINE_ZIP" in
    */*.zip) out="$OFFLINE_ZIP" ;;
    *) out="${root%/*}/Sotera.zip" ;;
  esac
  rm -f -- "$out"
  zip_log=$(mktemp)
  ( cd dist-offline && zip -r "$out" . -x '*.zip' ) >"$zip_log" 2>&1 || true
  # Say so loudly rather than leaving a stale download in place.
  if [ ! -s "$out" ]; then
    echo "FAILED to write the offline copy at $out; zip said:" >&2
    tail -20 "$zip_log" >&2
    rm -f "$zip_log"
    exit 1
  fi
  rm -f "$zip_log"
  echo "Offline copy: $out ($(du -h "$out" | cut -f1)), $(unzip -l "$out" | tail -1 | awk '{print $2}') files"
fi
git add -A
git -c user.name="EmotionalLeaves" -c user.email="EmotionalLeaves@users.noreply.github.com" commit -q \
  -m "$title" -m "$body" \
  -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01L2awDHqywCFf8nSyzR5hs2"
git push -q
echo "Released: $title"
