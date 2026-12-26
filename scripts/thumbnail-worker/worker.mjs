// Digest thumbnail worker (A1, systemd user timer). One tick: take at most one order from `thumbnail_jobs`
// (through the daily-video-bot edge function), draw it with Higgsfield, post JPEGs back, exit.
//
// Higgsfield is used only through the Claude MCP connector (owner rule: the API balance is not topped up), so the
// drawing is a headless `claude -p` session. The session wrapper, brief and schemas are klient's (KLIENT_GEN_DIR).
//   node worker.mjs            one tick
//   node worker.mjs --dry-run  claim nothing, print what the config resolves to
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const E = process.env;
const cfg = {
  url: E.BOT_URL || 'https://db-portfolio.vitalii.no/functions/v1/daily-video-bot',
  token: E.THUMB_WORKER_TOKEN,
  gen: E.KLIENT_GEN_DIR || path.join(os.homedir(), 'Projects/klient/gen'),
  workdir: E.WORKDIR || path.join(os.homedir(), 'thumbnail-work'),
  model: E.GEN_MODEL || 'opus',
  imageModel: E.IMAGE_MODEL || 'gpt_image_2_6',
  quality: E.IMAGE_QUALITY || 'medium',
  resolution: E.IMAGE_RESOLUTION || '2k',
  costImage: Number(E.COST_IMAGE || 1.75),
  collects: 8,
  waitS: Number(E.WAIT_S || 60),
};
const log = (m) => console.log(`${new Date().toISOString()} ${m}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(action, body = {}) {
  const res = await fetch(`${cfg.url}?action=${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-worker-token': cfg.token },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(140_000),
  });
  if (res.status === 204) return null;
  const text = await res.text();
  if (!res.ok) throw new Error(`${action}: HTTP ${res.status} ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

class Fatal extends Error {} // do not retry: it would pay twice or fail the same way

async function draw(job, dir) {
  const { runClaude, loadBrief } = await import(path.join(cfg.gen, 'lib/session.mjs'));
  const session = (mode, input, opts) => runClaude({
    cwd: dir, mode, system: loadBrief(cfg.gen, mode), model: cfg.model,
    prompt: `PHASE INPUT\n\`\`\`json\n${JSON.stringify(input)}\n\`\`\`\n`,
    schema: JSON.parse(fs.readFileSync(path.join(cfg.gen, `phase-${mode}.schema.json`), 'utf8')),
    logFile: path.join(dir, 'session.log'), ...opts,
  });

  // Ids already paid for: from the DB, or from the local copy if the DB write was lost.
  const idsFile = path.join(dir, 'submitted.json');
  let sent = job.items.filter((i) => i.hf_job_id).map((i) => ({ index: i.index, job_id: i.hf_job_id }));
  if (!sent.length && fs.existsSync(idsFile)) sent = JSON.parse(fs.readFileSync(idsFile, 'utf8'));
  let before = null;

  if (!sent.length) {
    const requests = job.items.map((i) => ({
      index: i.index, key: i.style,
      params: {
        model: cfg.imageModel, prompt: i.prompt, aspect_ratio: '16:9', quality: cfg.quality, resolution: cfg.resolution,
        output_format: 'png', use_unlim: false,
      },
    }));
    const input = {
      phase: 'thumbnail', checkBalance: true, requiredBalance: Math.ceil(cfg.costImage * requests.length),
      uploads: [], knownMedia: {}, generate: { tool: 'generate_image_batch', requests },
    };
    let why = 'nothing submitted';
    try {
      const { structured } = await session('submit', input, { tools: ['balance', 'generate_image_batch'], maxTurns: 6, timeoutMs: 8 * 60_000 });
      before = structured.balanceBefore;
      sent = structured.jobs.filter((j) => j.job_id).map((j) => ({ index: j.index, job_id: j.job_id }));
      why = structured.stoppedReason || structured.jobs.map((j) => j.error).filter(Boolean).join('; ') || why;
    } catch (e) {
      sent = (e.submitted || []).map((j) => ({ index: j.index, job_id: j.job_id }));
      // A session cut in the middle may have ordered pictures we cannot see: never order again blindly.
      if (!sent.length && /timeout|max turns/i.test(e.message)) throw new Fatal(e.message);
      why = e.message;
    }
    if (!sent.length) throw /balance|billing|credit/i.test(why) ? new Fatal(why) : new Error(why);
    fs.writeFileSync(idsFile, JSON.stringify(sent));
    await api('thumb_submitted', { id: job.id, jobs: sent });
    log(`submitted ${sent.length}: ${sent.map((s) => s.job_id).join(' ')}`);
  }

  const done = new Map();
  let after = null;
  for (let n = 0; n < cfg.collects && done.size < sent.length; n++) {
    await sleep(cfg.waitS * 1000);
    const pending = sent.filter((s) => !done.has(s.job_id));
    try {
      const { structured } = await session('collect', { phase: 'thumbnail:collect', jobs: pending, readBalance: true }, { maxTurns: 7, timeoutMs: 4 * 60_000 });
      for (const j of structured.jobs) {
        if (pending.some((p) => p.job_id === j.job_id) && /^(completed|failed|nsfw|ip_detected|cancelled)$/.test(j.status)) done.set(j.job_id, j);
      }
      after = structured.balanceAfter ?? after;
    } catch (e) { log(`collect ${n + 1} failed: ${e.message}`); }
  }
  // Still running: a retry finds the saved ids and only collects.
  if (!done.size) throw new Error('Higgsfield is still drawing');

  const images = [];
  const errors = [];
  for (const s of sent) {
    const j = done.get(s.job_id);
    if (j?.status !== 'completed' || !j.url) { errors.push(j?.error || j?.status || 'still running'); continue; }
    const res = await fetch(j.url, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) { errors.push(`download HTTP ${res.status}`); continue; }
    const png = path.join(dir, `${s.index}.png`);
    const jpg = path.join(dir, `${s.index}.jpg`);
    fs.writeFileSync(png, Buffer.from(await res.arrayBuffer()));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-vf', 'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720', '-map_metadata', '-1', '-frames:v', '1', '-q:v', '3', jpg]);
    images.push({ index: s.index, base64: fs.readFileSync(jpg).toString('base64') });
  }
  if (!images.length) throw new Fatal(errors.join('; '));
  return { images, credits: before != null && after != null ? Math.round((before - after) * 100) / 100 : null };
}

async function main() {
  if (process.argv.includes('--dry-run')) { console.log({ ...cfg, token: cfg.token ? 'set' : 'MISSING' }); return; }
  if (!cfg.token) throw new Error('THUMB_WORKER_TOKEN is not set');
  // klient bills a firm by the difference of the same Higgsfield balance: never draw while it is working.
  const klient = spawnSync('systemctl', ['--user', 'is-active', 'klient-gen.service'], { encoding: 'utf8' }).stdout.trim();
  if (klient === 'activating' || klient === 'active') return log('klient-gen is working, skipped');

  const job = await api('thumb_next');
  if (!job) return;
  const dir = path.join(cfg.workdir, job.id);
  fs.mkdirSync(dir, { recursive: true });
  log(`job ${job.id} ${job.target_date} ${job.kind}, attempt ${job.attempts}`);
  try {
    const out = await draw(job, dir);
    const res = await api('thumb_result', { id: job.id, ...out });
    log(`delivered ${out.images.length} image(s), ${out.credits ?? '?'} credits → ${JSON.stringify(res)}`);
  } catch (e) {
    log(`failed: ${e.message}`);
    await api('thumb_fail', { id: job.id, error: e.message, retry: !(e instanceof Fatal) });
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
