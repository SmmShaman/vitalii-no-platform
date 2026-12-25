#!/usr/bin/env python3
"""Nightly feature-clip factory.

Makes THREE voice-synced clips a night while the owner sleeps, publishes them
itself, and reports afterwards. Owner decision 2026-09-03: three a night even
though only two a day are posted, so the ~240-clip backlog burns down instead
of merely keeping pace.

Division of labour, and why:
  - The HOST (this script) does everything that needs a credential or a codec:
    the database, git, the GitHub dispatch, edge-tts, Telegram. It has all of
    them; the agent container has git and curl and nothing else.
  - The AGENT (nanoclaw, group vitalii-no, which mounts exactly this repo)
    does the two things only a model can do: write the narration, and write
    the composition. It touches files and nothing else.
  - GITHUB renders. Nobody's PC is involved.

Two waves, because a clip cannot be drawn until its narration has been timed:
  wave A  agent writes beats-<id>.json for the three features   (cheap)
  host    measures each with edge-tts, commits the timing
  wave B  agent writes the compositions against those windows   (expensive)
  host    commits, dispatches three renders with upload=true, reports

SCENE KIT (owner 2026-12-25): the wave B agent writes content only
(shots/<id>.scene.json); scene-kit.tsx places it and the host generates the
composition. Every render is judged by tools/audit-layout.cjs.

Run by feature-factory.timer. Safe to run by hand: it takes a lock and it
refuses to start when the shelf is already deep. `--plan` prints tonight's
picks and the verified URLs and exits without waking anyone.

EPISODES (owner 2026-12-25): "first the scenario, then the picture; every
feature is one episode of a big series". A new clip starts with wave S
(story-<id>.json, checked by tools/check-story.cjs and by a script editor in a
fresh conversation); the narration is taken FROM the scenario, and wave B stages
it as acts of people and things (shots/<id>.stage.json, stage-kit.tsx). A silent
viewer must be able to retell the clip without sound before anyone else sees it.
`--story=a,b,c` writes scenarios only. Prompts descend from explainer-video/prompts.

LIVE UI (owner rule 2026-09-06): a UI beat plays a recording of the real
product, not a drawn mockup. The agent writes shots/<id>.json next to the
composition; the GitHub runner records those pages before rendering. A feature
is "done in the new style" exactly when its shots file exists. Each night:
N_NEW features that have never been voiced (new material for the publisher)
plus N_REDO already-voiced ones re-shot in the new style — the narration is
kept, only the picture is rewritten.
"""
import collections, glob, json, os, random, re, shlex, sqlite3, subprocess, sys, time
from datetime import datetime, timezone

REPO = "/home/stuar/Projects/vitalii_claude-code-in-browser"
RVID = f"{REPO}/scripts/remotion-video"
VO_DIR = f"{RVID}/vo-scripts/feature-vo"
INBOUND = ("/home/stuar/nanoclaw-v2/data/v2-sessions/ag-1784275709437-x6pw1l/"
           "sess-1784275709448-5fynqb/inbound.db")
MARKER_DIR = f"{RVID}/out/factory"
# The agent sees the same repo through its own mount. Every path handed to it
# must be in ITS namespace: a host path silently does nothing, which is exactly
# how the first wake test "succeeded" while writing no file.
CONTAINER_REPO = "/workspace/extra/vitalii-no"
CONTAINER_RVID = f"{CONTAINER_REPO}/scripts/remotion-video"


def to_container(host_path):
    return host_path.replace(REPO, CONTAINER_REPO, 1)
LOCK = "/run/feature-factory.lock"
LOG = "/root/feature-demos/factory.log"

N_CLIPS = 3
# Of the three: how many brand-new features (narration + picture) and how many
# re-shoots of already-voiced clips (picture only, narration kept). Two new a
# night keeps the runway level against two posts a day; the third slot burns
# down the old-style backlog. When nothing new is left, all three are re-shoots.
N_NEW = 2
N_REDO = 1
REDO_MIN_RUNWAY = 8   # below this every slot goes to new material
SHOTS_DIR = f"{RVID}/src/compositions/feature-demos/shots"
SITE = "https://vitalii.no"
# Circuit breaker, not a throttle. Three a night against two a day is a
# deliberate surplus; this only stops a runaway if publishing ever halts.
RUNWAY_CEILING = 60
WAVE_B_TIMEOUT = 75 * 60            # wave C (all features in one task)
WAVE_B_FEATURE_TIMEOUT = 45 * 60    # wave B, one feature per task

ARCHETYPES = ["0 split-duel", "1 timeline", "2 zoom-in", "3 card-deck",
              "4 flow-map", "5 ledger", "6 sidebar", "7 hero-number"]
MOODS = ["dawn", "sand", "slate", "mint", "violet"]
# 2026-12-25: a new clip is drawn by the scene kit, not by hand-placed boxes.
LAYOUTS = ["band", "rail", "hero", "railRight"]


def log(msg):
    line = f"{datetime.now(timezone.utc).isoformat(timespec='seconds')} {msg}"
    # systemd already appends stdout to LOG (StandardOutput=append:), so writing
    # the file here as well printed every line twice.
    print(line, flush=True)


def redact(text):
    """Strip GitHub tokens out of anything that can reach the log or Telegram.
    2026-09-09 23:48 UTC: a failed curl to the Actions API raised with its full
    command line, PAT included, and that line went into factory.log AND the
    owner's Telegram."""
    text = str(text)
    try:
        tok = gh_token()
        if tok:
            text = text.replace(tok, "ghp_***")
    except Exception:
        pass
    return re.sub(r"\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}",
                  r"\1_***", text)


def run(cmd, cwd=None, check=True, user=None):
    if user:
        cmd = f"sudo -u {user} bash -lc {shlex.quote(cmd)}"
    r = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError(redact(f"{cmd}\n{r.stdout}\n{r.stderr}"))
    return r.stdout.strip()


def psql(sql):
    return run("docker exec portfolio-db psql -U postgres -t -A -F'|' -c "
               + shlex.quote(sql))


def telegram(text):
    # The chat id is NOT in nanoclaw's .env — only the bot token is. Reading it
    # blind threw AttributeError on None and every report was swallowed by the
    # except below, which is how this script reported nothing at all on 05.09.
    OWNER_CHAT = "374008445"
    try:
        env = open("/home/stuar/nanoclaw-v2/.env").read()
        m = re.search(r"TELEGRAM_BOT_TOKEN=(\S+)", env)
        if not m:
            raise RuntimeError("no TELEGRAM_BOT_TOKEN in nanoclaw .env")
        tok = m.group(1)
        c = re.search(r"TELEGRAM_CHAT_ID=(\S+)", env)
        chat = c.group(1) if c else OWNER_CHAT
    except Exception as e:
        log(f"telegram unavailable: {e}")
        return
    subprocess.run(["curl", "-s", "-X", "POST",
                    f"https://api.telegram.org/bot{tok}/sendMessage",
                    "-d", f"chat_id={chat}", "-d", "parse_mode=HTML",
                    "-d", "disable_web_page_preview=true",
                    "--data-urlencode", f"text={text}"],
                   capture_output=True)


def gh_token():
    line = open("/home/stuar/.git-credentials").read().strip().splitlines()[0]
    return re.sub(r"https://[^:]+:([^@]+)@github\.com", r"\1", line)


R2_PUBLIC = "https://pub-612755c33acf4a878ca21c80dcd5cbe8.r2.dev"


def r2_etag(fid):
    """ETag of the published clip on R2, '' when there is none yet."""
    out = run(f'curl -sI --max-time 25 {R2_PUBLIC}/features/feature-{fid}.mp4', check=False)
    m = re.search(r"(?im)^etag:\s*(\S+)", out)
    return m.group(1) if m else ""


def wait_for_r2(fid, etag_before, timeout=30 * 60, every=60):
    """True once the R2 key holds a different object than before dispatch."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        tag = r2_etag(fid)
        if tag and tag != etag_before:
            return True
        time.sleep(every)
    return False


def dispatch(feature_id, composition, mode="render", upload="true"):
    body = {"ref": "main", "inputs": {"feature_id": feature_id, "mode": mode}}
    if mode == "render":
        body["inputs"]["composition"] = composition
        body["inputs"]["upload"] = upload
    r = subprocess.run(
        ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", "POST",
         "https://api.github.com/repos/SmmShaman/vitalii-no-platform/actions/"
         "workflows/feature-clip.yml/dispatches",
         "-H", f"Authorization: Bearer {gh_token()}",
         "-H", "Accept: application/vnd.github+json",
         "-d", json.dumps(body)],
        capture_output=True, text=True)
    return r.stdout.strip()


# ── choosing what to make ────────────────────────────────────────────────
# Every published feature, with what the host needs to build recordable URLs.
# Tiering happens in Python against two file sets: beats-<id>.json (voiced by
# this factory) and shots/<id>.json (re-shot in the live style).
FEATURES_SQL = """
SELECT f.feature_id, coalesce(f.demo_style,''), coalesce(f.title_en,''),
       coalesce(f.slug_en,''), coalesce(p.repo_url,''),
       coalesce(array_to_string(f.source_commits, ','), ''),
       CASE WHEN f.bright_posted_at IS NULL THEN 0 ELSE 1 END,
       coalesce(f.youtube_video_id,''), f.created_at::text, f.project_id,
       coalesce(p.name_en,''), coalesce(replace(p.description_en, E'\\n', ' '),'')
  FROM features f LEFT JOIN feature_projects p ON p.id = f.project_id
 WHERE f.status='published'
 ORDER BY f.created_at ASC, f.feature_id ASC
"""

# ── materials the host hands the agent (owner decision 2026-09-21) ───────
# Two blind viewers rated j77 3/10 and 5/10: the commits on screen were not
# the ones the narration described, the diff was unreadable, and nobody said
# what the product was. The host can supply all three facts; the agent
# should never have to guess them.
LOG_SOURCES = {
    # project_id -> shell command printing that project's log for a day
    # ({day} = YYYY-MM-DD). Only projects whose runtime lives on this VPS.
    "jobbot": "journalctl -u jobbot-worker --since '{day}' --until '{day} 23:59:59' --no-pager -o short-iso",
    "portfolio": "grep -h '^{day}' /root/feature-demos/factory.log /root/feature-demos/watchdog.log "
                 "/root/feature-demos/yt/runner.log 2>/dev/null",
    "vitalii_no_platform": "grep -h '^{day}' /root/feature-demos/factory.log /root/feature-demos/watchdog.log "
                           "/root/feature-demos/yt/runner.log 2>/dev/null",
    # boytasks: the app runs on Cloudflare; the only VPS log (face recognizer)
    # is unrelated to almost every feature — a viewer saw PRESENT=['hordii']
    # under a grammar-exercise story on 2026-09-22. No source on purpose.
}
LOG_MAX_LINES = 12
SECRET_RE = re.compile(r"(?i)(token|secret|bearer|apikey|api_key|password|passwd|authorization)[=: ]\S+"
                       r"|\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}\b"
                       r"|\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bsk-[A-Za-z0-9]{20,}|\beyJ[A-Za-z0-9_-]{30,}")


def commit_info(repo, sha):
    """(subject, [files…]) of one commit from the GitHub API; '' on failure."""
    m = re.match(r"https://github\.com/([^/]+)/([^/]+)", repo.rstrip("/"))
    if not m:
        return "", []
    out = run(f'curl -s --max-time 25 -H "Authorization: Bearer {gh_token()}" '
              f'-H "Accept: application/vnd.github+json" '
              f'"https://api.github.com/repos/{m.group(1)}/{m.group(2)}/commits/{sha}"', check=False)
    try:
        d = json.loads(out)
        subject = (d.get("commit", {}).get("message") or "").split("\n", 1)[0]
        files = [f.get("filename", "") for f in d.get("files", [])][:5]
        return subject, files
    except (ValueError, AttributeError):
        return "", []


def log_lines(project, created_at, title):
    """Up to LOG_MAX_LINES real log lines of the project around the day the
    feature was made, preferring lines that share a word with the title.
    Secrets and e-mails are scrubbed. [] when the project keeps no log here."""
    cmd = LOG_SOURCES.get(project)
    if not cmd:
        return []
    day = (created_at or "")[:10]
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", day):
        return []
    # the feature row is dated when it was written up, the code usually ran a
    # day or two around it: look at day-1 … day+2 and keep the first day with
    # anything in it (journalctl prints "-- No entries --" for an empty day)
    from datetime import date, timedelta
    y, mo, d = (int(x) for x in day.split("-"))
    lines = []
    for off in (0, 1, -1, 2):
        dd = (date(y, mo, d) + timedelta(days=off)).isoformat()
        text = run(cmd.format(day=dd), check=False)
        lines = [l.strip() for l in text.splitlines()
                 if l.strip() and not l.startswith("-- No entries")]
        if lines:
            break
    if not lines:
        return []
    # drop the journalctl prefix ("2026-09-10T20:21:59+02:00 host python[123]: ")
    lines = [re.sub(r"^\S+ \S+ \S+\[\d+\]: ", "", l) for l in lines]
    # a worker repeats its heartbeat all day; keep one line per SHAPE (digits
    # stripped) so the agent sees the story, not the same line twelve times
    seen, uniq = set(), []
    for l in lines:
        key = re.sub(r"\d+", "#", l)[:60]
        if key not in seen:
            seen.add(key)
            uniq.append(l)
    words = {w.lower() for w in re.findall(r"[A-Za-z]{5,}", title)}
    hits = [l for l in uniq if any(w in l.lower() for w in words)]
    chosen = (hits + [l for l in uniq if l not in hits])[:LOG_MAX_LINES]
    out = []
    for l in chosen:
        l = SECRET_RE.sub("[redacted]", redact(l))
        out.append(l[:120])
    return out


def materials(p):
    """The block of facts the wave B brief carries for one feature."""
    parts = [f"Product: **{p.get('name') or p.get('project')}** — {(p.get('desc') or '')[:160]}"]
    commits = [c for c in (p.get("commits") or "").split(",") if c]
    if commits and p.get("repo"):
        rows = []
        for sha in commits[:3]:
            subj, files = commit_info(p["repo"], sha)
            if subj:
                rows.append(f"- `{sha[:7]}` — {subj}" + (f" (files: {', '.join(files)})" if files else ""))
        if rows:
            parts.append("This feature's commits (a beat may only show the commit whose message "
                         "says what the beat says):\n" + "\n".join(rows))
    logs = log_lines(p.get("project"), p.get("created"), p.get("title", ""))
    if logs:
        parts.append("Real log lines of this product from the day the feature was made "
                     "(use them VERBATIM in a `LogWindow`, pick the 5–8 that tell THIS "
                     "feature's story; if none relate to it, use none and build the lines "
                     "from the feature's own numbers — unrelated log noise cost a clip its "
                     "publication on 2026-09-22):\n"
                     + "\n".join(f"    {l}" for l in logs))
    else:
        parts.append("No runtime log for this product on the VPS: build the `LogWindow` lines "
                     "from the numbers in the feature row (problem/solution/result), never invent one.")
    return "\n\n".join(parts)


# ── wave D: the blind viewer (owner decision 2026-09-21) ────────────────
VIEWER_MIN_CLARITY = 7
VIEWER_MIN_THESIS = 7
VIEWER_ROUNDS = 2          # verdict → fix → verdict; then quarantine
WAVE_D_TIMEOUT = 20 * 60


def viewer_sheets(fid, mp4=None):
    """Frames a viewer sees, six per sheet, 640 px wide. Since 2026-10-07 two per
    narration line — the moment its picture changes (45 % into the line) and the
    reading hold just before the next line — the review the digest effects get;
    a clip without a measurement falls back to one frame every 2 s."""
    mp4 = mp4 or f"/tmp/{fid}-review.mp4"
    if not os.path.exists(mp4):
        return []
    try:
        tl = json.load(open(f"{VO_DIR}/vo-{fid}.json"))["timeline"]
    except (OSError, ValueError, KeyError):
        tl = []
    if tl:
        times = []
        for i, b in enumerate(tl):
            key = b["start_s"] + 0.45 * (b["end_s"] - b["start_s"])
            nxt = tl[i + 1]["start_s"] if i + 1 < len(tl) else b["end_s"] + 1.2
            times += [key, max(key + 0.3, nxt - 0.15)]
        for f in glob.glob(f"{MARKER_DIR}/vf-{fid}-*.jpg"):
            os.remove(f)
        for k, t in enumerate(times):
            run(f"ffmpeg -v error -y -ss {t:.3f} -i {shlex.quote(mp4)} -frames:v 1 "
                f"-vf scale=640:-1 {MARKER_DIR}/vf-{fid}-{k:02d}.jpg", check=False)
        sheets = []
        for k in range(0, len(times), 6):
            out = f"{MARKER_DIR}/viewer-{fid}-{k // 6}.jpg"
            # white cells, not copies of the last frame: the copies made viewers
            # report "the ending is frozen" on clips that were not (2026-12-25)
            pad = 5 - (min(6, len(times) - k) - 1)
            run(f"ffmpeg -v error -y -start_number {k} -i {MARKER_DIR}/vf-{fid}-%02d.jpg "
                f"-vf 'tpad=stop_mode=add:color=white:stop={pad},tile=3x2' "
                f"-frames:v 1 {out}", check=False)
            if os.path.exists(out):
                run(f"chown stuar:stuar {out}", check=False)
                sheets.append(out)
        if sheets:
            return sheets
    dur = float(run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 {shlex.quote(mp4)}",
                    check=False) or 0)
    sheets = []
    for k in range(max(1, int(dur // 12) + (1 if dur % 12 > 1 else 0))):
        out = f"{MARKER_DIR}/viewer-{fid}-{k}.jpg"
        # tpad clones the last frame so a short final sheet shows the clip's
        # real ending, not the black cells ffmpeg pads a tile with — every
        # viewer on 2026-09-22 reported "the video ends on a black frame"
        run(f"ffmpeg -v error -y -ss {k * 12} -i {shlex.quote(mp4)} -t 12 "
            f"-vf 'tpad=stop_mode=clone:stop_duration=14,fps=1/2,scale=640:-1,tile=3x2' "
            f"-frames:v 1 {out}", check=False)
        if os.path.exists(out):
            run(f"chown stuar:stuar {out}", check=False)
            sheets.append(out)
    return sheets


def viewer_queries(fid):
    """The search phrases the clip is supposed to answer, from its own SEO."""
    try:
        m = json.load(open(f"{VO_DIR}/meta-{fid}.json"))
    except (OSError, ValueError):
        return []
    title = re.sub(r"\s*\|\s*(vitalii\.no|JobBot).*$", "", m.get("title", "")).strip()
    tags = [t for t in m.get("tags", []) if "vitalii" not in t.lower()]
    qs = [q for q in [title] + tags[:2] if q]
    return qs


def narration(fid):
    try:
        b = json.load(open(f"{VO_DIR}/beats-{fid}.json"))
        return "\n".join(f'{i + 1}. "{t}"' for i, (_, t) in enumerate(b["beats"]))
    except (OSError, ValueError, KeyError):
        return "(no transcript)"


def parse_verdict(path, fid):
    """The viewer's JSON out of the marker file, tolerant of prose around it."""
    try:
        text = open(path, encoding="utf-8").read()
    except OSError:
        return None
    for m in re.finditer(r"\{.*\}", text, flags=re.S):
        try:
            d = json.loads(m.group(0))
        except ValueError:
            continue
        v = d.get(fid, d)
        if isinstance(v, dict) and "clarity" in v:
            return v
    return None


def viewer_blocking(v):
    """Defects that keep a clip home whatever its score. On 2026-12-25 the
    viewer named the cut log lines of b31 and the Norwegian word in v13, gave
    both 7 and 8, and both were published."""
    b = (v or {}).get("blocking")
    return [str(x)[:200] for x in b if str(x).strip()] if isinstance(b, list) else []


def viewer_pass(v):
    if viewer_blocking(v):
        return False
    try:
        return float(v.get("clarity", 0)) >= VIEWER_MIN_CLARITY and \
               float(v.get("thesis", 0)) >= VIEWER_MIN_THESIS
    except (TypeError, ValueError):
        return False


def viewer_text(v):
    if not v:
        return "no verdict"
    qs = v.get("queries") or {}
    return (f"clarity {v.get('clarity')}/10, thesis {v.get('thesis')}/10"
            + (f", BLOCKING: {'; '.join(viewer_blocking(v))[:300]}" if viewer_blocking(v) else "")
            + (", queries " + ", ".join(f"{k[:28]}={val}" for k, val in qs.items()) if qs else ""))


def wave_d(p, stamp, round_no, mp4=None):
    """One blind viewing of one clip. Returns the verdict dict or None."""
    sheets = viewer_sheets(p["id"], mp4)
    if not sheets:
        log(f"{p['id']}: no frames for the viewer")
        return None
    qs = viewer_queries(p["id"])
    controls = ["github commit history tutorial", "car dealership marketing video"]
    mark = f"{MARKER_DIR}/waveD{round_no}-{stamp}-{p['id']}.done"
    fresh_session(f"wave D{round_no} {p['id']}")
    wake(WAVE_D_PROMPT.format(fid=p["id"], sheets="\n".join(to_container(s) for s in sheets),
                              transcript=narration(p["id"]),
                              queries="\n".join(f"   - \"{q}\"" for q in qs + controls),
                              thesis=qs[0] if qs else "(the video's own title)",
                              marker=to_container(mark)), f"wd{round_no}")
    if not wait_for(mark, WAVE_D_TIMEOUT, f"wave D{round_no} {p['id']}"):
        return None
    v = parse_verdict(mark, p["id"])
    log(f"{p['id']}: viewer round {round_no}: {viewer_text(v)}")
    return v

# Repos whose pages a runner can open without a login (checked 2026-09-06 with
# `gh repo view`). A private repo's commit page answers 404 to the recorder.
PUBLIC_REPOS = {
    "https://github.com/SmmShaman/vitalii-no-platform",
    "https://github.com/SmmShaman/jobbot-norway",
    "https://github.com/SmmShaman/calendar-bot",
    "https://github.com/SmmShaman/Ghost-Interviewer-AI",
    "https://github.com/SmmShaman/portfolio-website",
}
# Public product surfaces beyond vitalii.no, per project id.
PUBLIC_SITES = {
    "ghost_interviewer": ["https://ghost.vitalii.no"],
}


_PROBED = {}


def url_ok(url, tries=3, pauses=(5, 20)):
    """One curl is not a verdict. 2026-09-07: github.com/.../commits/main failed
    a single probe at 23:32 UTC and two clips were dropped, while the same page
    answered 200 all day. Three things fixed here:
    - the answer is cached per URL for the whole night — the old code hit the
      same page once per feature in recordable_urls() and again in shots_ok(),
      and github.com throttles that exact page per IP;
    - a miss is retried with a growing pause;
    - HTTP 429 means "the page exists, this IP is being throttled" — the clip is
      recorded on a GitHub runner from another IP, so 429 counts as alive."""
    if url in _PROBED:
        return _PROBED[url]
    code = ""
    for i in range(tries):
        code = run(f'curl -s -o /dev/null -w "%{{http_code}}" -L --max-time 25 '
                   f'-A "Mozilla/5.0 (X11; Linux x86_64) Chrome/128.0" {shlex.quote(url)}',
                   check=False).strip()
        if code.isdigit() and int(code) < 400:
            _PROBED[url] = True
            return True
        if i < tries - 1:
            pause = pauses[min(i, len(pauses) - 1)]
            log(f"probe {i + 1}/{tries} of {url} -> {code or 'no answer'}; retrying in {pause}s")
            time.sleep(pause)
    if code == "429":
        log(f"{url}: 429 after {tries} probes — throttled, not dead; treated as alive "
            f"(the runner records from another IP)")
        _PROBED[url] = True
        return True
    _PROBED[url] = False
    return False


def recordable_urls(row):
    """Public pages the agent may record for this feature, each checked live."""
    fid, style, title, slug, repo, commits, posted, yt, created = row[:9]
    cands = []
    if slug:
        cands.append(("the feature's own page", f"{SITE}/features/{slug}"))
    cands.append(("the features hub", f"{SITE}/features"))
    repo = repo.rstrip("/")
    if repo in PUBLIC_REPOS:
        for h in [c for c in commits.split(",") if c][:2]:
            cands.append(("the feature's real commit (its diff)", f"{repo}/commit/{h}"))
        cands.append(("the repo's commit history", f"{repo}/commits"))  # GitHub redirects to the default branch
        cands.append(("the repo's Actions runs", f"{repo}/actions"))
    for site in PUBLIC_SITES.get(row[9], []):
        cands.append(("the product itself", site))
    out = []
    for what, url in cands:
        if url_ok(url):
            out.append((what, url))
        else:
            log(f"{fid}: {url} not recordable (no 2xx/3xx) — dropped")
    return out


def choose(rows, voiced, live, runway=None, stranded=()):
    """N_NEW never-voiced features, NEWEST FIRST (owner decision 2026-09-07:
    a feature discovered today gets its clip tonight; the old tier order
    bright > dark > no-clip, oldest first, parked fresh features behind ~220
    older ones) + N_REDO voiced-but-not-live ones (unposted first, so the new
    style is what airs). Fills from the other pool when one runs dry."""
    new = sorted([r for r in rows if r[0] not in voiced and r[0] not in live],
                 key=lambda r: (r[8], r[0]), reverse=True)
    redo = sorted([r for r in rows if r[0] in voiced and r[0] not in live],
                  key=lambda r: (int(r[6]), r[8], r[0]))
    # The re-shoot slot is a luxury: when the runway is short (owner, 2026-09-08)
    # all three slots make NEW material, so the publisher never runs dry.
    n_redo = N_REDO if runway is None or runway >= REDO_MIN_RUNWAY else 0
    n_new = N_CLIPS - n_redo
    picks = new[:n_new] + redo[:n_redo]
    if len(picks) < N_CLIPS:
        extra = [r for r in new[n_new:] + redo[n_redo:] if r not in picks]
        picks += extra[:N_CLIPS - len(picks)]
    picks = picks[:N_CLIPS]
    # Stranded features — voiced, drawn, shots written, but never published
    # because the night died between wave B and the R2 write (j77/v36/v37 on
    # 2026-09-10, k01/g04/v30 on 2026-09-12). Both file markers exist, so the
    # pools above never see them again, and the paid work sits in git unused.
    # They cost no agent time (waves A and B are skipped), only render minutes,
    # so they ride ON TOP of tonight's regular picks, newest first, N_CLIPS at
    # a time.
    fin = sorted([r for r in rows if r[0] in stranded and r not in picks],
                 key=lambda r: (r[8], r[0]), reverse=True)[:N_CLIPS]
    return fin + picks


def clamp_shots(spec):
    """The one slip that killed the night of 2026-09-11: every shot had its last
    scroll/mouse keyframe on frame == frames (232 of 232), one past the last
    frame the recorder writes (0..frames-1). Three fresh conversations made the
    same off-by-one. Pull such a keyframe (and a click) back by one instead of
    throwing the whole clip away. Returns True when anything changed."""
    changed = False
    for sh in spec.get("shots") or []:
        frames = sh.get("frames")
        if not isinstance(frames, int):
            continue
        for key in ("scroll", "mouse"):
            k = sh.get(key) or []
            if k and isinstance(k[-1], list) and k[-1] and k[-1][0] == frames \
                    and (len(k) < 2 or k[-2][0] < frames - 1):
                k[-1][0] = frames - 1
                changed = True
        clicks = sh.get("clicks")
        if isinstance(clicks, list) and frames in clicks:
            sh["clicks"] = [frames - 1 if c == frames else c for c in clicks]
            changed = True
    return changed


def shots_ok(fid):
    """Validate the agent's shots file the way the recorder will, and check
    every URL live. Returns a list of problems (empty = fine)."""
    p = f"{SHOTS_DIR}/{fid}.json"
    if is_stage(fid):
        return []
    if not os.path.exists(p):
        return ["no shots file"]
    try:
        spec = json.load(open(p))
    except Exception as e:
        return [f"shots file is not JSON: {e}"]
    if clamp_shots(spec):
        json.dump(spec, open(p, "w"), indent=2)
        log(f"{fid}: shots file clamped — last keyframe moved from frames to frames-1")
    probs = []
    if is_scene(fid) and not spec.get("shots"):
        return []
    for sh in spec.get("shots") or [{}]:
        name, url, frames = sh.get("name", "?"), sh.get("url", ""), sh.get("frames", 0)
        if not re.fullmatch(r"[a-z0-9-]+", str(name)):
            probs.append(f"bad shot name {name!r}")
        if not (isinstance(frames, int) and frames >= 30):
            probs.append(f"{name}: frames {frames!r} < 30")
        for key in ("scroll", "mouse"):
            k = sh.get(key) or []
            if not k:
                probs.append(f"{name}: no {key} keyframes")
            elif k[-1][0] > frames - 1:
                probs.append(f"{name}: {key} keyframe past frame {frames-1}")
        if not url.startswith("http"):
            probs.append(f"{name}: url {url!r}")
        elif not url_ok(url):
            probs.append(f"{name}: {url} does not answer")
    return probs


# ── directing gates (owner review of v27 + j77, 2026-09-21) ─────────────
# Both clips posted on 2026-09-20 passed every sync check and still failed a
# human look: j77 was drawn "0 split-duel" and written as a timeline ribbon
# (a thin band on top of three near-empty frames); v27 was drawn "7
# hero-number" and its hero was a 112px figure in a corner under a browser
# window; both ended on a scroll of the feature's own article page; v27 used
# a ZWJ emoji the brief forbids. Four gates, all mechanical:
#   1. the composition header names the drawn archetype, and a hero-number
#      clip really has a ≥200px figure          → checked after wave B
#   2. the last beat is not the feature's own page → checked after wave B
#   3. the frame is not empty: cells of an 8x6 grid touched at each beat's
#      midpoint, measured on the review render   → facts into wave C, then
#      re-measured; a clip still empty is quarantined, not published
#   4. ZWJ emoji sequences                        → reduced to one codepoint
# A composition that fails 1 or 2 gets ONE fix round (wave B2) and is then
# discarded for the night — its feature stays in the pool.
ZWJ = "‍"
QUARANTINE = "/root/feature-demos/quarantine.json"
COMPARE_DIR = "/root/feature-demos/compare"
HERO_MIN_PX = 200
FILL_MIN_CELLS = 31   # of 48; calibrated 2026-09-21: empty beats 23-30, good 32-48
FILL_MAX_BAD = 1      # one thin beat is reported, two fail the clip
COMP_DIR = f"{RVID}/src/compositions/feature-demos"


def comp_path(comp):
    return f"{COMP_DIR}/{comp}.tsx"


def strip_zwj(path):
    """Reduce every ZWJ emoji sequence to its first codepoint (😵‍💫 → 😵).
    Headless Chrome splits the sequence into two glyphs; the brief forbids
    them and the agents keep writing them (v27, 2026-09-18). Returns count."""
    try:
        text = open(path, encoding="utf-8").read()
    except OSError:
        return 0
    if ZWJ not in text:
        return 0
    new, n = re.subn(r"(\S)(?:‍\S️?)+", r"\1", text)
    open(path, "w", encoding="utf-8").write(new)
    return n


def live_windows(src):
    """(shot name, from frame) of every <LiveWindow …/> in a composition."""
    out = []
    for blk in re.findall(r"<LiveWindow\b(.*?)/>", src, flags=re.S):
        s = re.search(r'shot=\{?"([a-z0-9-]+)"\}?', blk)
        f = re.search(r"from=\{(\d+)\}", blk)
        if s and f:
            out.append((s.group(1), int(f.group(1))))
    return out


# ── scene clips (owner, 2026-12-25) ─────────────────────────────────────
# Until now the agent hand-placed ~300 lines of absolute boxes per clip and
# never saw the result, and the frame-fill gate pushed it to stack extra cards
# over an effect that landed late (b25). Now it writes CONTENT only,
# shots/<id>.scene.json; scene-kit.tsx owns every coordinate, size and colour,
# and the host generates the composition file. tools/check-scene.cjs validates
# the content before a render, tools/audit-layout.cjs the picture after it.
def scene_path(fid):
    return f"{SHOTS_DIR}/{fid}.scene.json"


def scene_spec(fid):
    try:
        d = json.load(open(scene_path(fid), encoding="utf-8"))
        return d if isinstance(d, dict) else None
    except (OSError, ValueError):
        return None


def is_scene(fid):
    return os.path.exists(scene_path(fid))


def scene_parts(spec):
    """Every scene of a spec, the two halves of a split included."""
    out = []
    for b in (spec or {}).get("beats") or []:
        if not isinstance(b, dict):
            continue
        out.append(b)
        out += [b[k] for k in ("left", "right") if isinstance(b.get(k), dict)]
    return out


def write_wrapper(p):
    """The composition of a scene clip is always the same few lines."""
    fid, comp = p["id"], p["composition"]
    if is_stage(fid):
        return write_stage_wrapper(p)
    shots = os.path.exists(f"{SHOTS_DIR}/{fid}.json")
    src = (f"// {comp} — feature {fid} — 1280x720, {p['frames']} frames @ 30fps, VOICE-SYNCED.\n"
           f"// Generated by the clip factory: the content is shots/{fid}.scene.json, the drawing is scene-kit.tsx.\n"
           'import React from "react";\n'
           'import { SceneClip, type SceneSpec } from "./scene-kit";\n'
           + ('import type { ShotsFile } from "./live-primitives";\n' if shots else "")
           + f'import spec from "./shots/{fid}.scene.json";\n'
           + (f'import shots from "./shots/{fid}.json";\n' if shots else "")
           + f'import vo from "../../../vo-scripts/feature-vo/vo-{fid}.json";\n\n'
           f"export const {comp}: React.FC = () => (\n"
           "  <SceneClip spec={spec as unknown as SceneSpec}"
           + (" shots={shots as unknown as ShotsFile}" if shots else "") + " vo={vo} />\n);\n")
    return install_wrapper(p, src)


def write_stage_wrapper(p):
    """An episode: the acts are data, the world is stage-kit.tsx. The card-era
    files of the same feature go, or the runner would record their pages."""
    fid, comp = p["id"], p["composition"]
    for old in (scene_path(fid), f"{SHOTS_DIR}/{fid}.json", f"{SHOTS_DIR}/{fid}.motion.json"):
        if os.path.exists(old):
            os.remove(old)
    return install_wrapper(p, (
        f"// {comp} — feature {fid} — 1280x720, {p['frames']} frames @ 30fps, VOICE-SYNCED.\n"
        f"// Generated by the clip factory: scenario vo-scripts/feature-vo/story-{fid}.json, acts shots/{fid}.stage.json, world stage-kit.tsx.\n"
        'import React from "react";\n'
        'import { StageClip, type StageSpec } from "./stage-kit";\n'
        f'import spec from "./shots/{fid}.stage.json";\n'
        f'import vo from "../../../vo-scripts/feature-vo/vo-{fid}.json";\n\n'
        f"export const {comp}: React.FC = () => <StageClip spec={{spec as unknown as StageSpec}} vo={{vo}} />;\n"))


def install_wrapper(p, src):
    comp = p["composition"]
    open(comp_path(comp), "w", encoding="utf-8").write(src)
    run(f"chown stuar:stuar {shlex.quote(comp_path(comp))}", check=False)
    if not ensure_registered(comp):
        return False
    root = open(ROOT_TSX, encoding="utf-8").read()
    new = re.sub(rf'(id="{comp}"\s+component=\{{{comp}\}}\s+durationInFrames=\{{)\d+(\}})',
                 rf"\g<1>{p['frames']}\g<2>", root)
    if new != root:
        open(ROOT_TSX, "w", encoding="utf-8").write(new)
    return True


def scene_ok(fid):
    """The content check. Unlike the old gates it fails closed: without it a
    text that does not fit would only surface as a crashed render."""
    n = strip_zwj(scene_path(fid))
    if n:
        log(f"{fid}: {n} ZWJ emoji sequence(s) reduced to a single codepoint")
    try:
        r = subprocess.run(["sudo", "-u", "stuar", "node", "tools/check-scene.cjs", fid],
                           cwd=RVID, capture_output=True, text=True, timeout=120)
    except (OSError, subprocess.SubprocessError) as exc:
        return [f"check-scene did not run: {exc!r}"]
    if r.returncode == 0:
        return []
    return r.stdout.strip().splitlines()[:20] or [f"check-scene did not run: {r.stderr.strip()[-300:]}"]


# ── episodes (owner 2026-12-25) ─────────────────────────────────────────
# scenario -> narration -> stage. The old order was narration (a retold article)
# -> pictures for it, which can only ever give an illustrated article.
STORY_ROUNDS = 3
WAVE_S_TIMEOUT = 25 * 60
HOLD = "/root/feature-demos/hold.json"
TTS_ENV = "/root/feature-demos/tts.env"


def story_path(fid):
    return f"{VO_DIR}/story-{fid}.json"


def stage_path(fid):
    return f"{SHOTS_DIR}/{fid}.stage.json"


def is_stage(fid):
    return os.path.exists(stage_path(fid))


def load_story(fid):
    try:
        d = json.load(open(story_path(fid), encoding="utf-8"))
        return d if isinstance(d, dict) else None
    except (OSError, ValueError):
        return None


def load_tts_env():
    """systemd gives the service GOOGLE_TTS_KEY through a drop-in; a run started
    by hand has to read the same file or it cannot speak a new narration."""
    if os.environ.get("GOOGLE_TTS_KEY"):
        return
    try:
        for line in open(TTS_ENV, encoding="utf-8"):
            k, sep, v = line.strip().partition("=")
            if sep and not k.startswith("#"):
                os.environ.setdefault(k.strip(), v.strip().strip("\"'"))
    except OSError:
        pass


def load_hold():
    """Features whose clip was made only for the owner to look at. Their files are
    in git, which is exactly what `stranded` looks for: without this list the next
    night would publish them unasked. Remove an id to let it go out."""
    try:
        return json.load(open(HOLD))
    except (OSError, ValueError):
        return {}


def hold(fid, why):
    h = load_hold()
    h.setdefault(fid, {"why": why, "at": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    json.dump(h, open(HOLD, "w"), indent=1, ensure_ascii=False)


def write_facts(p):
    """The feature text, for the scenario's quotes: one file the agent and the
    checker both read. Asked for as JSON because the texts contain '|' and newlines."""
    row = json.loads(psql("SELECT row_to_json(t) FROM (SELECT title_en, short_description_en, "
                          "problem_en, solution_en, result_en FROM features WHERE feature_id = "
                          f"'{p['id']}') t;"))
    path = f"{MARKER_DIR}/facts-{p['id']}.json"
    json.dump({"id": p["id"], "product": p.get("name"), "about": p.get("desc"), "text": row},
              open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    run(f"chown stuar:stuar {shlex.quote(path)}", check=False)
    return row


def told_images(fid):
    """Pictures and plots that earlier episodes own, newest last."""
    rows = []
    for f in sorted(glob.glob(f"{VO_DIR}/story-*.json"), key=os.path.getmtime):
        other = os.path.basename(f)[6:-5]
        d = load_story(other)
        if other != fid and d:
            rows.append(f"- {other} ({(d.get('product') or {}).get('name')}): \"{d.get('episode')}\" — "
                        f"{(d.get('image') or {}).get('object')}; {str(d.get('logline'))[:110]}")
    return "\n".join(rows[-40:]) or "- (none yet, this is the first episode)"


def story_ok(fid):
    try:
        r = subprocess.run(["sudo", "-u", "stuar", "node", "tools/check-story.cjs", fid],
                           cwd=RVID, capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.SubprocessError) as exc:
        return [f"check-story did not run: {exc!r}"]
    if r.returncode == 0:
        return []
    return r.stdout.strip().splitlines()[:20] or [f"check-story did not run: {r.stderr.strip()[-300:]}"]


def stage_ok(fid):
    n = strip_zwj(stage_path(fid))
    if n:
        log(f"{fid}: {n} ZWJ emoji sequence(s) reduced to a single codepoint")
    try:
        r = subprocess.run(["sudo", "-u", "stuar", "node", "tools/check-stage.cjs", fid],
                           cwd=RVID, capture_output=True, text=True, timeout=120)
    except (OSError, subprocess.SubprocessError) as exc:
        return [f"check-stage did not run: {exc!r}"]
    if r.returncode == 0:
        return []
    return r.stdout.strip().splitlines()[:20] or [f"check-stage did not run: {r.stderr.strip()[-300:]}"]


STRIP_STEP_S = 1.25


def film_strip(fid, mp4=None):
    """The clip as a silent viewer sees it: a frame every 1.25 s, eight per sheet.
    One frame per beat cannot show an action; that is how text cards passed."""
    mp4 = mp4 or f"/tmp/{fid}-review.mp4"
    if not os.path.exists(mp4):
        return []
    for f in glob.glob(f"{MARKER_DIR}/strip-{fid}-*.jpg"):
        os.remove(f)
    run(f"ffmpeg -v error -y -i {shlex.quote(mp4)} -vf "
        f"'fps=1/{STRIP_STEP_S},scale=560:-1,tile=2x4:padding=6:color=white' "
        f"{MARKER_DIR}/strip-{fid}-%d.jpg", check=False)
    out = sorted(glob.glob(f"{MARKER_DIR}/strip-{fid}-*.jpg"))
    for f in out:
        run(f"chown stuar:stuar {shlex.quote(f)}", check=False)
    return out


SILENT_KEYS = ("want", "trouble", "change", "again", "end")


# From GOAL on nothing is repaired. Under GOAL there is one repair; the better of the
# two versions goes on, if it reaches FLOOR. The viewer sees stills, not motion, so a
# perfect score is not to be had (2026-12-25: an old text clip of b25 is the zero mark).
SILENT_GOAL, SILENT_FLOOR = 7, 5


def silent_score(v):
    """Points out of ten, or 0 when the failure, the change or the ending was not seen
    at all: those three are the film."""
    try:
        sc = {k: int(v["scores"][k]) for k in SILENT_KEYS}
    except (TypeError, KeyError, ValueError):
        return 0
    return sum(sc.values()) if min(sc["trouble"], sc["change"], sc["end"]) >= 1 else 0


def silent_view(p, stamp, tag, mp4=None):
    """Can somebody who hears nothing and knows nothing retell the episode? First the
    retelling from frames alone, then, in a second message, the comparison with the
    scenario: the answers are on disk before the intention is revealed."""
    fid = p["id"]
    sheets = film_strip(fid, mp4)
    if not sheets:
        log(f"{fid}: no frames for the silent viewer")
        return None
    told = f"{MARKER_DIR}/silent-{tag}-{stamp}-{fid}.done"
    fresh_session(f"silent viewer {tag} {fid}")
    wake(SILENT_PROMPT.format(sheets="\n".join(to_container(x) for x in sheets), step=STRIP_STEP_S,
                              marker=to_container(told)), "sv")
    if not wait_for(told, WAVE_D_TIMEOUT, f"silent viewer {tag} {fid}"):
        return None
    saw = json_marker(told)
    if saw is None:
        return None
    mark = f"{MARKER_DIR}/silentcmp-{tag}-{stamp}-{fid}.done"
    st = load_story(fid)
    plan = {"want": f"{st['who']}: {st['want']}", "image": st["image"]["what"],
            "beats": [{"role": b["role"], "see": b["see"]} for b in st["beats"]]}
    wake(SILENT_COMPARE_PROMPT.format(answers=json.dumps(saw, ensure_ascii=False, indent=1),
                                      plan=json.dumps(plan, ensure_ascii=False, indent=1),
                                      marker=to_container(mark)), "sc")
    if not wait_for(mark, WAVE_D_TIMEOUT, f"silent comparison {tag} {fid}"):
        return None
    v = json_marker(mark)
    if v is not None:
        v["saw"] = saw
        log(f"{fid}: silent viewer {tag}: {v.get('scores')} — {str(saw.get('retell'))[:260]!r}"
            + f" → {silent_score(v)}/10")
    return v


def stage_fix(p, mark, why, problems):
    return STAGE_FIX_PROMPT.format(
        fid=p["id"], rvid=CONTAINER_RVID, marker=to_container(mark), why=why,
        problems="\n".join(f"- {x}" for x in problems) if isinstance(problems, list) else problems,
        story=json.dumps(load_story(p["id"]), ensure_ascii=False, indent=1))


def json_marker(path):
    """The JSON object an agent wrote into its marker file, prose around it or not."""
    try:
        text = open(path, encoding="utf-8").read()
    except OSError:
        return None
    m = re.search(r"\{.*\}", text, flags=re.S)
    try:
        d = json.loads(m.group(0)) if m else None
    except ValueError:
        return None
    return d if isinstance(d, dict) else None


def wave_s(p, stamp):
    """Scenario of one episode: writer -> check -> script editor -> fix. True when
    both the check and the editor are satisfied; the clip is not made otherwise."""
    fid = p["id"]
    text = write_facts(p)
    facts = "\n".join(f"**{k[:-3].replace('_', ' ')}**: {v}" for k, v in text.items() if v)
    notes = None
    for rnd in range(1, STORY_ROUNDS + 1):
        mark = f"{MARKER_DIR}/waveS{rnd}-{stamp}-{fid}.done"
        fresh_session(f"wave S{rnd} {fid}")
        brief = WAVE_S_PROMPT.format(fid=fid, rvid=CONTAINER_RVID, facts=facts, told=told_images(fid),
                                     product=f"{p.get('name') or p.get('project')} — {(p.get('desc') or '')[:300]}",
                                     marker=to_container(mark))
        if notes:
            brief += WAVE_S_FIX.format(notes="\n".join(f"- {n}" for n in notes))
        wake(brief, f"ws{rnd}")
        if not wait_for(mark, WAVE_S_TIMEOUT, f"wave S{rnd} {fid}"):
            return False
        notes = story_ok(fid)
        if notes:
            log(f"{fid}: scenario check — " + "; ".join(notes)[:900])
            continue
        mark = f"{MARKER_DIR}/waveSE{rnd}-{stamp}-{fid}.done"
        fresh_session(f"script editor {rnd} {fid}")
        story = {k: v for k, v in load_story(fid).items() if k != "staging"} | {"staging": load_story(fid).get("staging")}
        wake(STORY_EDITOR_PROMPT.format(story=json.dumps(story, ensure_ascii=False, indent=1), facts=facts,
                                        told=told_images(fid), marker=to_container(mark)), f"se{rnd}")
        if not wait_for(mark, WAVE_S_TIMEOUT, f"script editor {rnd} {fid}"):
            return False
        v = json_marker(mark)
        if v is None:
            log(f"{fid}: the script editor left no verdict")
            return False
        notes = [str(x) for x in v.get("blocking") or [] if str(x).strip()]
        log(f"{fid}: script editor round {rnd}: retell = {str(v.get('retell'))[:220]!r}"
            + (f"; BLOCKING {len(notes)}: " + " | ".join(notes)[:900] if notes else "; approved"))
        if not notes:
            return True
    return False


def narration_from_story(fid):
    """beats-<id>.json is the scenario's `voice` lines and nothing else. A changed
    narration drops the old measurement: the windows belong to other words."""
    beats = [[b["beat"], b["voice"].strip()] for b in load_story(fid)["beats"]]
    path, vo = f"{VO_DIR}/beats-{fid}.json", f"{VO_DIR}/vo-{fid}.json"
    try:
        same = json.load(open(path))["beats"] == beats
    except (OSError, ValueError, KeyError):
        same = False
    if same:
        return
    json.dump({"id": fid, "voice": "en-US-AndrewNeural", "beats": beats}, open(path, "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    if os.path.exists(vo):
        os.remove(vo)
    run(f"chown stuar:stuar {shlex.quote(path)}", check=False)


# ── the layout audit (2026-12-25) ───────────────────────────────────────
# tools/audit-layout.cjs opens the clip in a browser on the GitHub runner and
# reports text that is covered, cut, tiny, pale or foreign. It judges every
# clip, old or new; a blocking finding is fixed once or the clip stays home.
def audit_report(fid):
    """(blocking lines, warning lines), or None when the audit left no report."""
    try:
        d = json.load(open(f"{MARKER_DIR}/audit-{fid}.json", encoding="utf-8"))
        probs = d["problems"]
    except (OSError, ValueError, KeyError, TypeError):
        return None

    def line(x):
        return (f"{x.get('beat')}: {x.get('kind')} — \"{str(x.get('text') or '')[:70]}\""
                + (f" (by {str(x.get('by'))[:60]})" if x.get("by") else "")
                + (f" {str(x.get('detail'))[:140]}" if x.get("detail") else ""))
    return ([line(x) for x in probs if x.get("severity") == "block"],
            [line(x) for x in probs if x.get("severity") != "block"])


def audit_text(fid):
    """The audit's findings as lines for a brief."""
    rep = audit_report(fid)
    if rep is None:
        return "\n  layout audit: no report"
    block, warn = rep
    return ("\n  layout audit, measured in the browser: "
            + ("nothing blocking" if not block else "MUST be fixed or the clip is not published:"
               + "".join(f"\n    - {x}" for x in block[:12]))
            + ("".join(f"\n    - (warning) {x}" for x in warn[:6])))


def composition_ok(fid, comp, archetype, slug):
    """Gates 1, 2 and 4 on the composition file. Returns a list of problems."""
    path = comp_path(comp)
    if not os.path.exists(path):
        return ["composition file missing"]
    if is_stage(fid):
        return stage_ok(fid)
    if is_scene(fid):
        return scene_ok(fid)
    n = strip_zwj(path)
    if n:
        log(f"{fid}: {n} ZWJ emoji sequence(s) reduced to a single codepoint")
    src = open(path, encoding="utf-8").read()
    probs = []
    want = archetype.split()[0]
    m = re.search(r"[Aa]rchetype\s*#?\s*(\d)", src[:3000])
    if not m:
        probs.append(f"the header comment does not name the archetype — it must say "
                     f"'archetype {archetype}'")
    elif m.group(1) != want:
        probs.append(f"the header says archetype {m.group(1)} but '{archetype}' was drawn "
                     f"for this clip; rebuild the staging as {archetype}")
    if want == "7":
        sizes = [int(x) for x in re.findall(r"fontSize:\s*(\d+)", src)]
        big = max(sizes) if sizes else 0
        if big < HERO_MIN_PX:
            probs.append(f"hero-number clip whose largest fontSize is {big}px — the hero "
                         f"figure must be ≥ {HERO_MIN_PX}px and own the frame")
    wins = live_windows(src)
    if wins and slug:
        last_shot = max(wins, key=lambda w: w[1])[0]
        try:
            spec = json.load(open(f"{SHOTS_DIR}/{fid}.json"))
            url = next((s.get("url", "") for s in spec.get("shots", [])
                        if s.get("name") == last_shot), "")
        except (OSError, ValueError):
            url = ""
        if url.rstrip("/") in (f"{SITE}/features/{slug}", f"{SITE}/features"):
            what = "the features hub" if url.rstrip("/").endswith("/features") else "the feature's own article page"
            probs.append(f"the last beat plays {what} (shot '{last_shot}') — small text, or a "
                         "scroll past unrelated features, is not a result (every blind viewer "
                         "on 2026-09-22 said so). End on THIS feature's result: a LogWindow "
                         "with its real lines, the product's own screen, or a drawn result "
                         "with several labelled objects")
    probs += motion_ok(fid, src)
    probs += motion_data_ok(fid, path)
    return probs


def frame_fill(mp4, vo_json):
    """Per beat: how many cells of an 8x6 grid hold anything that differs from
    the background (> 10/255 in any channel, > 5 % of the cell) at the beat's
    reading hold (2026-12-25; it was the midpoint, where an effect is still
    building, and agents covered the effect with extra cards to pass). Calibrated 2026-09-21 on seven clips: the empty ones (j77
    b1-b3, v27, g04) score 23-30, the reference clips (p61, b50) 32-48. Pure
    Python over a 320x180 raw frame — the VPS has no PIL."""
    W, H = 320, 180
    out = []
    tl = json.load(open(vo_json))["timeline"]
    for i, b in enumerate(tl):
        t = (tl[i + 1]["start_s"] if i + 1 < len(tl) else b["end_s"] + 1.0) - 0.2
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", mp4,
                              "-frames:v", "1", "-vf", f"scale={W}:{H}", "-f", "rawvideo",
                              "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        if len(raw) != W * H * 3:
            out.append((b["beat"], None))
            continue
        px = [(raw[i], raw[i + 1], raw[i + 2]) for i in range(0, len(raw), 3)]
        key = collections.Counter((r >> 3, g >> 3, bl >> 3) for r, g, bl in px).most_common(1)[0][0]
        bg = [p for p in px if (p[0] >> 3, p[1] >> 3, p[2] >> 3) == key]
        mean = [sum(p[k] for p in bg) / len(bg) for k in range(3)]
        ink = [max(abs(r - mean[0]), abs(g - mean[1]), abs(bl - mean[2])) > 10 for r, g, bl in px]
        cw, ch, cells = W // 8, H // 6, 0
        for cy in range(6):
            for cx in range(8):
                n = sum(1 for y in range(cy * ch, (cy + 1) * ch)
                        for x in range(cx * cw, (cx + 1) * cw) if ink[y * W + x])
                if n > 0.05 * cw * ch:
                    cells += 1
        out.append((b["beat"], cells))
    return out


# 2026-10-12: since the feature-motion direction (07.10) the analogy beat and
# the opener are kinetic type — a headline over a dark plate, sparse BY DESIGN
# (keywordCaption "Like trusting a scale…" measured 19-20/48 on d09/p21 and
# quarantined two otherwise good clips). A beat whose motion plan stages a
# kinetic-type effect is still measured and shown, but not counted as empty.
TYPE_TAG = " (type)"


def typographic_beats(fid):
    try:
        d = json.load(open(MOTION_CATALOG))
        kinetic = {e["name"] for e in d.get("effects", []) if e.get("family") == "kinetic-type"}
    except (OSError, ValueError, KeyError):
        return set()
    return {b.get("beat") for b in (motion_plan(fid) or {}).get("beats") or []
            if b.get("effect") in kinetic}


def fill_report(fid):
    """Measure the review render fetch_contact_sheet() left in /tmp.
    Returns (cells per beat, names of the beats under the line)."""
    mp4, vo = f"/tmp/{fid}-review.mp4", f"{VO_DIR}/vo-{fid}.json"
    if not (os.path.exists(mp4) and os.path.exists(vo)):
        return [], []
    typo = typographic_beats(fid)
    cells = [(b + TYPE_TAG if b in typo else b, c) for b, c in frame_fill(mp4, vo)]
    return cells, [b for b, c in cells
                   if c is not None and c < FILL_MIN_CELLS and not b.endswith(TYPE_TAG)]


def fill_text(cells):
    return ", ".join(f"{b} {'?' if c is None else c}/48"
                     + ("" if c is None or c >= FILL_MIN_CELLS or b.endswith(TYPE_TAG) else " ✗")
                     for b, c in cells)


# ── gate 5: the motion plan (owner, 2026-10-07) ─────────────────────
# The digest got editorial direction on 2026-10-05 (skill digest-motion: one
# effect per spoken sentence, one motion grammar, cross-day memory) and the
# owner asked for the same in the feature clips. The agent plans one effect per
# beat in shots/<id>.motion.json (skill scripts/remotion-video/skills/
# feature-motion) and stages it with <MotionInsert>; the host checks the plan
# against the catalog and the composition, and remembers what each clip used.
MOTION_CATALOG = f"{REPO}/scripts/video-processor/skills/digest-motion/effects.json"
MOTION_MIN_EFFECTS = 3
MOTION_RECENT = 3


def motion_catalog():
    try:
        d = json.load(open(MOTION_CATALOG))
        return {e["name"] for e in d.get("effects", []) if e.get("motion")}
    except (OSError, ValueError, KeyError):
        return set()


def motion_plan(fid):
    """Always a dict {"beats": [dict, ...]} or None. On 2026-12-09 an agent wrote
    b108's plan as a bare list; plan_effects() then raised AttributeError and
    the whole night died (FATAL) with zero clips — one bad file must not do that."""
    if is_scene(fid):
        return {"beats": scene_parts(scene_spec(fid))}
    try:
        plan = json.load(open(f"{SHOTS_DIR}/{fid}.motion.json"))
    except (OSError, ValueError):
        return None
    if isinstance(plan, list):
        plan = {"beats": plan}
    if not isinstance(plan, dict):
        return None
    beats = plan.get("beats")
    plan["beats"] = [b for b in beats if isinstance(b, dict)] if isinstance(beats, list) else []
    return plan


def plan_effects(plan):
    return [b.get("effect") for b in (plan or {}).get("beats") or []
            if b.get("effect") and str(b.get("effect")).lower() not in ("drawn", "none")]


def motion_ok(fid, src):
    """Gate 5 on the composition: plan present, catalog names, staged."""
    plan = motion_plan(fid)
    if not plan:
        return [f"shots/{fid}.motion.json is missing — plan one effect per beat first "
                "(scripts/remotion-video/skills/feature-motion/SKILL.md §1)"]
    try:
        nbeats = len(json.load(open(f"{VO_DIR}/vo-{fid}.json"))["timeline"])
    except (OSError, ValueError, KeyError):
        nbeats = 5
    effects = plan_effects(plan)
    cat = motion_catalog()
    probs = []
    bad = [e for e in effects if cat and e not in cat]
    if bad:
        probs.append("the motion plan names effects that are not in the catalog: " + ", ".join(bad))
    need = min(MOTION_MIN_EFFECTS, max(1, nbeats - 1))
    if len(set(effects)) < need:
        probs.append(f"the motion plan gives {len(set(effects))} beat(s) a catalog effect; "
                     f"at least {need} beats need one (feature-motion §1)")
    dup = sorted({e for e in effects if effects.count(e) > 1})
    if dup:
        probs.append("an effect is used twice in one clip: " + ", ".join(dup))
    missing = sorted(e for e in set(effects)
                     if not re.search(r'effect=\{?["\']%s["\']' % re.escape(e), src))
    if missing:
        probs.append("planned effects are not staged with <MotionInsert effect=…>: " + ", ".join(missing))
    spring_lines = [str(i) for i, line in enumerate(src.splitlines(), 1)
                    if re.search(r"\bspring\(", line)]
    if spring_lines:
        # 2026-10-09 p21: the fix round "found no spring()" because the call sat
        # in an old shared pop() helper — name the lines so the fix is exact.
        probs.append("spring() is retired — arrivals follow the motion grammar "
                     "(<Arrive kind=\"punch|wipe|rise\">, punchScale), feature-motion §3; "
                     f"remove every spring( call, also inside helpers (lines {', '.join(spring_lines[:8])})")
    return probs


def motion_data_ok(fid, path):
    """Gate 5b (2026-12-16): <MotionInsert> throws on frame 0 when an effect
    rejects its data (ratioBars with a 0, funnelAbsorption with 2 inputs), and
    two renders plus a quarantine were spent to learn it (k24, b106, k32, k33).
    tools/check-motion.cjs runs the effects' own hasData() on the source. If
    the checker itself cannot run, that is logged and the clip is not blamed."""
    try:
        r = subprocess.run(["sudo", "-u", "stuar", "node", "tools/check-motion.cjs", path],
                           cwd=RVID, capture_output=True, text=True, timeout=120)
    except (OSError, subprocess.SubprocessError) as exc:
        log(f"{fid}: check-motion did not run: {exc!r}")
        return []
    if r.returncode == 1 and r.stdout.strip():
        return r.stdout.strip().splitlines()
    if r.returncode != 0:
        log(f"{fid}: check-motion did not run: {r.stderr.strip()[:200]}")
    return []


def recent_motion(n=MOTION_RECENT):
    """What the last n published clips used — handed to the agent for variety."""
    out = psql("SELECT feature_id, motion_usage::text FROM features WHERE motion_usage IS NOT NULL "
               f"ORDER BY motion_usage->>'at' DESC LIMIT {n};")
    rows = []
    for line in (out or "").splitlines():
        fid, _, js = line.partition("|")
        try:
            u = json.loads(js)
        except ValueError:
            continue
        rows.append(f"{fid}: {', '.join(u.get('effects') or [])} (opened with {u.get('opener')})")
    return rows


def record_motion(fid):
    plan = motion_plan(fid)
    effects = plan_effects(plan)
    if not effects:
        return
    first = ((plan or {}).get("beats") or [{}])[0].get("effect")
    usage = json.dumps({"effects": effects, "opener": first,
                        "at": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    psql(f"UPDATE features SET motion_usage = '{usage}'::jsonb WHERE feature_id = '{fid}'")


def load_quarantine():
    try:
        return json.load(open(QUARANTINE))
    except (OSError, ValueError):
        return {}


def quarantine(fid, reason):
    q = load_quarantine()
    q[fid] = {"reason": reason, "at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    json.dump(q, open(QUARANTINE, "w"), indent=1, ensure_ascii=False)


def release(fid):
    q = load_quarantine()
    if fid in q:
        del q[fid]
        json.dump(q, open(QUARANTINE, "w"), indent=1, ensure_ascii=False)


def unregister(comp):
    """Drop a composition's import and <Composition> entry from Root.tsx."""
    root = open(ROOT_TSX).read()
    root = re.sub(rf'^import \{{ {comp} \}} from "[^"]+";\n', "", root, flags=re.M)
    root = re.sub(rf'\n?      <Composition\n        id="{comp}"\n.*?/>\n', "\n", root, flags=re.S)
    open(ROOT_TSX, "w").write(root)


def discard(p):
    """Undo ONE feature's uncommitted work. The old `git checkout -- src`
    reverted every feature's files at once, so one rejected clip wiped the
    night's other two out of the commit."""
    files = [comp_path(p["composition"]), scene_path(p["id"]), stage_path(p["id"])] \
        + [f"{SHOTS_DIR}/{p['id']}{x}.json" for x in ("", ".motion")]
    tracked = run("git ls-files -- " + " ".join(shlex.quote(f) for f in files),
                  cwd=REPO, check=False, user="stuar").split()
    for f in files:
        if os.path.relpath(f, REPO) in tracked:
            run(f"git checkout -q -- {shlex.quote(f)}", cwd=REPO, check=False, user="stuar")
        elif os.path.exists(f):
            os.remove(f)
    if p.get("newfile"):
        unregister(p["composition"])


def last_draws(n=2):
    """(archetype, mood) of the last n clips the factory made, from its own
    log — draw() only knew about the clips of the SAME night before, so two
    nights in a row could open with the same staging."""
    try:
        lines = [l for l in open(LOG, encoding="utf-8", errors="replace") if " picks: " in l]
        picks = json.loads(lines[-1].split(" picks: ", 1)[1])
        return [(p["archetype"], p["mood"]) for p in picks][-n:]
    except (OSError, ValueError, KeyError, IndexError):
        return []


def last_layouts(n=2):
    try:
        lines = [l for l in open(LOG, encoding="utf-8", errors="replace") if " picks: " in l]
        picks = json.loads(lines[-1].split(" picks: ", 1)[1])
        return [p["layout"] for p in picks if p.get("layout") and not p.get("finish")][-n:]
    except (OSError, ValueError, KeyError, IndexError):
        return []


def composition_for(fid):
    """Find the composition whose header claims this feature id."""
    out = run(f"grep -rl -E 'feature {fid}\\b' {RVID}/src/compositions/feature-demos/ "
              f"|| true", check=False)
    for line in out.splitlines():
        if line.endswith(".tsx"):
            return os.path.basename(line)[:-4]
    return None


ROOT_TSX = f"{RVID}/src/Root.tsx"


def ensure_registered(comp):
    """A stranded feature (k01 and g04 on 2026-09-16, v30 too) had its
    composition file and shots in git but no <Composition> entry in Root.tsx:
    the run that drew it died before the agent registered it, and the render it
    was sent "straight to" failed three times with "Could not find composition".
    Register it from the file header instead of trusting the marker."""
    root = open(ROOT_TSX).read()
    if f'id="{comp}"' in root:
        return True
    path = f"{RVID}/src/compositions/feature-demos/{comp}.tsx"
    if not os.path.exists(path):
        return False
    m = re.search(r"(\d+) frames @ 30fps", open(path).read(2000))
    if not m:
        return False
    frames = int(m.group(1))
    lines = root.split("\n")
    last_import = max(i for i, l in enumerate(lines) if l.startswith("import "))
    lines.insert(last_import + 1,
                 f'import {{ {comp} }} from "./compositions/feature-demos/{comp}";')
    root = "\n".join(lines)
    entry = (f'      <Composition\n        id="{comp}"\n        component={{{comp}}}\n'
             f'        durationInFrames={{{frames}}}\n        fps={{30}}\n'
             f'        width={{1280}}\n        height={{720}}\n      />\n\n')
    idx = root.rfind("    </>")
    root = root[:idx] + entry + root[idx:]
    open(ROOT_TSX, "w").write(root)
    log(f"{comp}: registered in Root.tsx ({frames} frames)")
    return True


def new_composition_name(fid, title):
    """A feature the factory picks for the first time (newest-first order,
    2026-09-07) has no composition yet. Name it from the title so the agent can
    create the file and register it in Root.tsx under exactly this id."""
    words = [w for w in re.sub(r"[^A-Za-z0-9 ]", " ", title.replace("'", "")).split()
             if len(w) > 1 and w.lower() not in {"a", "an", "the", "of", "to", "in", "on", "for",
                                  "and", "or", "my", "now", "not", "it", "its",
                                  "with", "from", "by", "that", "this", "is", "are",
                                  "feature", "features"}]
    core = "".join(w[:1].upper() + w[1:].lower() for w in words[:4]) or "Clip"
    return f"Feature{core}{fid.upper()}"


def draw(fid, recent):
    """STEP 0 of the batch brief: archetype and mood from the id, never
    repeating either of the last two clips."""
    idx = sum(ord(c) for c in fid) % 8
    while ARCHETYPES[idx] in [r[0] for r in recent[-2:]]:
        idx = (idx + 1) % 8
    h = 0
    for ch in fid:
        h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    m = h % 5
    while MOODS[m] in [r[1] for r in recent[-2:]]:
        m = (m + 1) % 5
    return ARCHETYPES[idx], MOODS[m]


def wake(prompt, tag):
    """Queue a one-off task for the vitalii-no agent, due now."""
    now = datetime.now(timezone.utc)
    tid = f"task-{int(now.timestamp()*1000)}-{tag}{random.randint(1000,9999)}"
    content = json.dumps({
        "prompt": prompt,
        "script": "node --input-type=module -e "
                  "'console.log(JSON.stringify({wakeAgent:true,data:{}}))'",
    })
    c = sqlite3.connect(INBOUND)
    cur = c.cursor()
    seq = (cur.execute("select coalesce(max(seq),0)+1 from messages_in")
              .fetchone()[0])
    cur.execute(
        "insert into messages_in (id,seq,kind,timestamp,status,process_after,"
        "recurrence,series_id,tries,trigger,platform_id,channel_type,thread_id,"
        "content) values (?,?,'task',?,'pending',?,NULL,?,0,1,NULL,NULL,NULL,?)",
        (tid, seq, now.strftime("%Y-%m-%d %H:%M:%S"),
         now.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
         tid, content))
    c.commit(); c.close()
    global _WAKE_ROWID
    try:
        oc = sqlite3.connect(OUTBOUND)
        _WAKE_ROWID = oc.execute("select coalesce(max(rowid),0) from messages_out").fetchone()[0]
        oc.close()
    except sqlite3.Error:
        pass
    log(f"queued {tid}")
    return tid


AGENT_DIR = INBOUND.split("/sess-")[0]
OUTBOUND = INBOUND.replace("inbound.db", "outbound.db")


CONTAINER_PREFIX = "nanoclaw-v2-vitalii-no-"
HEARTBEAT = os.path.join(os.path.dirname(INBOUND), ".heartbeat")
QUIET_S = 40


def fresh_session(what):
    """Give the next wave an agent that remembers nothing.

    Until 2026-12-25 this only moved the transcript file and pinged. A warm container
    keeps its query stream open for ever (poll-loop.ts: "we do NOT force-end the stream
    on silence") and pushes every new task into the SAME conversation, so the script
    editor's second round answered "the b7 fix holds up", and every "blind" viewer may
    have remembered making the clip. The only real reset: let the agent fall quiet, stop
    its container, drop the stored conversation id. The next wake starts a cold one."""
    deadline = time.time() + 6 * 60
    while time.time() < deadline:
        try:
            idle = time.time() - os.path.getmtime(HEARTBEAT)
        except OSError:
            break
        if idle >= QUIET_S:
            break
        time.sleep(5)
    else:
        log(f"the agent is still busy after 6 min before {what}; stopping it anyway")
    names = [n for n in run("docker ps --format '{{.Names}}'", check=False).split()
             if n.startswith(CONTAINER_PREFIX)]
    for n in names:
        run(f"docker stop -t 20 {shlex.quote(n)}", check=False)
    c = sqlite3.connect(OUTBOUND, timeout=30)
    gone = c.execute("delete from session_state where key like 'continuation:%'").rowcount
    c.commit(); c.close()
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    for f in glob.glob(f"{AGENT_DIR}/.claude-shared/projects/-workspace-agent/*.jsonl"):
        os.rename(f, f"{AGENT_DIR}/.claude-shared/projects/{os.path.basename(f)[:-6]}-ROTATED-{stamp}.jsonl.bak")
    log(f"cold agent for {what}: stopped {len(names)} container(s), dropped {gone} stored conversation(s)")
    return True


API = "https://api.github.com/repos/SmmShaman/vitalii-no-platform/actions"


def clip_runs(tok, fid):
    """Ids of this feature's recent runs, newest first. The workflow's run-name
    carries the feature id, so a run that shows up late is never taken for
    another feature's."""
    try:
        runs = json.loads(run(f'curl -s --max-time 30 -H "Authorization: Bearer {tok}" '
                              f'"{API}/workflows/feature-clip.yml/runs?per_page=30"', check=False))
        return [w["id"] for w in runs.get("workflow_runs") or []
                if (w.get("display_title") or "").startswith(f"Feature clip {fid} ")]
    except (ValueError, KeyError, AttributeError, TypeError):
        return []


def run_and_wait(fid, comp, upload, timeout=25 * 60):
    """Fire a render and block until GitHub finishes it. Returns (run id, conclusion).

    The run id is claimed by watching for one of this feature that did not exist
    before the dispatch. GitHub accepted a dispatch on 2026-12-25 and listed the
    run seven minutes later, so the wait is fifteen, not two."""
    tok = gh_token()
    before = set(clip_runs(tok, fid))
    code = dispatch(fid, comp, mode="render", upload=upload)
    if code != "204":
        log(f"{fid}: GitHub refused the dispatch — HTTP {code}")
    rid = None
    listed_by = time.time() + (15 * 60 if code == "204" else 0)
    while time.time() < listed_by:
        time.sleep(10)
        new = [i for i in clip_runs(tok, fid) if i not in before]
        if new:
            rid = new[0]
            break
    if rid is None:
        log(f"{fid}: no new run appeared after dispatch")
        return None, "not_started"
    deadline = time.time() + timeout
    while time.time() < deadline:
        r = json.loads(run(f'curl -s -H "Authorization: Bearer {tok}" "{API}/runs/{rid}"'))
        if r["status"] == "completed":
            log(f"{fid}: run {rid} -> {r['conclusion']}")
            return rid, r["conclusion"]
        time.sleep(30)
    log(f"{fid}: run {rid} did not finish in time")
    return rid, "timed_out"


def fetch_contact_sheet(rid, fid):
    """Put the rendered contact sheet where the agent can open it."""
    tok = gh_token()
    arts = json.loads(run(f'curl -s -H "Authorization: Bearer {tok}" '
                          f'"{API}/runs/{rid}/artifacts"'))
    for a in arts.get("artifacts", []):
        if a["name"] == f"feature-{fid}":
            zp = f"/tmp/{fid}-art.zip"
            run(f'curl -sL -H "Authorization: Bearer {tok}" '
                f'-o {zp} "{a["archive_download_url"]}"')
            run(f"cd {MARKER_DIR} && unzip -o -q {zp} 'contact-*.jpg' && "
                f"chown stuar:stuar {MARKER_DIR}/contact-{fid}.jpg")
            # the layout audit; a stale report of an earlier render must not count
            rep = f"{MARKER_DIR}/audit-{fid}.json"
            if os.path.exists(rep):
                os.remove(rep)
            run(f"cd {MARKER_DIR} && unzip -o -q {zp} 'audit-{fid}.json' && "
                f"chown stuar:stuar {rep}", check=False)
            # the clip itself, for the frame-fill gate
            run(f"cd /tmp && unzip -o -q {zp} 'feature-{fid}.mp4' && "
                f"mv -f /tmp/feature-{fid}.mp4 /tmp/{fid}-review.mp4", check=False)
            return f"{MARKER_DIR}/contact-{fid}.jpg"
    return None


QUOTA_SIGNS = ("out of extra usage", "usage limit", "hit your limit", "rate limit")
_WAKE_ROWID = 0


def agent_quota_hit():
    """The subscription behind every agent on this VPS is shared; when it runs
    dry the agent's task is marked completed and the only trace is one line in
    messages_out ("You're out of extra usage · resets 6:30pm (UTC)", 2026-09-07
    15:54). Returns that text, or None."""
    try:
        c = sqlite3.connect(OUTBOUND)
        rows = c.execute("select content from messages_out where rowid > ?",
                         (_WAKE_ROWID,)).fetchall()
        c.close()
    except sqlite3.Error:
        return None
    for (content,) in rows:
        low = content.lower()
        if any(sign in low for sign in QUOTA_SIGNS):
            try:
                return json.loads(content).get("text", content)[:160]
            except ValueError:
                return content[:160]
    return None


# 2026-10-12: every wave-B "TIMED OUT after 2700s" of 08-12.10 was the agent
# dying 9-25 min in with "Prompt is too long" (Claude Code's blocking limit:
# AUTO_COMPACT_WINDOW 165k - 20k output reserve - 3k = 142k; a burst of
# parallel file reads plus a 7k-token thinking turn jumped from under the
# compaction line straight past it). The task is then marked done and nothing
# more happens, so waiting out the timeout only burns the night.
# The limit itself was moved the same day for this agent group only:
# .claude-shared/settings.json env CLAUDE_CODE_AUTO_COMPACT_WINDOW=190000 +
# CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=78 -> compaction still at ~132k, blocking at ~167k.
_AGENT_FAIL = {"context": False}


def agent_context_hit():
    try:
        c = sqlite3.connect(OUTBOUND)
        rows = c.execute("select content from messages_out where rowid > ?",
                         (_WAKE_ROWID,)).fetchall()
        c.close()
    except sqlite3.Error:
        return False
    return any("prompt is too long" in content.lower() for (content,) in rows)


def wait_for(path, timeout, what):
    deadline = time.time() + timeout
    _AGENT_FAIL["context"] = False
    while time.time() < deadline:
        if os.path.exists(path):
            log(f"{what}: marker appeared after "
                f"{int(timeout - (deadline - time.time()))}s")
            return True
        hit = agent_quota_hit()
        if hit:
            log(f"{what}: agent reports the subscription is exhausted — {hit}")
            telegram(f"🏭 Завод став на {what}: підписка Claude вичерпана "
                     f"(«{hit}»). Нічого не рендерю; наступний прогін за таймером.")
            return False
        if agent_context_hit() and not os.path.exists(path):
            _AGENT_FAIL["context"] = True
            log(f"{what}: agent ran out of context (\"Prompt is too long\") after "
                f"{int(timeout - (deadline - time.time()))}s — not waiting out the timeout")
            return False
        time.sleep(30)
    log(f"{what}: TIMED OUT after {timeout}s")
    return False


def git(cmd):
    return run(f"git {cmd}", cwd=REPO, user="stuar")


def push():
    """origin may have moved while the agent worked (2026-09-07: a fix pushed
    from the PC mid-run made the narration push fail with "fetch first" and
    killed the night). Rebase our commits on top of origin first.

    2026-09-16: `git pull --rebase origin main` died with "Cannot rebase onto
    multiple branches" — FETCH_HEAD is shared with the agent container that
    mounts this clone and a concurrent fetch there left two merge heads in it.
    Rebase onto the remote-tracking ref instead (never reads FETCH_HEAD) and
    retry once before giving up."""
    for attempt in (1, 2):
        try:
            git("fetch -q origin main")
            git("rebase -q origin/main")
            git("push -q origin main")
            return
        except RuntimeError as exc:
            run("git rebase --abort", cwd=REPO, check=False, user="stuar")
            if attempt == 2:
                raise
            log(f"push: attempt {attempt} failed ({redact(str(exc))[:160]!r}); retrying in 20s")
            time.sleep(20)


QUOTA_FILE = "/home/stuar/nanoclaw-v2/data/quota.json"


def quota_until_ms():
    """nanoclaw records the subscription reset time it last saw from any agent
    (data/quota.json, written by its quota guard). While that is in the future
    every wake would only produce another 'out of extra usage' line."""
    try:
        d = json.load(open(QUOTA_FILE))
        until = float(d.get("untilMs", 0))
    except (OSError, ValueError, TypeError):
        return None
    return until if until > time.time() * 1000 else None


def main():
    q = quota_until_ms()
    if q:
        log("subscription quota exhausted until "
            f"{time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime(q / 1000))} — skipping this run quietly")
        return 0
    if os.path.exists(LOCK):
        # A run killed by systemd (TimeoutStartSec -> SIGTERM) never reaches the
        # finally below, so the lock can outlive its owner. Trust it only while
        # the pid inside is still alive.
        try:
            os.kill(int(open(LOCK).read().strip()), 0)
            log("another run holds the lock — exiting")
            return 0
        except (ValueError, ProcessLookupError, PermissionError, OSError):
            log("stale lock from a dead run — removing it")
            os.remove(LOCK)
    open(LOCK, "w").write(str(os.getpid()))
    load_tts_env()
    try:
        # --viewer=<id> --mp4=<path>: run only the blind viewer on a finished
        # clip (a test of the gate, or a second opinion on a published clip).
        viewer_id = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--viewer=")), None)
        if viewer_id:
            mp4 = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--mp4=")), None)
            os.makedirs(MARKER_DIR, exist_ok=True)
            run(f"chown -R stuar:stuar {MARKER_DIR}")
            stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
            v = wave_d({"id": viewer_id}, stamp, 1, mp4)
            print(json.dumps(v, ensure_ascii=False, indent=1))
            print("PASS" if v and viewer_pass(v) else "FAIL")
            return 0 if v and viewer_pass(v) else 1

        # --silent=<id> --mp4=<path>: the silent viewer alone, on any finished clip
        # of a feature that has a scenario (to know what a score is worth).
        silent_id = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--silent=")), None)
        if silent_id:
            mp4 = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--mp4=")), None)
            v = silent_view({"id": silent_id}, datetime.now(timezone.utc).strftime("%Y%m%d-%H%M"), "x", mp4)
            print(json.dumps(v, ensure_ascii=False, indent=1))
            return 0 if v else 1

        runway = int(psql("SELECT count(*) FROM features WHERE demo_style='bright' "
                          "AND bright_posted_at IS NULL AND status='published';"))
        log(f"runway = {runway}")
        if runway > RUNWAY_CEILING:
            log(f"runway above ceiling {RUNWAY_CEILING} — publishing may have "
                f"stopped; making nothing tonight")
            telegram(f"🏭 Завод пропустив ніч: запас {runway} кліпів вище стелі "
                     f"{RUNWAY_CEILING}. Схоже, публікація зупинилась — перевір публікатор.")
            return 0

        git("fetch origin --quiet && git reset --hard origin/main --quiet")
        # The agent runs as uid 1000 inside its container, which is stuar out
        # here. A marker dir created by root is invisible to it in the only way
        # that matters: it can read the path and cannot write the file.
        os.makedirs(MARKER_DIR, exist_ok=True)
        run(f"chown -R stuar:stuar {MARKER_DIR}")

        # Two honest markers, both files in git: beats-<id>.json exists exactly
        # when this factory has voiced a feature; shots/<id>.json exists exactly
        # when it has been re-shot in the live style. youtube_video_id is neither
        # (the upload runs hours later), which is how p21-p23 were re-rendered
        # two nights running before 2026-09-05.
        voiced = {f[len("beats-"):-len(".json")]
                  for f in os.listdir(VO_DIR) if f.startswith("beats-")}
        # Beats alone do not make a feature "voiced": a run killed between
        # wave A and wave B (2026-09-07) left beats-v32.json behind, and the
        # next run filed v32 under re-shoots — behind 14 older features —
        # instead of new. Only beats + a composition count.
        voiced = {f for f in voiced if composition_for(f)}
        os.makedirs(SHOTS_DIR, exist_ok=True)
        live = {f[:-len(".json")] for f in os.listdir(SHOTS_DIR) if f.endswith(".json")}
        # A quarantined clip (failed the frame-fill gate after its self-review)
        # has its files in git but is not live in any sense that matters: it
        # goes back through wave B as a re-shoot instead of straight to render.
        quar = load_quarantine()
        if quar:
            log(f"quarantined: {sorted(quar)}")
        live |= {f[:-len(".stage.json")] for f in os.listdir(SHOTS_DIR) if f.endswith(".stage.json")}
        live -= set(quar)
        rows = [r.split("|") for r in psql(FEATURES_SQL).splitlines() if r]
        bright = {r[0] for r in rows if r[1] == "bright"}
        stranded = (voiced & live) - bright
        # --only=<id>: re-shoot exactly this feature (a comparison render for
        # the owner, or a hand-picked redo); with --no-publish the clip is
        # rendered and kept under COMPARE_DIR, R2 and the DB untouched.
        only = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--only=")), None)
        no_publish = "--no-publish" in sys.argv
        story_only = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--story=")), None)
        held = set(load_hold())
        if held:
            log(f"on hold for the owner: {sorted(held)}")
        stranded -= held
        if story_only:
            chosen, stranded = [r for r in rows if r[0] in story_only], set()
        elif only:
            chosen = [r for r in rows if r[0] == only]
            stranded = set()
            if not chosen:
                log(f"--only={only}: no published feature with that id")
                return 1
        else:
            chosen = choose([r for r in rows if r[0] not in held], voiced, live, runway, stranded)
        log(f"voiced: {len(voiced)}, live: {len(live)}, published: {len(rows)}, "
            f"stranded: {sorted(stranded)}; picking {len(chosen)}")
        picks = []
        recent = last_draws()
        recent_layouts = last_layouts()
        for row in chosen:
            fid, style, title = row[0], row[1], row[2]
            finish = fid in stranded
            # A stranded feature is NEW material for the publisher: not a redo,
            # so it gets its queue row and its YouTube upload like any new clip.
            redo = fid in voiced and not finish
            comp = composition_for(fid)
            newfile = comp is None
            if newfile:
                comp = new_composition_name(fid, title)
                log(f"{fid}: no composition yet -> agent will create {comp}.tsx")
            arche, mood = draw(fid, recent)
            recent.append((arche, mood))
            layout = LAYOUTS[(sum(ord(c) for c in fid)) % len(LAYOUTS)]
            while layout in recent_layouts[-2:]:
                layout = LAYOUTS[(LAYOUTS.index(layout) + 1) % len(LAYOUTS)]
            if not finish:
                recent_layouts.append(layout)
            urls = recordable_urls(row)
            picks.append({"id": fid, "style": style, "title": title, "redo": redo,
                          "composition": comp, "newfile": newfile, "archetype": arche,
                          "mood": mood, "layout": layout, "urls": urls, "youtube": bool(row[7]), "yt_id": row[7],
                          "finish": finish, "slug": row[3], "repo": row[4],
                          "commits": row[5], "created": row[8], "project": row[9],
                          "name": row[10] if len(row) > 10 else "",
                          "desc": row[11] if len(row) > 11 else ""})
            if finish:
                log(f"{fid}: stranded (voiced + drawn, never published) -> straight to render")
        if not picks:
            log("nothing left to make")
            telegram("🏭 Завод: усі фічі вже зняті в новому стилі. Черга вичерпана.")
            return 0
        log("picks: " + json.dumps(picks, ensure_ascii=False))
        if "--plan" in sys.argv:
            print(json.dumps(picks, ensure_ascii=False, indent=1))
            return 0

        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
        if story_only:
            good = []
            for p in picks:
                if wave_s(p, stamp):
                    good.append(p["id"])
                elif os.path.exists(story_path(p["id"])):
                    os.rename(story_path(p["id"]), f"{MARKER_DIR}/story-{p['id']}-rejected-{stamp}.json")
            git("add -A scripts/remotion-video/vo-scripts/feature-vo")
            git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                'commit -q -m "feat(feature-story): scenarios" || true')
            push()
            log(f"--story: approved {good or 'none'} of {[p['id'] for p in picks]}")
            return 0
        if no_publish:
            for p in picks:
                hold(p["id"], "made for the owner to look at (--no-publish)")
                # yesterday's render must not pass for tonight's
                run(f"rm -f /tmp/{p['id']}-review.mp4", check=False)

        # ── wave S: the scenario, and the narration out of it ────────────
        # Also for a re-shoot: the old narration IS the retold article, a new
        # picture over it stays an illustrated article (b25, 2026-12-25).
        written = []
        for p in picks:
            if p["finish"]:
                written.append(p)
                continue
            # only a scenario that reached git was approved by the editor
            have = load_story(p["id"]) if run(f"git ls-files -- {shlex.quote(story_path(p['id']))}",
                                              cwd=REPO, user="stuar") else None
            if have and write_facts(p) and not story_ok(p["id"]):
                log(f"{p['id']}: the approved scenario \"{have['episode']}\" is in git, using it")
            elif not wave_s(p, stamp):
                log(f"{p['id']}: no scenario passed — dropped for tonight")
                telegram(f"🏭 {p['id']}: сценарій не пройшов редактора. Цієї ночі пропущено.")
                if os.path.exists(story_path(p["id"])):
                    os.rename(story_path(p["id"]), f"{MARKER_DIR}/story-{p['id']}-rejected-{stamp}.json")
                continue
            narration_from_story(p["id"])
            written.append(p)
        picks = written
        if not picks:
            telegram("🏭 Завод: жоден сценарій не пройшов редактора. Нічого не опубліковано.")
            return 1

        # ── host: measure ────────────────────────────────────────────────
        tables = []
        for p in picks:
            beats = f"{VO_DIR}/beats-{p['id']}.json"
            if not os.path.exists(beats):
                log(f"{p['id']}: no beats file — dropping from tonight's batch")
                continue
            vo_path = f"{VO_DIR}/vo-{p['id']}.json"
            if os.path.exists(vo_path):
                # The picture is rewritten against the SAME windows the runner
                # will verify the rebuilt voice against — never re-measure here.
                # (Also true for a new feature whose beats survived a killed run.)
                m = json.load(open(vo_path))
                log(f"{p['id']}: keeping the committed measurement")
            else:
                out = run(f"cd {RVID} && VO_OUT_ROOT=/root/feature-demos python3 "
                          f"vo-scripts/vo-beats.py {beats}")
                m = json.loads(out)
                open(vo_path, "w").write(json.dumps(m, indent=1))
            p["frames"] = m["durationInFrames"]
            rowsmd = "\n".join(
                f"| {b['beat']} | {b['start_f']}–{b['end_f']} | {b['text']} |"
                for b in m["timeline"])
            p["table"] = (
                f"### {p['id']} — `{p['composition']}` — durationInFrames = "
                f"**{m['durationInFrames']}**"
                + f"\nmood **{p['mood']}**\n\n"
                f"| beat | frames | words |\n|---|---|---|\n{rowsmd}\n")
            tables.append(p["table"])
            log(f"{p['id']}: measured {m['durationInFrames']} frames")
        picks = [p for p in picks if "frames" in p]
        if not picks:
            telegram("🏭 Завод: жодного виміру не вийшло. Нічого не опубліковано.")
            return 1

        git("add -A scripts/remotion-video/vo-scripts/feature-vo")
        git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
            'commit -q -m "feat(feature-vo): narration measured for tonight\'s batch" '
            '|| true')
        push()

        # ── wave B: the pictures — ONE feature per task ──────────────────
        # A brief for three features (two of them new files) overflowed the
        # agent's context twice (2026-09-07 15:54 and 23:16 UTC). One feature
        # per conversation keeps every request small; a feature that still
        # fails is dropped alone instead of taking the night with it.
        drawn = []
        for p in picks:
            if p.get("finish"):
                # composition + shots already in git — but make sure Root.tsx
                # knows the composition, or the render dies (2026-09-16 k01/g04)
                if ensure_registered(p["composition"]):
                    drawn.append(p)
                else:
                    log(f"{p['id']}: composition file missing or unreadable — dropped")
                continue
            if "--keep-stage" in sys.argv and is_stage(p["id"]) and not stage_ok(p["id"]):
                log(f"{p['id']}: --keep-stage, the staging in git is used as it is")
                p["kept"] = True
                if write_wrapper(p):
                    drawn.append(p)
                continue
            mark = f"{MARKER_DIR}/waveB-{stamp}-{p['id']}.done"
            fresh_session(f"wave B {p['id']}")
            brief = STAGE_PROMPT.format(table=p["table"], marker=to_container(mark), rvid=CONTAINER_RVID,
                                        fid=p["id"], story=json.dumps(load_story(p["id"]), ensure_ascii=False, indent=1))
            wake(brief, "wb")
            ok = wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave B {p['id']}")
            if not ok and _AGENT_FAIL["context"]:
                log(f"{p['id']}: wave B retry on a fresh conversation (lean reading)")
                fresh_session(f"wave B {p['id']} retry")
                wake(brief + WAVE_B_RETRY, "wbr")
                ok = wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave B {p['id']} retry")
            if ok and is_stage(p["id"]):
                write_wrapper(p)
                drawn.append(p)
            else:
                log(f"{p['id']}: dropped — stage file not delivered")
        picks = drawn
        if not picks:
            telegram("🏭 Завод став на хвилі B: агент не дописав жодної композиції. "
                     "Озвучка збережена, кліпи НЕ відрендерені.")
            return 1

        # A clip without a valid shots file is a drawn clip — not the rule any
        # more. Check the spec and every URL here, where it is cheap, instead of
        # discovering a 404 inside a 25-minute render.
        kept = []
        for p in picks:
            probs = shots_ok(p["id"])
            if probs:
                log(f"{p['id']}: shots file rejected — " + "; ".join(probs))
                telegram(f"🏭 {p['id']}: агент не дав чинного shots/{p['id']}.json "
                         f"({'; '.join(probs)[:200]}). Кліп цієї ночі пропущено.")
                discard(p)
                continue
            kept.append(p)
        picks = kept
        if not picks:
            telegram("🏭 Завод: жоден кліп не пройшов перевірку shots-файлів. Нічого не опубліковано.")
            return 1

        # ── directing gates on the composition (2026-09-21) ─────────────
        # Archetype named and matching the draw, hero-number really a hero,
        # last beat not the feature's own page, ZWJ emoji reduced. One fix
        # round per clip, then the clip is discarded for the night.
        kept = []
        for p in picks:
            try:
                probs = composition_ok(p["id"], p["composition"], p["archetype"], p["slug"])
            except Exception as exc:  # one broken feature must not kill the night
                probs = [f"gate crashed: {exc!r}"]
            if probs:
                log(f"{p['id']}: directing gate — " + "; ".join(probs))
                mark = f"{MARKER_DIR}/waveB2-{stamp}-{p['id']}.done"
                fresh_session(f"wave B2 {p['id']}")
                if is_stage(p["id"]):
                    brief = stage_fix(p, mark, "the stage check refused the file", probs)
                elif is_scene(p["id"]):
                    brief = SCENE_FIX_PROMPT.format(
                        fid=p["id"], rvid=CONTAINER_RVID, marker=to_container(mark),
                        why="the content check refused the scene file",
                        problems="\n".join(f"- {x}" for x in probs), materials=materials(p))
                else:
                    brief = WAVE_B2_PROMPT.format(fid=p["id"], comp=p["composition"],
                                                  archetype=p["archetype"], mood=p["mood"],
                                                  problems="\n".join(f"- {x}" for x in probs),
                                                  marker=to_container(mark), rvid=CONTAINER_RVID)
                wake(brief, "wb2")
                if wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave B2 {p['id']}"):
                    try:
                        probs = composition_ok(p["id"], p["composition"], p["archetype"], p["slug"]) \
                            + shots_ok(p["id"])
                    except Exception as exc:
                        probs = [f"gate crashed: {exc!r}"]
            if probs:
                log(f"{p['id']}: directing gate failed twice — dropped: " + "; ".join(probs))
                telegram(f"🏭 {p['id']}: кліп не пройшов режисерську перевірку двічі "
                         f"({'; '.join(probs)[:300]}). Цієї ночі пропущено; фіча лишається в пулі.")
                discard(p)
                continue
            kept.append(p)
        picks = kept
        if not picks:
            telegram("🏭 Завод: жоден кліп не пройшов режисерську перевірку. Нічого не опубліковано.")
            return 1

        git("add -A scripts/remotion-video/src")
        git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
            'commit -q -m "feat(feature-demos): tonight\'s clips" || true')
        push()

        # ── wave C: the agent looks at its own work ──────────────────────
        # The gap that cost three rework rounds on 2026-09-03 is that an agent
        # writes a clip blind and never sees a frame of it. Every standard that
        # is not spelled out in the brief therefore surfaces only on a human's
        # screen, after the fact. So: render once without publishing, hand each
        # agent its own contact sheet, let it fix what it can see, then publish.
        sheets = []
        for p in picks:
            rid, concl = run_and_wait(p["id"], p["composition"], upload="false")
            p["review_run"] = rid
            if concl != "success" or rid is None:
                log(f"{p['id']}: review render {concl} — skipping self-check")
                continue
            sheet = fetch_contact_sheet(rid, p["id"])
            if sheet:
                sheets.append((p, sheet))
                log(f"{p['id']}: contact sheet at {sheet}")
                # gate 3, measured: the agent gets numbers, not an opinion
                p["fill"], p["fill_bad"] = fill_report(p["id"])
                if p["fill"]:
                    log(f"{p['id']}: frame fill {fill_text(p['fill'])}")

        # an episode is reviewed by its own director from a dense film strip
        for p, _ in [x for x in sheets if is_stage(x[0]["id"]) and not x[0].get("kept")]:
            strips = film_strip(p["id"])
            mark = f"{MARKER_DIR}/waveC-{stamp}-{p['id']}.done"
            fresh_session(f"wave C {p['id']}")
            wake(STAGE_REVIEW_PROMPT.format(
                fid=p["id"], rvid=CONTAINER_RVID, marker=to_container(mark), step=STRIP_STEP_S,
                sheets="\n".join(to_container(x) for x in strips), audit=audit_text(p["id"]),
                story=json.dumps(load_story(p["id"]), ensure_ascii=False, indent=1)), "wc")
            if wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave C {p['id']}") and (probs := stage_ok(p["id"])):
                log(f"{p['id']}: self-review broke the stage file, keeping the previous one: " + "; ".join(probs[:3]))
                run(f"git checkout -q -- {shlex.quote(stage_path(p['id']))}", cwd=REPO, check=False, user="stuar")
        if any(is_stage(p["id"]) for p, _ in sheets):
            git("add -A scripts/remotion-video/src")
            git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                'commit -q -m "fix(feature-demos): self-review pass" || true')
            push()
        sheets = [x for x in sheets if not is_stage(x[0]["id"])]
        if sheets:
            listing = "\n".join(
                f"- **{p['id']}** — file to edit: `src/compositions/feature-demos/"
                + (f"shots/{p['id']}.scene.json" if is_scene(p["id"]) else f"{p['composition']}.tsx")
                + f"` — your frames: `{to_container(sheet)}`"
                + audit_text(p["id"])
                + (f"\n  measured frame fill at each beat's reading hold (cells of 48 touched; "
                   f"{FILL_MIN_CELLS} is the line): {fill_text(p['fill'])}"
                   + (" — the ✗ beats are EMPTY; fill the canvas there" if p.get("fill_bad") else "")
                   # not for a scene clip: the kit sets the margins, and on 2026-12-25
                   # this line made the agent swap a good diagram for a list
                   if p.get("fill") and not is_scene(p["id"]) else "")
                for p, sheet in sheets)
            mark_c = f"{MARKER_DIR}/waveC-{stamp}.done"
            fresh_session("wave C")
            wake(WAVE_C_PROMPT.format(listing=listing, marker=to_container(mark_c),
                                      rvid=CONTAINER_RVID), "wc")
            if wait_for(mark_c, WAVE_B_TIMEOUT, "wave C"):
                for p, _ in sheets:
                    # a self-review that breaks the content must not cost the clip
                    if is_scene(p["id"]) and (probs := scene_ok(p["id"])):
                        log(f"{p['id']}: self-review broke the scene file, keeping the previous one: "
                            + "; ".join(probs[:3]))
                        run(f"git checkout -q -- {shlex.quote(scene_path(p['id']))}",
                            cwd=REPO, check=False, user="stuar")
                git("add -A scripts/remotion-video/src")
                git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                    'commit -q -m "fix(feature-demos): self-review pass" || true')
                push()
            else:
                log("wave C timed out — publishing the clips as they stand")

        # ── gate 3 after the self-review: re-render what was empty ───────
        # A clip whose frames were empty before wave C is rendered once more
        # and measured again. Still empty (two or more beats under the line)
        # → quarantined: not published tonight, re-shot through wave B on a
        # later night. With --no-publish every clip is re-rendered and kept
        # under COMPARE_DIR for the owner to look at.
        # Since wave D exists (2026-09-21) every clip is rendered once more
        # after the self-review, because the viewer must see the picture that
        # will actually ship, not the one wave C was fixing.
        def rerender(p):
            rid, concl = run_and_wait(p["id"], p["composition"], upload="false")
            if concl != "success" or rid is None:
                log(f"{p['id']}: re-check render {concl}")
                return False
            fetch_contact_sheet(rid, p["id"])
            cells, bad = fill_report(p["id"])
            log(f"{p['id']}: frame fill {fill_text(cells)}")
            rep = audit_report(p["id"])
            if rep is None:
                p["gate_fail"] = "the layout audit left no report"
                return False
            log(f"{p['id']}: layout audit — {len(rep[0])} blocking, {len(rep[1])} warnings"
                + ("" if not rep[0] else ": " + " | ".join(rep[0][:6])))
            if rep[0]:
                p["audit_block"] = rep[0]
                p["gate_fail"] = "text a viewer cannot read: " + "; ".join(rep[0][:4])
                return False
            # the kit fills its own slots; the cell count judges hand-placed clips
            if len(bad) > FILL_MAX_BAD and not is_scene(p["id"]) and not is_stage(p["id"]):
                p["gate_fail"] = f"empty frames after self-review: {fill_text(cells)}"
                return False
            return True

        def fix_audit(p):
            """One repair round for what the audit found, then a new render."""
            found = p.pop("audit_block")
            p.pop("gate_fail", None)
            mark = f"{MARKER_DIR}/waveE-{stamp}-{p['id']}.done"
            fresh_session(f"wave E {p['id']}")
            scene = is_scene(p["id"])
            tmpl = SCENE_FIX_PROMPT if scene else LEGACY_FIX_PROMPT
            wake(stage_fix(p, mark, "the layout audit found something a viewer cannot read or see", found)
                 if is_stage(p["id"]) else tmpl.format(fid=p["id"], comp=p["composition"], rvid=CONTAINER_RVID,
                             why="the layout audit found text a viewer cannot read",
                             problems="\n".join(f"- {x}" for x in found),
                             materials=materials(p), marker=to_container(mark)), "we")
            if not wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave E {p['id']}"):
                p["gate_fail"] = "the audit fix did not arrive"
                return False
            probs = composition_ok(p["id"], p["composition"], p["archetype"], p["slug"]) + shots_ok(p["id"])
            if probs:
                p["gate_fail"] = "after the audit fix: " + "; ".join(probs)
                return False
            git("add -A scripts/remotion-video/src")
            git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                'commit -q -m "fix(feature-demos): layout audit pass" || true')
            push()
            return rerender(p)

        def silent_gate(p):
            """One repair at most, and the better version stays: on b25 the repair
            brought six points down to four."""
            path = stage_path(p["id"])

            def commit(what):
                git("add -A scripts/remotion-video/src")
                git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                    f'commit -q -m "fix(feature-demos): {what}" || true')
                push()

            v = silent_view(p, stamp, "1")
            best = silent_score(v)
            if v is None:
                p["gate_fail"] = "the silent viewer gave no verdict"
                return False
            if best < SILENT_GOAL:
                before = open(path, encoding="utf-8").read()
                mark = f"{MARKER_DIR}/silentfix1-{stamp}-{p['id']}.done"
                fresh_session(f"silent fix {p['id']}")
                wake(stage_fix(p, mark, "a viewer without sound could not follow the story",
                               json.dumps(v, ensure_ascii=False, indent=1)[:6000]), "sf")
                done = wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"silent fix {p['id']}") and not stage_ok(p["id"])
                after = 0
                if done:
                    commit("clearer without sound")
                    if rerender(p):
                        v2 = silent_view(p, stamp, "2")
                        after = silent_score(v2)
                        v = v2 if after >= best else v
                if not done or after < best:
                    log(f"{p['id']}: the repair did not help ({best} -> {after}), the version before it stays")
                    open(path, "w", encoding="utf-8").write(before)
                    p.pop("gate_fail", None)
                    commit("back to the better staging")
                    if not rerender(p):
                        p.setdefault("gate_fail", "render of the earlier staging failed")
                        return False
                best = max(best, after)
            p["silent"] = v
            if best < SILENT_FLOOR:
                p["gate_fail"] = f"not understood without sound: {v.get('scores')}"
                return False
            return True

        for p in picks:
            if not rerender(p) and not (p.get("audit_block") and fix_audit(p)):
                if not p.get("gate_fail"):
                    p["gate_fail"] = "re-check render failed"
                continue
            # ── silent viewer: the film must work with the sound off ─────
            if is_stage(p["id"]) and not silent_gate(p):
                continue
            # ── wave D: a blind viewer judges the clip; one fix round ────
            for rnd in range(1, VIEWER_ROUNDS + 1):
                v = wave_d(p, stamp, rnd)
                p["verdict"] = v
                if v is None:
                    log(f"{p['id']}: viewer gave no verdict — publishing on the other gates")
                    break
                if viewer_pass(v):
                    break
                if rnd == VIEWER_ROUNDS:
                    p["gate_fail"] = f"blind viewer round {rnd}: {viewer_text(v)}"
                    break
                mark = f"{MARKER_DIR}/waveD{rnd}fix-{stamp}-{p['id']}.done"
                fresh_session(f"wave D{rnd} fix {p['id']}")
                verdict = json.dumps(v, ensure_ascii=False, indent=1)[:3000]
                if is_stage(p["id"]):
                    brief = stage_fix(p, mark, "a stranger watched the clip and did not get it (fix `blocking` first)", verdict)
                elif is_scene(p["id"]):
                    brief = SCENE_FIX_PROMPT.format(
                        fid=p["id"], rvid=CONTAINER_RVID, marker=to_container(mark),
                        why="a stranger watched the clip and did not get it (fix `blocking` first)",
                        problems=verdict, materials=materials(p))
                else:
                    brief = WAVE_D2_PROMPT.format(
                        fid=p["id"], comp=p["composition"], rvid=CONTAINER_RVID, verdict=verdict,
                        materials=materials(p), marker=to_container(mark))
                wake(brief, f"wd{rnd}f")
                if not wait_for(mark, WAVE_B_FEATURE_TIMEOUT, f"wave D{rnd} fix {p['id']}"):
                    p["gate_fail"] = f"viewer round {rnd} failed and the fix did not arrive"
                    break
                probs = composition_ok(p["id"], p["composition"], p["archetype"], p["slug"]) \
                    + shots_ok(p["id"])
                if probs:
                    p["gate_fail"] = "after the viewer fix: " + "; ".join(probs)
                    break
                git("add -A scripts/remotion-video/src")
                git('-c user.name="feature-factory" -c user.email="factory@vitalii.no" '
                    'commit -q -m "fix(feature-demos): viewer-driven pass" || true')
                push()
                if not rerender(p):
                    if not p.get("gate_fail"):
                        p["gate_fail"] = "render after the viewer fix failed"
                    break
        for p in picks if no_publish else []:
            if os.path.exists(f"/tmp/{p['id']}-review.mp4") and (not p.get("gate_fail") or is_stage(p["id"])):
                # the owner judges a rejected trial too, under a name that says so
                os.makedirs(COMPARE_DIR, exist_ok=True)
                p["compare"] = (f"{COMPARE_DIR}/feature-{p['id']}-{stamp}"
                                + ("-REJECTED" if p.get("gate_fail") else "") + ".mp4")
                run(f"cp /tmp/{p['id']}-review.mp4 {p['compare']}", check=False)
        for p in [p for p in picks if p.get("gate_fail")]:
            if no_publish:
                # a comparison render must not touch the state of the live clip
                log(f"{p['id']}: comparison render rejected — {p['gate_fail']}")
                telegram(f"🏭 {p['id']}: порівняльний рендер не пройшов перевірку "
                         f"({p['gate_fail'][:300]}). Живий кліп не змінено.")
                continue
            quarantine(p["id"], p["gate_fail"])
            log(f"{p['id']}: QUARANTINED — {p['gate_fail']}")
            telegram(f"🏭 {p['id']}: кліп не пройшов перевірку "
                     f"({p['gate_fail'][:300]}). Не опубліковано, у карантині — "
                     f"буде перезнято іншої ночі.")
        picks = [p for p in picks if not p.get("gate_fail")]
        if no_publish:
            where = ", ".join(f"{p['id']} → {p.get('compare', '(no render)')}" for p in picks)
            log(f"--no-publish: R2 and DB untouched; clips at {where or '—'}")
            telegram(f"🏭 Порівняльний рендер готовий (R2 і БД не чіпав): {where or '—'}")
            return 0
        if not picks:
            telegram("🏭 Завод: жоден кліп не пройшов перевірки. Нічого не опубліковано.")
            return 1

        # ── publish ──────────────────────────────────────────────────────
        sent = []
        for p in picks:
            p["etag_before"] = r2_etag(p["id"])
            code = dispatch(p["id"], p["composition"], mode="render", upload="true")
            sent.append(f"{p['id']} ({p['composition']}) → HTTP {code}")
            log(f"dispatched {p['id']}: {code}")
            time.sleep(5)

        # The dispatch above only STARTS a render; the R2 object lands ~10 min
        # later. Before 2026-09-07 the code below downloaded the key right away,
        # i.e. whatever was on R2 from before (the old clip, or nothing for a
        # feature rendered for the first time). Wait for the new object, then
        # tell the database about it — nothing else does: feature-clip.yml
        # writes R2 only, and a feature that never had a clip stays invisible to
        # the site and to the publisher (demo_style/demo_media_url NULL).
        for p in picks:
            if not wait_for_r2(p["id"], p["etag_before"]):
                log(f"{p['id']}: R2 object did not change in time — DB not updated, not queued")
                p["published"] = False
                continue
            p["published"] = True
            psql("UPDATE features SET demo_media_url = "
                 f"'{R2_PUBLIC}/features/feature-{p['id']}.mp4', "
                 "demo_media_type = 'video/mp4', demo_style = 'bright', "
                 f"updated_at = now() WHERE feature_id = '{p['id']}' "
                 "AND (demo_style IS DISTINCT FROM 'bright' OR demo_media_url IS NULL)")
            log(f"{p['id']}: R2 updated, features row marked bright")
            record_motion(p["id"])
            release(p["id"])
            if not p["redo"]:
                # Newest-first applies to the posts too (owner, 2026-09-07):
                # the publisher orders by feature_video_repost_queue.scheduled_for
                # first, so a fresh clip gets a row dated today and airs next,
                # ahead of the August backlog. v33/v32 were queued by hand.
                psql("INSERT INTO feature_video_repost_queue (feature_id, video_url, "
                     "scheduled_for, status) SELECT "
                     f"'{p['id']}', '{R2_PUBLIC}/features/feature-{p['id']}.mp4', "
                     "current_date, 'pending' WHERE NOT EXISTS (SELECT 1 FROM "
                     f"feature_video_repost_queue WHERE feature_id = '{p['id']}' "
                     "AND status = 'pending')")
                log(f"{p['id']}: queued at the head of the publisher's order")
                # Owner rule 2026-09-23: a clip the blind viewer PASSED airs before
                # every clip that was never checked. The publisher orders by the
                # pending queue row's scheduled_for, so a passed clip takes a date
                # one day before the earliest pending row; unchecked clips keep
                # today's date and therefore fall to the back.
                if p.get("verdict") and viewer_pass(p["verdict"]):
                    psql("UPDATE feature_video_repost_queue SET scheduled_for = "
                         "(SELECT least(coalesce(min(scheduled_for), current_date), current_date) - 1 "
                         " FROM feature_video_repost_queue WHERE status = 'pending') "
                         f"WHERE feature_id = '{p['id']}' AND status = 'pending'")
                    log(f"{p['id']}: viewer-passed — moved to the FRONT of the publisher's order")

        # Hand the clips to the YouTube runner (feature-yt-queue.timer, 09:30).
        # It is what writes youtube_video_id back, which is what puts the sound
        # button on the site and the video link in the post.
        queued = []
        for p in picks:
            if not p.get("published"):
                continue
            meta = f"{VO_DIR}/meta-{p['id']}.json"
            if not os.path.exists(meta):
                log(f"{p['id']}: no meta-{p['id']}.json — not queued for YouTube")
                continue
            if p["redo"] and p["youtube"]:
                # Owner rule 2026-09-23: the stale YouTube copy of a re-shot clip
                # is replaced. reupload.txt ("<id>|<old video id>") is what the
                # queue runner promotes into its free daily slots; with the
                # full-scope token it deletes the old video after the new one
                # is up and writes the new id to the DB (upload_queue.sh 2b).
                try:
                    run(f"cp {meta} /root/feature-demos/yt/meta-{p['id']}.json")
                    run(f"curl -sfL {R2_PUBLIC}/features/feature-{p['id']}.mp4 "
                        f"-o /root/feature-demos/yt/yt-feature-{p['id']}.mp4")
                    run(f"grep -q '^{p['id']}|' /root/feature-demos/yt/reupload.txt 2>/dev/null "
                        f"|| echo '{p['id']}|{p['yt_id']}' >> /root/feature-demos/yt/reupload.txt")
                    log(f"{p['id']}: re-shoot — YouTube copy {p['yt_id']} queued for replacement")
                except Exception as e:
                    log(f"{p['id']}: could not queue the YouTube replacement: {e!r}")
                continue
            try:
                run(f"cp {meta} /root/feature-demos/yt/meta-{p['id']}.json")
                run(f"curl -sfL {R2_PUBLIC}/features/feature-{p['id']}.mp4 "
                    f"-o /root/feature-demos/yt/yt-feature-{p['id']}.mp4")
                run(f"grep -qx {p['id']} /root/feature-demos/yt/queue.txt 2>/dev/null "
                    f"|| echo {p['id']} >> /root/feature-demos/yt/queue.txt")
                queued.append(p["id"])
            except Exception as e:
                log(f"{p['id']}: could not queue for YouTube: {e!r}")
        log(f"queued for YouTube: {queued}")

        telegram("🏭 <b>Нічний завод відпрацював</b> (live UI: "
                 + ", ".join(f"{p['id']}{' ↻' if p['redo'] else ''}" for p in picks) + ")\n"
                 + "\n".join(f"• {s}" for s in sent)
                 + f"\n\nЗапас був {runway}. У черзі YouTube: "
                   f"{', '.join(queued) if queued else '—'} (аплоад о 09:30). "
                   f"Кожен кліп прийде окремою смужкою кадрів, коли відрендериться.")
        return 0
    finally:
        try:
            os.remove(LOCK)
        except OSError:
            pass


WAVE_S_PROMPT = """FEATURE CLIP FACTORY — WAVE S: write the scenario of one episode.

Work in `{rvid}` — that is where this repo is mounted for you; host paths do not
exist in your container. Read `skills/feature-story/SKILL.md` in full first. It is
all you need: do not open other clips, the docs or the code.

Feature **{fid}**. Product: {product}

The feature text. It is your only source of facts and NOT your script:

{facts}

Episodes that already exist. Their pictures and plots are taken:
{told}

Think first: write down for yourself three different situations in which a person
would run into this problem, each with its own central picture, and take the one a
stranger would retell to a friend at dinner. Not the first one: that is usually the
feature text with a person added.

Write `vo-scripts/feature-vo/story-{fid}.json` and run
`node tools/check-story.cjs {fid}` until it prints nothing. Then read your `see`
lines alone, without the `voice`: is it a story? If not, it is still an article.

If `vo-scripts/feature-vo/meta-{fid}.json` does not exist, write it too, in the exact
shape of `meta-p20.json`: `id`, `file` (`yt-feature-{fid}.mp4`), `title` (≤70
characters, ends `| vitalii.no`), `description` (the human problem, what was built,
the numbers, then the links block with this feature's slug), `tags` (10-12 lowercase
phrases). Never put < or > in the title or description.

Do not touch other files, do not commit. Write the marker file `{marker}` with the
two situations you rejected and why, and stop.
"""

WAVE_S_FIX = """

**SECOND LOOK.** Your scenario exists and was sent back. Notes, all to be solved:
{notes}
If a note says the story is a retold article or an episode seen before, do not patch
it: take another situation. Otherwise change only what the notes name.
"""

STORY_EDITOR_PROMPT = """You are the script editor of a series of short films (30-40 seconds each) about a
father who builds small systems for his family and his work. Everything you need is in
this message; do not open files, do not use the web. You did not write this scenario
and you do not owe its author anything.

The scenario:
```json
{story}
```

The source text its facts must come from:

{facts}

Earlier episodes:
{told}

Read only the `see` lines first, as if the sound were off. In `retell`, tell the story
in two sentences from those lines alone. Then look for these defects, and ONLY these:

1. **Not a story**: nobody wants anything, or the `see` lines alone do not tell what
   went wrong, what changed and how it ended.
2. **A retold article**: a beat explains a mechanism instead of something happening to
   somebody; `voice` lists properties of the system.
3. **The replay is not the same situation** as the opening (other place, person, wish).
4. **Wrong facts**: something about the product that the source text does not say, two
   cases of the source merged into one (compare the condition in `change` with what is
   seen in `again`: the same waiting time, the same cause), a trigger or a number renamed, somebody else
   doing it than in the source (who grants, who decides, who is warned), a claimed effect
   on people presented as a result. Invented staging that is declared is fine.
5. **Cannot be staged**: a beat needs crowds, reading, or more than about three things
   happening one after another in its few seconds.
6. **Seen before**: same picture or same plot as an earlier episode.
7. **Unkind or unsafe**: somebody is mocked or punished; a real child is identifiable;
   medical readings or advice.
8. **Unclear product**: after the first two beats a stranger does not know what the product
   is and what the things on the screen really are. Fill in `does` first: one plain
   sentence, without the film's metaphor, on what the product now does that it did not do
   before, from the scenario alone. If you need the source text to write it, block.
9. **Nobody talks like that**: a `voice` line a listener cannot follow on first hearing,
   or clipped telegraph style instead of a sentence.
10. **Said but not shown**: go beat by beat and put `voice` next to `see`. A part of a
   sentence that nobody can see happening in that beat, or that happens in another order,
   is blocking. So is a last line about how the system is built instead of about the person.
11. **Two stories in one**: more than one fix from the source is told. Name the one to keep.

Write to the file `{marker}` this JSON and nothing else:
{{"retell": "<two sentences>", "does": "<one plain sentence>", "blocking": ["bN: <defect number>: <what exactly> — <what would solve it>"]}}
An empty list means it goes into production tonight. Block what would really spoil the
film; do not invent notes to look useful, and do not ask for taste changes. Then stop.
"""

STAGE_PROMPT = """FEATURE CLIP FACTORY — WAVE B: stage the episode.

The scenario below is approved and its `voice` lines are recorded and MEASURED. You
are the director: you decide who stands where, who does what and at which word, and
where the camera looks. You do not draw and you do not write text: the stage kit
owns the drawing, the world and every coordinate.

The scenario:
```json
{story}
```

The measured narration:

{table}

Work in `{rvid}` — that is where this repo is mounted for you; host paths do not
exist in your container. Read `skills/feature-stage/SKILL.md` in full first; it is all
you need. Do not open other clips.

Write `src/compositions/feature-demos/shots/{fid}.stage.json` with the mood given above.

- **Stage every `see` line, completely.** Each thing it says happens must be an act of
  a person or an object. If the kit has no act for something, find another ACT that
  shows the same thing. Never replace an action by a caption, a list or a sign.
- **The failure must be seen failing** and the change must be seen working.
- **`again` starts from the same picture as the opening**: same people, same places.
- **Acts land on the word that means them** (`on`), one after another, with a pause for
  the eye before the next. The camera moves in for the thing that matters and back out
  for what it did to the people.
- The film must work with the sound off: somebody will watch it that way and retell it.

Run `node tools/check-stage.cjs {fid}` until it prints nothing. Do not render, commit
or push. Write the marker file `{marker}` with one line per beat saying what is seen,
and stop.
"""

STAGE_FIX_PROMPT = """FEATURE CLIP FACTORY — fix one episode: {why}.

Episode **{fid}**, work in `{rvid}`. The film is the data file
`src/compositions/feature-demos/shots/{fid}.stage.json`; read
`skills/feature-stage/SKILL.md` for its people, objects, acts and camera. The approved
scenario it stages, which you must not change:
```json
{story}
```

What was found:

{problems}

Repair it with staging: another act, a clearer order, a longer hold, the camera closer,
a prop that changes more visibly, fewer things at once. Never repair it by adding text:
a caption that explains what was not seen is not a repair. Leave alone what nobody
complained about.

Run `node tools/check-stage.cjs {fid}` until it prints nothing. Do not touch the
scenario, the narration, the kit or other files; do not render, commit or push. Write
the marker file `{marker}` saying what you changed, and stop.
"""

STAGE_REVIEW_PROMPT = """FEATURE CLIP FACTORY — WAVE C: watch the episode you staged.

Episode **{fid}**. Open the film strip with the Read tool: a frame every {step} s, read
left to right, top to bottom, sheet by sheet:
{sheets}

{audit}

The scenario it must tell:
```json
{story}
```

Go through the frames and write down for yourself what HAPPENS, frame by frame, without
looking at the scenario. Then compare. Fix in
`{rvid}/src/compositions/feature-demos/shots/{fid}.stage.json`:

1. what the layout audit lists as MUST be fixed;
2. anything the scenario says happens that you cannot see happening;
3. a moment that passes too fast or outside the camera, a stretch where nothing moves;
4. a person looking away from what they react to, or a mood that contradicts the story;
5. an ending that does not hold still long enough to be understood.

Use only what `skills/feature-stage/SKILL.md` offers. Never add text to explain. If the
strip already tells the story, change nothing. Run `node tools/check-stage.cjs {fid}`
until it prints nothing. Do not render, commit or push. Write the marker file `{marker}`
saying what you fixed or that it passed, and stop.
"""

SILENT_PROMPT = """You are an ordinary person scrolling through short films with the SOUND OFF. Forget
everything you know about this project; you have never seen any of it. Do NOT open any
file except the images listed here, do not read the repo, do not use git or the web.

One film, a frame every {step} s. Read each sheet left to right, top to bottom:
{sheets}

First go frame by frame and note only what is there: who is in the picture and where
(an EMPTY sofa, an empty room are things to note), day or night, what is on the screen,
what changed since the frame before. Never carry a person over from the last frame: look.
Then answer from those notes.

Write to the file `{marker}` this JSON and nothing else, from what you SEE. Say "I don't
know" instead of guessing:
{{"frames": ["1: ...", "2: ..."],
  "retell": "<the story in three sentences>",
  "want": "<who is there and what do they want?>",
  "trouble": "<what goes wrong at first?>",
  "change": "<what new thing appears and what does it do?>",
  "again": "<is a situation repeated? which one?>",
  "end": "<how does it end, and for whom?>",
  "image": "<the one picture you would remember>",
  "confusing": ["<frame or moment, and why>"]}}
Then stop.
"""

SILENT_COMPARE_PROMPT = """Now you learn what the makers of that film intended. Your answers are written and final:
```json
{answers}
```

Their plan:
```json
{plan}
```

For each of the five points compare YOUR WRITTEN ANSWER with the plan: 2 = you had
understood it, 1 = half of it, or only vaguely, 0 = you had not, or had it wrong. Judge
what you wrote, not what you can see now that you know. Do not be kind: a film nobody
understands costs them more than a low score.

Write to the file `{marker}` this JSON and nothing else:
{{"scores": {{"want": 0, "trouble": 0, "change": 0, "again": 0, "end": 0}},
  "missed": ["<what you did not see, and in which part of the film it should have been>"]}}
Then stop.
"""

SCENE_FIX_PROMPT = """FEATURE CLIP FACTORY — fix one clip: {why}.

Feature **{fid}**, work in `{rvid}`. The clip is the data file
`src/compositions/feature-demos/shots/{fid}.scene.json` (and `shots/{fid}.json` for
its recordings); the scene kit draws it. Read `skills/feature-motion/SKILL.md` for
the scenes, fields and limits, then fix this:

{problems}

Change the content only: shorten or split a text, choose another scene or effect,
add a gloss, correct a number, show other evidence. Never touch `scene-kit.tsx`,
the composition, `Root.tsx`, the narration, the layout or the mood. Leave beats
that nobody complained about as they are. The facts you may use:

{materials}

Run `node tools/check-scene.cjs {fid}` until it prints nothing. Do not render,
commit or push. Write the marker file `{marker}` saying what you changed, and stop.
"""


LEGACY_FIX_PROMPT = """FEATURE CLIP FACTORY — fix one hand-placed clip: {why}.

Feature **{fid}**, work in `{rvid}`, file
`src/compositions/feature-demos/{comp}.tsx`. Measured in the browser:

{problems}

Fix exactly these. Remove or move the element that covers the words (a card that
repeats what the effect under it says is deleted, not moved); widen the box or
shorten the text that is cut; enlarge what is tiny; replace Norwegian fallback
words by passing the English label. Do not add new cards. Keep the beat windows,
`durationInFrames`, the palette and the narration. The facts you may use:

{materials}

Typecheck with `node node_modules/typescript/bin/tsc --noEmit` until clean. Do
not render, commit or push. Write the marker file `{marker}` saying what you
changed, and stop.
"""


WAVE_D_PROMPT = """You are an ordinary YouTube viewer. Forget everything you know about this
project, its owner and its code — for this task you have never seen any of it.
Do NOT open any file other than the images listed here, do not read the repo,
do not use git or the web. Your ONLY inputs are these frames (two per narration
line, in order: the moment that line's picture changes, then the frame held at the
end of the line — read left-to-right, top-to-bottom, sheet by sheet; frames 1–2 go
with line 1, frames 3–4 with line 2, and so on) and the narration.

Frames (open each with the Read tool):
{sheets}

Narration spoken over the video, in order:
{transcript}

Judge it honestly, as a stranger who found it on YouTube:

A. clarity (1–10): could a random viewer understand what was built and why it
   matters, from the pictures AND the words? 10 = obvious; 5 = gets the problem
   but not the solution; 3 = confused.
B. thesis (0–10): how well does the video answer a viewer who searched for
   "{thesis}"?
C. For each query below, 0–10 how well the video answers it:
{queries}
D. For each narration line: does the picture at that moment SUPPORT, stay
   NEUTRAL to, or CONTRADICT the sentence? Name what is on screen.
E. 3–5 concrete problems a viewer hits (unreadable text, wrong evidence, a
   placeholder that never changes, no idea what the product is, jargon…).
F. blocking: ONLY defects of these four kinds that you can point at in a frame,
   each as "line N: <what>": (1) foreground words covered by another element or
   cut off, so they cannot be read; (2) a foreground word in another language
   than the narration (names of people, places and companies are fine); (3) a
   number on screen that contradicts the narration; (4) a glitch: an empty panel,
   or elements lying on top of each other. Words still being typed or wiped in are
   not defects when the later frame of the same line shows them whole. Page text
   inside a recorded browser window is not foreground. No such defect → [].
White cells at the end of a sheet are padding, not part of the video.

Write your verdict to the file `{marker}` as JSON and nothing else in it:
{{"{fid}": {{"clarity": <n>, "thesis": <n>, "queries": {{"<query>": <n>, …}},
  "lines": ["b1: SUPPORT — …", "b2: …", …], "problems": ["…", "…"], "blocking": [],
  "summary": "<2 sentences: what the video is about, in your own words>"}}}}
Do not soften the numbers. Then stop.
"""

WAVE_D2_PROMPT = """FEATURE CLIP FACTORY — WAVE D fix: a blind viewer did not understand your clip.

Feature **{fid}**, composition `src/compositions/feature-demos/{comp}.tsx`.
An agent that knows nothing about the project watched the rendered frames with
the narration and returned this verdict (clarity and thesis must both reach 7):

```json
{verdict}
```

Work in `{rvid}`. Fix the problems the viewer names, in `{comp}.tsx` and, if a
beat must play a different page or hunk, in `shots/{fid}.json`. Keep the beat
windows, `durationInFrames`, the palette, the archetype and the narration
exactly as they are. The facts you may use:

{materials}

Tools that answer the usual complaints: a one-line product plate in beat 1;
`LogWindow` from `live-primitives.tsx` with the real log lines above (fontSize
≥ 20, 5–8 lines, revealed one by one) where the viewer asked to "see it work";
a `LiveWindow` zoomed 2.0–2.4 onto ONE readable hunk of the commit whose
message proves the sentence; a drawn schematic with the real names when no
commit does; a gloss line for each tech term; nothing left unchanged on screen
for more than one beat.

Typecheck with `node node_modules/typescript/bin/tsc --noEmit` until clean. Do
not render, do not commit, do not push. When done, write the marker file
`{marker}` saying what you changed, and stop.
"""

WAVE_B_RETRY = """

**RETRY.** Your previous attempt died on the context limit. The files it wrote are
on disk: look at them first and continue from there.
"""


WAVE_B2_PROMPT = """FEATURE CLIP FACTORY — WAVE B2: one clip failed the directing gate.

Feature **{fid}**, composition `src/compositions/feature-demos/{comp}.tsx`, drawn
archetype **{archetype}**, mood **{mood}**. The host checked the file you just
wrote and found:

{problems}

Work in `{rvid}`. Fix exactly these in `{comp}.tsx` (and `shots/{fid}.json` if
the fix changes which page a beat plays). Keep the beat windows,
`durationInFrames`, the palette and the narration exactly as they are. The
staging must follow `out/lux-batch-instructions.md` STEP 0 for that archetype:
the archetype's object is the biggest, most central, longest-lived thing on
screen, and the whole 1280x720 canvas is used at every beat.

Typecheck with `node node_modules/typescript/bin/tsc --noEmit` until clean. Do
not render, do not commit, do not push. When done, write the marker file
`{marker}` saying what you changed, and stop.
"""


WAVE_C_PROMPT = """FEATURE CLIP FACTORY — WAVE C: look at what you made.

Your clips have been rendered. Open each contact sheet with the Read tool: one
frame per beat, left to right, top to bottom, the last cell from the tail.

{listing}

Work in `{rvid}`. A clip whose file is `shots/<id>.scene.json` is content only: the
scene kit draws it, so fix it by changing content (shorter text, another scene or
effect, another recording) within `skills/feature-motion/SKILL.md`. A clip whose
file is a `.tsx` is hand-placed: fix the layout there.

Judge each sheet honestly, in this order:

1. **What the layout audit lists as MUST be fixed.** It was measured; do not argue
   with it. In a `.tsx`, delete a card that lies on an effect; never add one.
2. **Does each frame show what its beat SAYS?** Read the sentence, count what it
   names, and check the picture pays each one, with the same numbers.
3. **Would a stranger know whose product this is and what it does** after beat 1,
   and what every tech term means?
4. **Read every word on every frame.** A missing letter means something covers it.
5. **Does the recording show the thing the beat names?** A page scrolled past the
   relevant part, a cookie banner or an empty window is a defect: fix `scroll` and
   `frames` in `shots/<id>.json`.
6. **Does the last beat show the result**, not the feature's own article page or
   the features hub?
7. In a `.tsx` only: nothing left over from the previous beat, no dimming tail,
   and no large empty third of the frame.

Fix what fails and change nothing that passes: not the beat windows, the
narration, the layout or the mood. If a sheet is clean, leave that file alone.

Check with `node tools/check-scene.cjs <id>` for a scene file, or
`node node_modules/typescript/bin/tsc --noEmit` for a `.tsx`, until clean. Do not
render, commit or push. When done, write the marker file `{marker}` saying for each
clip what you fixed or that it passed, and stop.
"""


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:  # never die silently at 2am
        log(f"FATAL {redact(repr(exc))}")
        telegram(f"🏭 Завод впав: <code>{redact(exc)[:300]}</code>")
        sys.exit(1)
