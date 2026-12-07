"""Download every manifest entry's PixelLab spritesheet ZIP into assets/_pl_raw_staging/ (git-ignored).
Usage: python tools/pixellab/fetch.py [--force]"""
import json, os, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, "assets", "_pl_raw_staging")
API = "https://api.pixellab.ai/mcp"

def fetch(item):
    sid, e = item
    kind = "characters" if "character" in e else "objects"
    pid = e.get("character") or e.get("object")
    out = os.path.join(RAW, sid + ".zip")
    if os.path.exists(out) and "--force" not in sys.argv:
        try:
            zipfile.ZipFile(out).testzip(); return sid, "cached"
        except Exception: pass
    for attempt in range(6):
        try:
            req = urllib.request.Request(f"{API}/{kind}/{pid}/spritesheet", headers={"User-Agent": "sprite-fetch"})
            data = urllib.request.urlopen(req, timeout=180).read()
            open(out, "wb").write(data); zipfile.ZipFile(out).testzip()
            return sid, "ok"
        except Exception as ex:
            err = ex; time.sleep(5 * (attempt + 1))
    return sid, f"FAILED {err}"

if __name__ == "__main__":
    os.makedirs(RAW, exist_ok=True)
    man = json.load(open(os.path.join(ROOT, "tools/pixellab/manifest.json"), encoding="utf8"))["entries"]
    with ThreadPoolExecutor(6) as ex:
        for sid, st in ex.map(fetch, man.items()):
            if st != "cached": print(sid, st, flush=True)
