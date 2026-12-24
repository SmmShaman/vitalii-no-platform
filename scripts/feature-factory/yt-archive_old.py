#!/usr/bin/env python3
"""Archive one YouTube video: private (or unlisted) + out of the public playlist, never deleted
(owner, 2026-12-24). usage: archive_old.py <video_id> [private|unlisted]. Needs token-full.json."""
import json, os, sys, urllib.request, urllib.error

sys.path.insert(0, "/root/feature-demos/yt")
from yt_auth import get_access_token

API = "https://www.googleapis.com/youtube/v3/"
at, _ = get_access_token(True)
vid = sys.argv[1]
privacy = sys.argv[2] if len(sys.argv) > 2 else "private"
if privacy not in ("private", "unlisted"):
    sys.exit("privacy must be private or unlisted")


def api(path, method="GET", body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, method=method,
                                 headers={"Authorization": "Bearer " + at, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            b = r.read()
            return r.status, json.loads(b) if b else {}
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(errors="replace")[:300]


st, r = api("videos?part=status&id=" + vid)
if st != 200 or not r.get("items"):
    print(vid, "ARCHIVE ERROR read", st, r); sys.exit(1)
old = r["items"][0]["status"]
# an update replaces the whole status part, so carry the writable fields over
keep = {k: old[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids") if k in old}
st, r = api("videos?part=status", "PUT", {"id": vid, "status": {**keep, "privacyStatus": privacy}})
if st != 200:
    print(vid, "ARCHIVE ERROR update", st, r); sys.exit(1)
print(vid, "ARCHIVED", old.get("privacyStatus"), "->", r["status"]["privacyStatus"])
pl = open("playlist_id.txt").read().strip() if os.path.exists("playlist_id.txt") else ""
if pl:
    st, r = api("playlistItems?part=id&playlistId=%s&videoId=%s" % (pl, vid))
    for it in (r.get("items", []) if st == 200 else []):
        print(vid, "playlist item removed", api("playlistItems?id=" + it["id"], "DELETE")[0])
