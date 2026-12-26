#!/usr/bin/env python3
"""Watchdog for the things that fail by going quiet.

Written 2026-09-05 after the feature publisher stopped posting for two days
without anyone noticing. Its agent session had grown to 47.5 MB; every wake
died on "Prompt is too long", produced no output, and nanoclaw marked the task
completed. Nothing was broken loudly enough to be seen.

Everything here checks for ABSENCE, because that is the failure mode that hides:
a post that did not happen, an agent that said nothing, a clip nobody rendered.
"""
import glob, hashlib, json, os, re, shlex, sqlite3, subprocess, sys, time
from datetime import datetime, timezone

PUB_OUTBOUND = ("/home/stuar/nanoclaw-v2/data/v2-sessions/ag-1777451495719-mbqkcm/"
                "sess-1777451495730-s9ey7l/outbound.db")

# Any agent can die the way the publisher did: context too large to resume, so
# every wake returns nothing and every task still gets marked done.
# (name, session base, silence limit h, token limit, container prefix)
# Token limits sit just above each agent's own auto-compaction point (~132k by
# default, ~148k for the factory). Every archived death had 138-142k loaded.
# jobbot has a gate script that wakes it only for real work, so its silence is
# normal: it is judged by unanswered wakes (container prefix set), and the hour
# limit is only a backstop.
NANO = ("Nano (публікатор)", "/home/stuar/nanoclaw-v2/data/v2-sessions/ag-1777451495719-mbqkcm",
        0, 135_000, None)
WATCHED_AGENTS = [
    ("jobbot", "/home/stuar/nanoclaw-v2/data/v2-sessions/ag-1784275710688-s87c7v",
     240, 135_000, "nanoclaw-v2-jobbot-"),
    ("vitalii-no (завод)", "/home/stuar/nanoclaw-v2/data/v2-sessions/ag-1784275709437-x6pw1l",
     40, 150_000, None),
]
FACTORY_AGENT = "vitalii-no (завод)"
FACTORY_PAUSED = "/root/feature-demos/PAUSED"   # owner's pause: silence is expected
WAKE_GRACE_H = 2      # a form fill may take a while before it answers
GATE_MAX_AGE_H = 12   # gate tasks run around the clock; none for this long = dead
# The publisher posts at 08:00 and 20:00 UTC, so 26h covers a missed pair plus slack.
MAX_POST_AGE_H = 26
MAX_SILENCE_H = 26
MIN_RUNWAY = 6
FACTORY_LOG = "/root/feature-demos/factory.log"
RETRY_MARK = "/root/feature-demos/.factory-retry-%s"   # one daytime retry per UTC day
ALARM_STATE = "/root/feature-demos/.watchdog-last-alarm.json"
QUOTA_FILE = "/home/stuar/nanoclaw-v2/data/quota.json"


def quota_until_ms():
    """Reset time of the shared Claude subscription as last seen by nanoclaw's
    quota guard (data/quota.json); None when no quota block is active."""
    try:
        until = float(json.load(open(QUOTA_FILE)).get("untilMs", 0))
    except (OSError, ValueError, TypeError):
        return None
    return until if until > time.time() * 1000 else None


def factory_night_failed():
    """(failed, why) for the LAST factory run in factory.log. A run counts as
    failed when it is over (started > 2.5 h ago, service not running) and left
    no 'R2 updated' / non-empty 'queued for YouTube' line. Owner rule 2026-09-08:
    a failed night gets ONE daytime retry from here instead of a human."""
    try:
        lines = open(FACTORY_LOG, encoding="utf-8", errors="replace").read().splitlines()
    except OSError:
        return False, "no factory.log"
    starts = [i for i, l in enumerate(lines) if " runway = " in l]
    if not starts:
        return False, "no runs logged"
    block = lines[starts[-1]:]
    try:
        started = datetime.fromisoformat(block[0][:25])
    except ValueError:
        return False, "cannot parse start time"
    age_h = (datetime.now(timezone.utc) - started).total_seconds() / 3600
    if age_h < 2.5:
        return False, f"last run started {age_h:.1f} h ago — may still be going"
    if any("R2 updated" in l or "queued for YouTube: ['" in l for l in block):
        return False, "last run produced clips"
    why = next((l for l in block if any(k in l for k in
                ("TIMED OUT", "FATAL", "exhausted", "dropped", "nothing left"))), block[-1])
    return True, why[20:200]


def run(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return r.stdout.strip()


def psql(sql):
    return run("docker exec portfolio-db psql -U postgres -t -A -F'|' -c " + shlex.quote(sql))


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
    except Exception:
        return
    subprocess.run(["curl", "-s", "-X", "POST",
                    f"https://api.telegram.org/bot{tok}/sendMessage",
                    "-d", f"chat_id={chat}", "-d", "parse_mode=HTML",
                    "--data-urlencode", f"text={text}"], capture_output=True)


def hours_since(ts_text):
    if not ts_text:
        return None
    t = ts_text.strip().replace(" ", "T")[:26]
    try:
        dt = datetime.fromisoformat(t)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return (datetime.now(timezone.utc) - dt).total_seconds() / 3600


def current_transcript(base):
    """Transcript the next wake will resume, or None. A missing file is healthy:
    jobbot-agent-rotate.sh moves it away and the runner then starts fresh."""
    for db in glob.glob(f"{base}/*/outbound.db"):
        with sqlite3.connect(f"file:{db}?mode=ro", uri=True) as c:
            row = c.execute("select value from session_state "
                            "where key='continuation:claude'").fetchone()
        if row:
            f = f"{base}/.claude-shared/projects/-workspace-agent/{row[0]}.jsonl"
            if os.path.exists(f):
                return f
    return None


def context_load(path):
    """(tokens, dead) for a transcript. Tokens come from the API usage of the last
    real reply; megabytes lie, because base64 images are huge on disk and cheap
    in context (2026-12-26: 1.12 MB was 79k tokens). A dead agent logs a synthetic
    "Prompt is too long" with zero usage, so that text is checked explicitly."""
    tokens, dead = 0, False
    with open(path, encoding="utf-8", errors="replace") as fh:
        for line in fh:
            if '"usage"' not in line and "compact_boundary" not in line:
                continue
            try:
                d = json.loads(line)
            except ValueError:
                continue
            if d.get("isSidechain"):
                continue
            if d.get("subtype") == "compact_boundary":
                tokens, dead = 0, False
                continue
            m = d.get("message")
            if d.get("type") != "assistant" or not isinstance(m, dict):
                continue
            if m.get("model") == "<synthetic>":
                dead = dead or "Prompt is too long" in json.dumps(m.get("content"))
                continue
            u = m.get("usage") or {}
            n = sum(u.get(k) or 0 for k in ("input_tokens", "cache_read_input_tokens",
                                            "cache_creation_input_tokens"))
            if n:
                tokens, dead = n, False
    return tokens, dead


def unanswered_wake_h(prefix, last_reply):
    """Hours since the first wake the agent never answered, or None."""
    names = run("docker ps --format '{{.Names}}'").split()
    name = next((n for n in names if n.startswith(prefix)), None)
    if not name:
        return None
    since = last_reply.strip().replace(" ", "T")[:19] + "Z"
    r = run(f"docker logs --timestamps --since {since} {shlex.quote(name)} 2>&1 "
            f"| grep -m1 wakeAgent=true")
    return hours_since(r.split()[0][:19]) if r else None


def main():
    alarms = []

    last_post = psql("SELECT max(bright_posted_at) FROM features;")
    age = hours_since(last_post)
    if age is None:
        alarms.append("Не вдалося прочитати час останнього посту фічі.")
    elif age > MAX_POST_AGE_H:
        alarms.append(f"Публікатор фіч мовчить <b>{age:.0f} год</b> "
                      f"(останній пост {last_post[:16]}). Постить двічі на добу.")

    # An agent whose session has blown its context marks tasks completed and
    # writes nothing at all — so the absence of any outbound is the tell.
    try:
        c = sqlite3.connect(PUB_OUTBOUND)
        row = list(c.execute("select timestamp from messages_out order by rowid desc limit 1"))
        sil = hours_since(row[0][0]) if row else None
        if sil is not None and sil > MAX_SILENCE_H:
            alarms.append(f"Агент-публікатор не сказав нічого <b>{sil:.0f} год</b>. "
                          f"Ознака переповненого контексту — перевір "
                          f"<code>docker logs</code> на <code>Prompt is too long</code>.")
    except Exception as e:
        alarms.append(f"Не вдалося перевірити мовчання агента: {e}")

    # ── the measurement that would have caught Nano a week early ──
    # Tokens, not megabytes: see context_load(). The old 0.55 MB limit cried wolf
    # whenever an agent had looked at a few screenshots.
    for name, base, _, limit_tok, _ in [NANO] + WATCHED_AGENTS:
        try:
            path = current_transcript(base)
            tokens, dead = context_load(path) if path else (0, False)
        except Exception as e:
            alarms.append(f"Не вдалося виміряти розмову агента <b>{name}</b>: {e}")
            continue
        if dead:
            alarms.append(f"Агент <b>{name}</b> більше не відкриває свою розмову "
                          f"(<code>Prompt is too long</code>). Потрібна нова розмова.")
        elif tokens > limit_tok:
            alarms.append(f"Розмова агента <b>{name}</b> займає <b>{tokens // 1000} тис. токенів</b> "
                          f"(поріг {limit_tok // 1000}) і не стиснулася сама. "
                          f"Час почати нову, поки ця ще відкривається.")

    # Same silence check, for the other agents that matter.
    for name, base, limit_h, _, prefix in WATCHED_AGENTS:
        if name == FACTORY_AGENT and os.path.exists(FACTORY_PAUSED):
            continue
        newest = None
        for db in glob.glob(f"{base}/*/outbound.db"):
            try:
                cc = sqlite3.connect(db)
                row = list(cc.execute("select timestamp from messages_out order by rowid desc limit 1"))
                if row and (newest is None or row[0][0] > newest):
                    newest = row[0][0]
            except Exception:
                continue
        if newest is None:
            continue
        if prefix:
            w = unanswered_wake_h(prefix, newest)
            if w is not None and w > WAKE_GRACE_H:
                alarms.append(f"Агента <b>{name}</b> розбудили {w:.0f} год тому, а відповіді нема. "
                              f"Перевір <code>docker logs</code>.")
                continue
            gate = None
            for db in glob.glob(f"{base}/*/inbound.db"):
                with sqlite3.connect(f"file:{db}?mode=ro", uri=True) as cc:
                    t = cc.execute("select max(timestamp) from messages_in "
                                   "where kind='task' and status='completed'").fetchone()[0]
                gate = max(filter(None, (gate, t)), default=None)
            g = hours_since(gate)
            if g is None or g > GATE_MAX_AGE_H:
                alarms.append(f"Агент <b>{name}</b> не виконує планових перевірок "
                              f"(остання: {gate or 'невідомо'}). Контейнер, схоже, стоїть.")
                continue
        q = hours_since(newest)
        if q is not None and q > limit_h:
            alarms.append(f"Агент <b>{name}</b> мовчить {q:.0f} год (межа {limit_h}). "
                          f"Перевір <code>docker logs</code> на <code>Prompt is too long</code>.")

    # ── a failed night gets one daytime retry (owner, 2026-09-08) ──
    failed, why = factory_night_failed()
    quota_ms = quota_until_ms()
    if failed and quota_ms:
        alarms.append(f"Нічний прогін заводу впав ({why}). Підписка Claude вичерпана до "
                      f"{time.strftime('%d.%m %H:%M UTC', time.gmtime(quota_ms / 1000))} — "
                      f"денний повтор відкладено, нічого не запускаю.")
    elif failed:
        mark = RETRY_MARK % datetime.now(timezone.utc).strftime("%Y-%m-%d")
        state = subprocess.run(["systemctl", "is-active", "feature-factory.service"],
                               capture_output=True, text=True).stdout.strip()
        if state in ("active", "activating"):
            pass  # a run is going right now; judge it next time
        elif os.path.exists(mark):
            alarms.append(f"Нічний прогін заводу впав ({why}); денний повтор уже "
                          f"був сьогодні і теж не дав кліпів. Потрібна людина.")
        else:
            open(mark, "w").write(why)
            subprocess.run(["systemctl", "start", "--no-block", "feature-factory.service"])
            alarms.append(f"Нічний прогін заводу впав ({why}). Запускаю денний повтор зараз.")

    runway = psql("SELECT count(*) FROM features WHERE demo_style='bright' "
                  "AND bright_posted_at IS NULL AND status='published';")
    try:
        n = int(runway)
        if n < MIN_RUNWAY:
            alarms.append(f"Запас кліпів <b>{n}</b> — менше ніж {MIN_RUNWAY}. "
                          f"Завод не встигає.")
    except ValueError:
        alarms.append("Не вдалося порахувати запас кліпів.")

    if alarms:
        # 2026-09-16: the same alarm went to Telegram every 6 h for three days
        # while the subscription was exhausted (27 identical messages). Send a
        # given set of alarms once per 24 h; numbers ("мовчить 31 год") are
        # masked so a growing counter does not count as news.
        key = hashlib.sha1("\n".join(re.sub(r"\d+", "#", a) for a in alarms).encode()).hexdigest()
        prev = {}
        try:
            prev = json.load(open(ALARM_STATE))
        except (OSError, ValueError):
            pass
        if prev.get("key") == key and time.time() - prev.get("ts", 0) < 24 * 3600:
            print("ALARMS (unchanged, Telegram suppressed):", *alarms, sep="\n  ")
            return 1
        telegram("🚨 <b>Сторож публікації</b>\n\n" + "\n\n".join(f"• {a}" for a in alarms))
        json.dump({"key": key, "ts": time.time()}, open(ALARM_STATE, "w"))
        print("ALARMS:", *alarms, sep="\n  ")
        return 1
    print(f"ok — останній пост {age:.1f} год тому, запас {runway}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
