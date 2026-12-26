#!/usr/bin/env bash
# Works out whether a change touches the game, the rest of the site, or both, so CI can run only the
# tests that matter. They don't share any code. Takes the same arguments as git diff.
set -euo pipefail

game=false
site=false
changed=$(git diff --name-only --no-renames "$@")
while IFS= read -r file; do
  case "$file" in
    "" | docs/* | .claude/*) ;;
    src/games/* | src/pages/games/lord-gravy.astro | tests/e2e/lord-gravy.spec.ts) game=true ;;
    # Runs for every page, the game's included.
    .github/* | src/middleware*) game=true; site=true ;;
    */*) site=true ;;
    *.md) ;;
    # Dependencies and settings, which could break either.
    *) game=true; site=true ;;
  esac
done <<< "$changed"

echo "Game tests: $game. Site tests: $site." >&2
echo "game=$game"
echo "site=$site"
