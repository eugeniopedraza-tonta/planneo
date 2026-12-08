#!/usr/bin/env bash
# Sigue el deploy de Vercel de un commit usando la API de GitHub (Vercel reporta ahí sus deploys).
# Uso: watch-deploy.sh <sha>
# Última línea: READY <url> | FAILED <estado> <log_url> | NOT_STARTED | TIMEOUT <id>
set -u
sha="$1"
repo=$(gh repo view --json nameWithOwner -q .nameWithOwner)
start=$SECONDS
dep=""
while [ $((SECONDS - start)) -lt 1200 ]; do
  if [ -z "$dep" ]; then
    dep=$(gh api "repos/$repo/deployments?sha=$sha&per_page=10" --jq '[.[] | select(.environment == "Production")][0].id // empty' 2>/dev/null)
    if [ -z "$dep" ] && [ $((SECONDS - start)) -gt 300 ]; then echo "NOT_STARTED"; exit 3; fi
  fi
  if [ -n "$dep" ]; then
    line=$(gh api "repos/$repo/deployments/$dep/statuses?per_page=1" --jq '.[0] | "\(.state) \(.environment_url // "-") \(.log_url // .target_url // "-")"' 2>/dev/null)
    state=${line%% *}
    case "$state" in
      success) echo "READY $(echo "$line" | cut -d' ' -f2)"; exit 0 ;;
      failure|error) echo "FAILED $state $(echo "$line" | cut -d' ' -f3)"; exit 1 ;;
      *) echo "... Vercel: ${state:-en cola} ($((SECONDS - start))s)" ;;
    esac
  else
    echo "... esperando que Vercel tome el commit ($((SECONDS - start))s)"
  fi
  sleep 15
done
echo "TIMEOUT $dep"; exit 2
