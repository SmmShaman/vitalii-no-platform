# Digest thumbnail worker

Draws the YouTube thumbnail of the daily digest with Higgsfield (owner's decision, 2026-12-26).

1. `daily-video-bot` (`notify_complete`, or the «Перегенерувати» button) writes an order with the full prompts to `thumbnail_jobs`.
2. This worker, a user timer on A1, claims it every 5 min and draws it in a headless Claude session through the Higgsfield
   MCP connector. The API key is not used: its balance is separate and not topped up.
3. It posts 1280x720 JPEGs back; the function stores them in R2, sets the YouTube thumbnail and writes to Telegram.

- Cost: about 1.75 credits per picture. Automatic = 1 picture a day, the button = 4 variants.
- Nothing is ordered twice: Higgsfield job ids are saved right after submit, a retry only collects them.
- Up to 6 attempts, 15 min apart, when Higgsfield is not reachable. Then Telegram says why.
- Prompts of every order stay in `thumbnail_jobs.items`.
- No source photo is sent: a redrawn publisher's photo would be a stored copy, and our FLUX pictures bring garbled logos.
- Depends on `~/Projects/klient/gen` (`lib/session.mjs`, `BRIEF.md`, `phase-*.schema.json`).

Install or update on A1: `./install.sh`. The secret `THUMB_WORKER_TOKEN` is in `~/.config/thumbnail-worker/env` and in the
VPS `functions-secrets.env`. Logs: `journalctl --user -u thumbnail-worker`. Stop: `systemctl --user disable --now thumbnail-worker.timer`.
