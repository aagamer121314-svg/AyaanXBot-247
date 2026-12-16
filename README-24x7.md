# AyaanXBot â€” 24x7 AFK Bot (alag folder)

Ye folder **sirf bot** ke liye hai. Server ke admin/plugin scripts isme nahi hain.

## Folder me kya hai

- `afk.js` â€” main bot (chat AI, grind, mine, reconnect, rotation)
- `web.js` â€” supervisor + small web panel (`/healthz`, `http://127.0.0.1:8090`)
- `guard.js` + `watch.js` â€” bot crash ho to auto-restart watchdog
- `index.js` â€” panel-friendly launcher
- `farmer/afk.js` â€” XP farmer bot (optional)
- `.github/workflows/bot.yml` â€” GitHub Actions 24/7 runner (already configured)
- `start-local.bat` â€” PC par single bot start
- `start-hidden.vbs` â€” PC par bina window start
- `start-4-bots.ps1` â€” 4 bots ek saath
- `CLOUD-ENV.txt` â€” hosting panel ke environment variables
- `node_modules/` â€” ready dependencies (local run ke liye)

## 1) PC par test (sabse pehle)

1. Node.js 20+ install hona chahiye: https://nodejs.org
2. `install.bat` double-click karo (agar `node_modules` missing ho).
3. `start-local.bat` double-click karo.
4. Bot live server `lolsmpreunited.mcsh.gg:25565` par `AyaanXBot1` naam se aayega.
5. Panel chahiye to is folder me terminal khol ke: `npm start` â†’ http://127.0.0.1:8090

## 2) TRUE 24/7 ka matlab

Bot tabhi 24/7 chalega jab host 24/7 on ho. PC band/sleep hua to bot band. Isliye 3 options:

### A) GitHub Actions â€” free, bina card (already ready)
1. GitHub par **public** repo banao (e.g. `ayaanx-afk-bot`).
2. Is folder ka code upload karo â€” **node_modules mat upload karo** (`.gitignore` me hai).
3. Repo â†’ Settings â†’ Secrets and variables â†’ Actions â†’ New secret:
   - `GEMINI_API_KEY` = apni Gemini key (optional; na ho to bot rule-based reply karega)
4. Actions tab â†’ `afk-bot` â†’ **Run workflow** â†’ `max_minutes=340`.
5. Workflow khud chain karta rahega (har ~6h next run). Public repo hone se minutes free hain.
6. Band karna ho: Actions â†’ Cancel workflow + workflow disable.

> Note: GitHub Actions ko 24/7 game bot ke liye use karna GitHub ke CI/CD rules ke against ho sakta hai. Long-term ke liye VPS better hai.

### B) Oracle Cloud Always Free / koi VPS â€” best true 24/7
1. Ubuntu VPS banao (Oracle Always Free / any VPS).
2. Node 20 install:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```
3. Is folder ko VPS par upload karo (WinSCP/scp), phir:
   ```bash
   cd AyaanXBot
   npm ci
   sudo npm i -g pm2
   MC_HOST=lolsmpreunited.mcsh.gg MC_PORT=25565 MC_AUTH=offline MC_VERSION=1.21.11 \
   BOT_NAMES=AyaanXBot1 BOT_SLOT=1 pm2 start afk.js --name ayaanxbot
   pm2 save
   pm2 startup
   ```
4. `pm2 logs ayaanxbot` se check karo. VPS on rahega to bot 24/7.
5. 4 bots chahiye to `BOT_SLOT=1..4` ke saath 4 pm2 processes banao (RAM zyada lagegi).

### C) Windows PC always-on
1. `start-hidden.vbs` double-click karo (bot background me chalega).
2. Task Scheduler â†’ Create Task â†’ At log on â†’ Program: `wscript.exe` â†’ Arguments: `"C:\Users\aagam\OneDrive\Desktop\AyaanXBot\start-hidden.vbs"`.
3. PC ko sleep/off mat hone do; internet on rakho.
4. Ye true 24/7 nahi hai â€” PC band = bot band.

### D) Paid bot panel (SillyDev etc.)
1. `AyaanXBot-Cloud.zip` upload karo (Desktop par hai).
2. Panel ke Environment/Variables me `CLOUD-ENV.txt` ke values daalo:
   - `MC_HOST=lolsmpreunited.mcsh.gg`
   - `MC_PORT=25565`
   - `MC_AUTH=offline`
   - `MC_VERSION=1.21.11`
   - `BOT_NAMES=AyaanXBot1`
   - `BOT_SLOT=1`
   - `GEMINI_API_KEY=` (optional)
3. Start command: `npm start` (panel + supervisor) ya `node index.js` (seedha bot).
4. `MAX_RUNTIME_MIN` set **mat** karo â€” bot hamesha chalega.

## 3) Zaroori baatein

- **Ek hi naam se local + cloud dono mat chalao** â€” dono ek dusre ko kick karte rahenge. Ek jagah band karo.
- `GEMINI_API_KEY` kisi ko mat do; GitHub secret me rakho.
- `node_modules` GitHub/VPS par upload karne ki zaroorat nahi; `npm ci` install kar lega.
- Cloud chal raha ho aur local band rakhna ho to is folder me `cloud.lock` naam ki khali file bana do â€” `guard.js`/`watch.js` local bot nahi uthayenge.
- Bot ka data: `state.json`, `biomes.json`, `landmarks.json`, `seed.txt` â€” inhe backup rakho.

