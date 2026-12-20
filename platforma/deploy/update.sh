#!/usr/bin/env bash
# Expert platformasi: GitHub'dagi özgarişlarni olib keladi (systemd timer har 2 daqiqada çaqiradi).
# Sayt fayllari darhol yangilanadi; server kodi (backend/, deploy/) özgargan bölsa, konteyner qayta işga tuşadi.
set -euo pipefail
ROOT=/opt/expert; R="$ROOT/repo"
if [ "${1:-}" = backup ]; then
  f="/data/backup/expert-$(date +%F).db"
  docker exec expert-app node --disable-warning=ExperimentalWarning -e "const{DatabaseSync}=require('node:sqlite');const fs=require('fs');try{fs.unlinkSync('$f')}catch{};new DatabaseSync('/data/expert.db').exec(\"VACUUM INTO '$f'\")"
  ls -1t "$ROOT"/data/backup/expert-*.db 2>/dev/null | tail -n +15 | xargs -r rm -f
  exit 0
fi
git -C "$R" fetch -q --depth 1 origin main
old="$(git -C "$R" rev-parse HEAD)"; new="$(git -C "$R" rev-parse origin/main)"
[ "$old" = "$new" ] && exit 0
changed="$(git -C "$R" diff --name-only "$old" "$new" 2>/dev/null || echo platforma/backend/x)"
git -C "$R" reset -q --hard origin/main
if echo "$changed" | grep -qE '^platforma/(backend|deploy)/'; then
  install -m 755 "$R/platforma/deploy/update.sh" "$ROOT/update.sh.new" && mv "$ROOT/update.sh.new" "$ROOT/update.sh"
  docker compose --env-file "$ROOT/compose.env" -p expert -f "$R/platforma/deploy/docker-compose.yml" up -d --force-recreate
fi
echo "yangilandi: ${new:0:7}"
