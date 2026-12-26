#!/usr/bin/env bash
# Install or update the worker on A1. The secret is written by hand once: ~/.config/thumbnail-worker/env
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
[ -f ~/.config/thumbnail-worker/env ] || { echo "missing ~/.config/thumbnail-worker/env (THUMB_WORKER_TOKEN=...)"; exit 1; }
install -D -m 644 "$here/worker.mjs" ~/.local/share/thumbnail-worker/worker.mjs
install -D -m 644 -t ~/.config/systemd/user "$here/thumbnail-worker.service" "$here/thumbnail-worker.timer"
systemctl --user daemon-reload
systemctl --user enable --now thumbnail-worker.timer
