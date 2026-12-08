#!/bin/sh
# Publishes the site to GitHub Pages (the gh-pages branch). DRY=1 builds and shows the changes without pushing.
set -eu
cd "$(dirname "$0")/.."
npm run build
git fetch -q origin gh-pages
# the DMG is too big for git, so keep the live latest.json, which points at the GitHub release
rm -f dist/downloads/*.dmg
git show origin/gh-pages:downloads/latest.json > dist/downloads/latest.json
touch dist/.nojekyll

tmp=$(mktemp -d)
trap 'git worktree remove --force "$tmp/pages"; rmdir "$tmp"' EXIT
git worktree add -q --detach "$tmp/pages" origin/gh-pages
git -C "$tmp/pages" rm -rqf .
cp -R dist/. "$tmp/pages/"
git -C "$tmp/pages" add -A
if [ -n "${DRY:-}" ]; then
  git -C "$tmp/pages" diff --cached --stat | tail -4
  echo "Dry run: nothing published."
  exit 0
fi
git -C "$tmp/pages" commit -qm "Deploy Anti website ($(git rev-parse --short HEAD))"
git -C "$tmp/pages" push origin HEAD:gh-pages
