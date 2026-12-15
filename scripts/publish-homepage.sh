#!/usr/bin/env bash
# Copy this homepage project into the portfolio repo's homepage/ folder, commit and push.
# usage: scripts/publish-homepage.sh "What changed"
# REPO defaults to ~/portfolio-case-studies (local clone; origin = UXsiddha/shailjasPortfolio, upstream = HelljaShailja/portfolio-case-studies).
set -euo pipefail
MSG="${1:?commit message required, e.g. scripts/publish-homepage.sh \"Make the tea smaller\"}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
REPO="${REPO:-$HOME/portfolio-case-studies}"
git -C "$REPO" pull --ff-only
rsync -a --delete --exclude node_modules --exclude dist --exclude .vercel --exclude .DS_Store "$SRC/" "$REPO/homepage/"
git -C "$REPO" add homepage
if git -C "$REPO" diff --cached --quiet; then echo "No changes to publish."; exit 0; fi
git -C "$REPO" commit -m "Homepage: $MSG" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git -C "$REPO" push
