// AternosAFK GUARD — opencode/jarvis_guard jaisa 24/7 watchdog (zero dependency).
// Bot (afk.js) ya panel (web.js) band ho jaye to 20s ke andar dobara start karta hai.
// Duplicate nahi banata: port check karta hai (bot = 33917, panel = 8090).
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

const DIR = __dirname;
const LOGS = path.join(DIR, 'logs');
const LOG = path.join(LOGS, 'guard.log');
const PID_FILE = path.join(DIR, 'guard.pid');
const BOT_LOCK = 33917;
const PANEL_PORT = Number(process.env.PORT) || 8090;
const CHECK_MS = 20000;

try { fs.mkdirSync(LOGS, { recursive: true }); } catch (e) {}

function log(msg) {
  try {
    try {
      if (fs.statSync(LOG).size > 2 * 1024 * 1024) fs.renameSync(LOG, LOG + '.1');
    } catch (e) {}
    fs.appendFileSync(LOG, `[${new Date().toLocaleString('en-IN')}] ${msg}\n`, 'utf8');
  } catch (e) {}
}

function portOpen(port) {
  return new Promise((resolve) => {
    const s = net.connect({ host: '127.0.0.1', port });
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      try { s.destroy(); } catch (e) {}
      resolve(ok);
    };
    s.setTimeout(1500);
    s.on('connect', () => finish(true));
    s.on('error', () => finish(false));
    s.on('timeout', () => finish(false));
  });
}

function start(name, args) {
  try {
    const out = fs.openSync(path.join(LOGS, `${name}.out.log`), 'a');
    const err = fs.openSync(path.join(LOGS, `${name}.err.log`), 'a');
    const child = spawn(process.execPath, args, {
      cwd: DIR,
      detached: true,
      windowsHide: true,
      stdio: ['ignore', out, err],
    });
    child.unref();
    log(`started ${args.join(' ')} (pid ${child.pid})`);
    return child.pid;
  } catch (e) {
    log(`start ${args.join(' ')} failed: ${e.message}`);
    return 0;
  }
}

// Ek hi guard chale (duplicate guard khud ko hi multi-start na kare).
function alreadyRunning() {
  try {
    const pid = Number(fs.readFileSync(PID_FILE, 'utf8').trim());
    if (pid > 0) {
      process.kill(pid, 0);
      return pid !== process.pid;
    }
  } catch (e) {}
  return false;
}

// opencode pattern: guard -> watch -> bot. Guard watch ko zinda rakhta hai,
// watch bot ko restart karta hai. Bot port band aur watch bhi dead ho to watch start.
function watchAlive() {
  try {
    const pid = Number(fs.readFileSync(path.join(DIR, 'watch.pid'), 'utf8').trim());
    if (pid > 0) {
      process.kill(pid, 0);
      return true;
    }
  } catch (e) {}
  return false;
}

async function tick() {
  const [botUp, panelUp] = await Promise.all([portOpen(BOT_LOCK), portOpen(PANEL_PORT)]);
  if (!watchAlive()) start('guard-watch', ['watch.js']); // watch khud decide karta hai (monitor vs start)
  if (!panelUp) start('guard-panel', ['web.js']);
}

// Cloud 24/7 chal raha hai (cloud.lock) to local bot/panel nahi uthate — warna
// same naam (XpFarmer) pe dono ek dusre ko kick karte rehte hain.
if (fs.existsSync(path.join(DIR, 'cloud.lock'))) {
  log('cloud.lock mila — cloud bot chal raha hai, local chain start nahi karunga');
  process.exit(0);
}

if (alreadyRunning()) {
  process.exit(0);
}
try { fs.writeFileSync(PID_FILE, String(process.pid), 'utf8'); } catch (e) {}
log(`guard up (pid ${process.pid}), har ${CHECK_MS / 1000}s check`);
tick().catch((e) => log(`tick error: ${e.message}`));
setInterval(() => { tick().catch((e) => log(`tick error: ${e.message}`)); }, CHECK_MS);
