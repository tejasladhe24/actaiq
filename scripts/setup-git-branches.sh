#!/usr/bin/env bash
# Create the four environment branches from the current HEAD.
# Run once after the first commit on main (or master).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

current="$(git branch --show-current)"

ensure_branch() {
  local name="$1"
  if git show-ref --verify --quiet "refs/heads/${name}"; then
    echo "✓ branch ${name} already exists"
  else
    git branch "${name}"
    echo "✓ created branch ${name}"
  fi
}

# Prefer renaming master → main if this is a fresh repo still on master.
if [[ "${current}" == "master" ]] && ! git show-ref --verify --quiet refs/heads/main; then
  git branch -m main
  current="main"
  echo "✓ renamed master → main"
fi

if [[ "${current}" != "main" ]]; then
  echo "Checkout main (or create it) before running this script. Current: ${current}"
  exit 1
fi

ensure_branch staging
ensure_branch qa
ensure_branch dev

echo
echo "Branches:"
git branch --list main staging qa dev
echo
echo "Next:"
echo "  git push -u origin main staging qa dev"
echo "  (after creating the GitHub repo and adding the remote)"
