# Expert platformasi — Contabo serverida

Sayt: `https://expert.3davr.uz`. Server: Ubuntu 24.04, Docker. 80/443 portlarni mavjud Caddy (`davr-caddy`) uşlaydi;
platforma `expert-app` konteynerida işlaydi va Caddy'ga `sites/expert.caddy` fayli orqali ulanadi.

| Narsa | Joyi |
|---|---|
| Kod (GitHub nusxasi) | `/opt/expert/repo` |
| Sozlamalar (maxfiy) | `/opt/expert/.env` |
| Baza | `/opt/expert/data/expert.db` |
| Pullik boblar | `/opt/expert/data/content/<kitob>/NN.html`, `img/` |
| Zaxira nusxalar (14 kun) | `/opt/expert/data/backup/` |

## Örnatiş

```bash
curl -fsSL https://raw.githubusercontent.com/Masterpure-rgb/expert/main/platforma/deploy/install.sh -o /root/expert-install.sh
ADMIN_EMAILS=siz@gmail.com bash /root/expert-install.sh
```

## Google orqali kiriş

1. console.cloud.google.com → yangi loyiha → «APIs & Services» → «OAuth consent screen»: External, ilova nomi, poçta; «Publish app».
2. «Credentials» → «Create credentials» → «OAuth client ID» → Web application.
3. «Authorized JavaScript origins»: `https://expert.3davr.uz`. Redirect URI kerak emas.
4. Çiqqan Client ID ni (`…apps.googleusercontent.com`) `/opt/expert/.env` dagi `GOOGLE_CLIENT_ID=` ga yozing va `bash /opt/expert/restart.sh`.

Client ID maxfiy emas. «Client secret» işlatilmaydi — uni hech qayerga yozmang.

## Pullik boblarni yuklaş

Kompyuterdan: `scp Platforma_pullik_matnlar_yopiq.zip root@SERVER:/opt/expert/` — söng serverda `bash /root/expert-install.sh` ni qayta işga tuşiring.

## Video darslarni yuklaş

Saytda: Boşqaruv paneli → Videolar → «Fayllarni tanlaş». Fayl nomida dars va qism raqami bölsa (`6-dars_1-qism_….mp4`, `6-dars_1-qism.vtt`), öz joyini özi topadi. Uzilib qolsa, «Qayta uriniş» qolgan joyidan davom etadi.
Fayllar `/opt/expert/data/video/` da turadi. «Papkaga yozib bölmadi» desa: `chown -R 1000:1000 /opt/expert/data/video`.

## Tölov sörovi haqida Telegram xabari (ixtiyoriy)

1. Telegramda @BotFather → `/newbot` → bot tokenini oling; yangi botga öz hisobingizdan bitta xabar yozing.
2. Chat ID ni biliş: serverda `curl -s https://api.telegram.org/bot<TOKEN>/getUpdates` → `"chat":{"id":…}`.
3. `/opt/expert/.env` ga qöşing: `TELEGRAM_BOT_TOKEN=…` va `TELEGRAM_CHAT_ID=…`, söng `bash /opt/expert/restart.sh`. Tekşiriş: Boşqaruv paneli → Sozlamalar → «Sinab köriş».

Tokenni hech kimga yubormang va GitHubʼga yozmang.

## Kundalik

- Yangilaniş avtomatik: GitHub'ga yuklangan özgariş 2 daqiqa içida saytda. Holati: `systemctl status expert-update.timer`, `journalctl -u expert-update -n 20`.
- Jurnal: `docker logs --tail 50 expert-app`.
- Admin qöşiş: `.env` → `ADMIN_EMAILS=a@gmail.com,b@gmail.com` → `bash /opt/expert/restart.sh`.
- Olib taşlaş: `docker rm -f expert-app; rm /opt/3davr/deploy/contabo/sites/expert.caddy; docker exec davr-caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; systemctl disable --now expert-update.timer expert-backup.timer`.
