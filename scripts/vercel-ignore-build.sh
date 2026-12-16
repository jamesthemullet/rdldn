#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips the build, exit 1 runs it.
# Paths are relative to the Vercel project's root directory.

# Skip when nothing that affects the built site changed in this project:
# docs, Renovate/CI config, lint config, and tests (CI runs those on GitHub).
if git diff HEAD^ HEAD --quiet -- . \
  ':(exclude,glob)**/*.md' \
  ':(exclude,glob)**/renovate.json' \
  ':(exclude,glob).github/**' \
  ':(exclude,glob)**/*.test.*' \
  ':(exclude,glob)**/*.spec.*' \
  ':(exclude,glob)**/__tests__/**' \
  ':(exclude,glob)**/__mocks__/**' \
  ':(exclude,glob)**/e2e/**' \
  ':(exclude,glob)**/jest.config.*' \
  ':(exclude,glob)**/jest.setup.*' \
  ':(exclude,glob)**/vitest.config.*' \
  ':(exclude,glob)**/playwright.config.*' \
  ':(exclude,glob)**/biome.json' \
  ':(exclude,glob)**/knip.json'; then
  echo "Only docs, config or tests changed (or nothing in this project): skipping build."
  exit 0
fi

# On preview branches, skip catch-up merges of main: main already built that code.
if [ "${VERCEL_ENV:-}" != "production" ]; then
  case "$(git log -1 --pretty=%s)" in
    "Merge branch 'main' into "*)
      echo "Catch-up merge from main: skipping preview build."
      exit 0
      ;;
  esac
fi

echo "Building."
exit 1
