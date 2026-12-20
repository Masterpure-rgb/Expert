#!/usr/bin/env bash
# Expert platformasini Contabo serveriga örnatiş. Qayta işga tuşirsa ham zarar qilmaydi.
# Mavjud saytlarga tegmaydi: faqat /opt/expert papkasi, bitta konteyner (expert-app) va Caddy'ning sites/ papkasiga bitta fayl.
set -euo pipefail
DOMAIN="${DOMAIN:-expert.3davr.uz}"
REPO="${REPO:-https://github.com/Masterpure-rgb/expert}"
CADDY="${CADDY:-davr-caddy}"
SITES="${SITES:-/opt/3davr/deploy/contabo/sites}"
ROOT=/opt/expert
[ "$(id -u)" = 0 ] || { echo "root sifatida işga tuşiring"; exit 1; }
command -v docker >/dev/null || { echo "Docker topilmadi"; exit 1; }
command -v git >/dev/null || apt-get install -y git >/dev/null
docker inspect "$CADDY" >/dev/null 2>&1 || { echo "Caddy konteyneri ($CADDY) topilmadi"; exit 1; }
[ -d "$SITES" ] || { echo "Caddy sites papkasi topilmadi: $SITES"; exit 1; }
NET="$(docker inspect "$CADDY" --format '{{range $k,$v := .NetworkSettings.Networks}}{{$k}}{{"\n"}}{{end}}' | head -1)"

mkdir -p "$ROOT/data/content" "$ROOT/data/backup"
if [ -d "$ROOT/repo/.git" ]; then git -C "$ROOT/repo" fetch -q --depth 1 origin main && git -C "$ROOT/repo" reset -q --hard origin/main
else git clone -q --depth 1 --branch main "$REPO" "$ROOT/repo"; fi
chown -R 1000:1000 "$ROOT/data"

if [ ! -f "$ROOT/.env" ]; then
  cat > "$ROOT/.env" <<EOF
# Expert platformasi sozlamalari. Özgartirgandan söng:  bash /opt/expert/restart.sh
SITE_URL=https://$DOMAIN
# Boşqaruv paneliga kira oladiganlar (vergul bilan). Aynan şu Gmail bilan kirgan odam admin böladi.
ADMIN_EMAILS=${ADMIN_EMAILS:-}
ADMIN_PHONES=${ADMIN_PHONES:-}
# Google orqali kiriş: Google Cloud → Credentials → OAuth client ID (Web). README'da qadamlari bor.
GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID:-}
# Telefon kodi (ixtiyoriy): Telegram Gateway tokeni yoki Eskiz hisobi
TELEGRAM_GATEWAY_TOKEN=
ESKIZ_EMAIL=
ESKIZ_PASSWORD=
MAX_DEVICES=2
EOF
  chmod 600 "$ROOT/.env"
fi
printf 'CADDY_NETWORK=%s\n' "$NET" > "$ROOT/compose.env"
# .env özgarganda konteyner qayta yaratilişi kerak (oddiy "docker restart" yangi sozlamani öqimaydi)
cat > "$ROOT/restart.sh" <<EOF
#!/usr/bin/env bash
docker compose --env-file $ROOT/compose.env -p expert -f $ROOT/repo/platforma/deploy/docker-compose.yml up -d --force-recreate && sleep 3 && docker logs --tail 1 expert-app
EOF
chmod +x "$ROOT/restart.sh"

# pullik boblar arxivi /opt/expert ga köçirilgan bölsa — oçiladi
for z in "$ROOT"/*.zip; do [ -f "$z" ] || continue
  python3 - "$z" "$ROOT/data/content" <<'PY'
import sys, zipfile, os
z = zipfile.ZipFile(sys.argv[1]); out = sys.argv[2]; n = 0
for i in z.infolist():
    p = i.filename.split('/', 1)[1] if '/' in i.filename else ''
    if not p or i.is_dir() or '..' in p or p.startswith('/'): continue
    d = os.path.join(out, p); os.makedirs(os.path.dirname(d), exist_ok=True)
    open(d, 'wb').write(z.read(i)); n += 1
print('pullik kontent:', n, 'ta fayl')
PY
  chown -R 1000:1000 "$ROOT/data/content"; mv "$z" "$ROOT/data/backup/"
done

# pullik video darslar: hali yuklanmagan bölsa, GitHub'dagi video-darslar tarmoğidan bir marta olib kelinadi
if [ ! -d "$ROOT/data/video/2-dars" ] && [ "${SKIP_VIDEO:-}" != 1 ]; then
  T="$(mktemp -d)"; echo "video darslar yuklanmoqda (700 MB atrofida, bir neça daqiqa)..."
  if git clone -q --depth 1 --branch video-darslar --filter=blob:none --sparse "$REPO" "$T/v" 2>/dev/null && git -C "$T/v" sparse-checkout set video >/dev/null 2>&1 && [ -d "$T/v/video" ]; then
    mkdir -p "$ROOT/data/video"; cp -r "$T/v/video/." "$ROOT/data/video/"; rm -rf "$ROOT/data/video/reklama"
    chown -R 1000:1000 "$ROOT/data/video"; echo "video: $(find "$ROOT/data/video" -name '*.mp4' | wc -l) ta fayl"
  else echo "video darslar topilmadi (video-darslar tarmoği yöq) — ötkazib yuborildi"; fi
  rm -rf "$T"
fi

docker compose --env-file "$ROOT/compose.env" -p expert -f "$ROOT/repo/platforma/deploy/docker-compose.yml" up -d --force-recreate
sed "s/__DOMAIN__/$DOMAIN/" "$ROOT/repo/platforma/deploy/expert.caddy" > "$SITES/expert.caddy"
if docker exec "$CADDY" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
  docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
else rm -f "$SITES/expert.caddy"; echo "Caddy sozlamasi tekşiruvdan ötmadi — fayl olib taşlandi, mavjud saytlar özgarmadi"; exit 1; fi

# avtomatik yangilaniş (har 2 daqiqada GitHub'ni tekşiradi) va kunlik zaxira nusxa
install -m 755 "$ROOT/repo/platforma/deploy/update.sh" "$ROOT/update.sh"
cat > /etc/systemd/system/expert-update.service <<EOF
[Unit]
Description=Expert platformasi: GitHub'dan yangilaş
[Service]
Type=oneshot
ExecStart=$ROOT/update.sh
EOF
cat > /etc/systemd/system/expert-update.timer <<EOF
[Unit]
Description=Expert platformasi: yangilanişni tekşiriş
[Timer]
OnBootSec=2min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
EOF
cat > /etc/systemd/system/expert-backup.service <<EOF
[Unit]
Description=Expert platformasi: baza zaxira nusxasi
[Service]
Type=oneshot
ExecStart=$ROOT/update.sh backup
EOF
cat > /etc/systemd/system/expert-backup.timer <<EOF
[Unit]
Description=Expert platformasi: kunlik zaxira
[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload; systemctl enable -q --now expert-update.timer expert-backup.timer

sleep 3
echo; docker ps --filter name=expert-app --format '{{.Names}}: {{.Status}}'
docker logs --tail 3 expert-app 2>&1 | tail -1
echo "Tayyor: https://$DOMAIN   Sozlamalar: $ROOT/.env   (özgartirgaç: bash /opt/expert/restart.sh)"
