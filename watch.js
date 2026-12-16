// ATERNOS AFK WATCH — opencode ke jarvis_watch.py jaisa supervisor.
// Bot (afk.js) ko child process ki tarah chalata hai; crash/exit ho to 10s me
// dobara start karta hai. Duplicate nahi banata (watch.pid + bot lock port).
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

const DIR = __dirname;
const LOGS = path.join(DIR, 'logs');
const LOG = path.join(LOGS, 'watch.log');
const PID_FILE = path.join(DIR, 'watch.pid');
const BOT_LOCK = 33917;
const RESTART_MS = 10000;

try { fs.mkdirSync(LOGS, { recursive: true }); } catch (e) {}

function log(msg) {
  try {
    try {
      if (fs.statSync(LOG).size > 2 * 1024 * 1024) fs.renameSync(LOG, LOG + '.1');
    } catch (e) {}
    fs.appendFileSync(LOG, `[${new Date().toLocaleString('en-IN')}] ${msg}\n`, 'utf8');
  } catch (e) {}
}

function pidAlive(pid) {
  if (!pid || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return false;
  }
}

function readPid(p) {
  try {
    const v = Number(fs.readFileSync(p, 'utf8').trim());
    return Number.isFinite(v) ? v : 0;
  } catch (e) {
    return 0;
  }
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
    s.setTimeout(1200);
    s.on('connect', () => finish(true));
    s.on('error', () => finish(false));
    s.on('timeout', () => finish(false));
  });
}

// Cloud 24/7 chal raha hai to local bot nahi uthao (same naam pe kick loop hota hai).
if (fs.existsSync(path.join(DIR, 'cloud.lock'))) {
  log('cloud.lock mila — cloud bot chal raha hai, local bot start nahi karunga');
  process.exit(0);
}

// Ek hi watch chale.
const other = readPid(PID_FILE);
if (other && other !== process.pid && pidAlive(other)) {
  process.exit(0);
}
try { fs.writeFileSync(PID_FILE, String(process.pid), 'utf8'); } catch (e) {}
log(`watch up (pid ${process.pid})`);

let child = null;
let stopping = false;

function startBot(reason) {
  if (stopping) return;
  try {
    const out = fs.openSync(path.join(LOGS, 'bot.out.log'), 'a');
    const err = fs.openSync(path.join(LOGS, 'bot.err.log'), 'a');
    child = spawn(process.execPath, ['afk.js'], {
      cwd: DIR,
      windowsHide: true,
      stdio: ['ignore', out, err],
    });
    log(`afk.js started (pid ${child.pid})${reason ? ' — ' + reason : ''}`);
    child.on('exit', (code, signal) => {
      log(`afk.js exited (code ${code}${signal ? ', ' + signal : ''}) — ${RESTART_MS / 1000}s me restart`);
      child = null;
      if (stopping) return;
      setTimeout(() => startBot('auto-restart'), RESTART_MS);
    });
  } catch (e) {
    log(`start failed: ${e.message} — ${RESTART_MS / 1000}s me retry`);
    setTimeout(() => startBot('retry'), RESTART_MS);
  }
}

(async () => {
  // Agar bot pehle se chal raha hai (bat loop ya manual), usse chhedo mat.
  const up = await portOpen(BOT_LOCK);
  if (up) {
    log('bot already running (port 33917 up) — watch sirf monitor karega');
    // Port band hote hi start kar denge.
    setInterval(async () => {
      if (!child && !stopping && !(await portOpen(BOT_LOCK))) startBot('port down');
    }, RESTART_MS * 2);
  } else {
    startBot('initial');
  }
})();

function shutdown() {
  stopping = true;
  log('watch stopping');
  try { if (child) child.kill(); } catch (e) {}
  try { fs.unlinkSync(PID_FILE); } catch (e) {}
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
