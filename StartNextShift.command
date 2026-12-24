#!/bin/bash
set -e
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null || ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major>24 || (major===24 && minor>=12) ? 0 : 1)'; then
  echo "Next Shift requires Node.js 24.12 or newer. Check your installation with node -v."
  echo "If you use a version manager, open Terminal in the NextShift-v2 folder and run node server/local.ts --open."
  exit 1
fi
if [ ! -f dist/index.html ] || [ ! -f dist/app.js ] || [ ! -f dist/app.css ]; then
  echo "The web interface needs to be built. Run npm ci and npm start from this folder."
  exit 1
fi
exec node server/local.ts --open
