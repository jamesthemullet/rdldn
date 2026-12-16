#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 skips the build, exit 1 runs it.
# Paths are relative to the Vercel project's root directory.

# Skip when nothing outside markdown changed in this project.
if git diff HEAD^ HEAD --quiet -- . ':(exclude)*.md'; then
  echo "Only markdown changed (or nothing in this project): skipping build."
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
