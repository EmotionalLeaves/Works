#!/usr/bin/env bash
# Build both copies and run every check there is, in one command.
#
# This exists because there were eight commands to remember and I once released with a
# failing one, having run them as a chain that a stray newline broke. One command, one
# exit code: if this passes, everything passes.
#
# Usage: scripts/check-all.sh
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n\033[1m%s\033[0m\n' "$*"; }

step "Building"
node src/build.mjs
# The link-preview card is drawn from the built home page, so it has to be made after the
# build and then built in. It used to be a "run it after a design change" script, which is
# exactly how it ended up showing a knife the site had stopped using.
node scripts/og.mjs
node src/build.mjs
OFFLINE=1 node src/build.mjs
node scripts/pdfs.mjs dist
node scripts/pdfs.mjs dist-offline

step "Checking"
node scripts/check.mjs dist
node scripts/check.mjs dist-offline
node scripts/check-knife.mjs
node scripts/check-backend.mjs
node scripts/check-qr.mjs
node scripts/check-jsonld.mjs dist
node scripts/check-jsonld.mjs dist-offline
node scripts/check-settings.mjs
node scripts/check-graphics.mjs
node scripts/check-flow.mjs
# The same behavioural checks in the other two engines, when their browsers are installed.
# CI only installs Chromium, so this is a bonus locally rather than a requirement; a
# difference between engines is otherwise invisible until somebody reports it.
for eng in webkit firefox; do
  if ENGINE="$eng" node scripts/check-flow.mjs 2>/tmp/flow-$eng.err; then :; else
    if grep -qi "executable doesn't exist\|please run the following command" /tmp/flow-$eng.err; then
      echo "SKIPPED: $eng is not installed (npx playwright install $eng)"
    else
      cat /tmp/flow-$eng.err >&2; exit 1
    fi
  fi
done

# axe-core is not a dependency of this project; AXE points at an axe.min.js. Without one
# the accessibility pass is skipped loudly rather than silently, so nobody reads a clean
# run as meaning it was checked.
AXE_PATH="${AXE:-/tmp/axe/node_modules/axe-core/axe.min.js}"
if [ -f "$AXE_PATH" ]; then
  AXE="$AXE_PATH" node scripts/check-a11y.mjs dist
else
  echo "SKIPPED: accessibility. No axe-core at $AXE_PATH — set AXE, or fetch it:"
  echo "  curl -fsSL https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -o /tmp/axe.min.js"
fi

npx --yes html-validate@9 "dist/**/*.html"
echo "HTML is valid"

printf '\n\033[1mEverything passed.\033[0m\n'
