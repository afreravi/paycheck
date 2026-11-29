#!/usr/bin/env python3
"""Check the 27 corrected state pages against the approved figures.

Usage: python3 .openhands/handoff/verify-pages.py
Exit 0 = every page matches. Exit 1 = at least one page still stale.
"""
import html
import json
import os
import random
import re
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
FIG = json.load(open(os.path.join(HERE, "state-page-figures.json")))


def slug(name):
    s = name.lower().replace(" ", "-")
    return "washington-dc" if s == "district-of-columbia" else s


def fetch(s):
    url = f"https://afreetools.com/finance/paycheck-calculator/{s}?cb={random.randint(1, 10**9)}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 Chrome/121.0"})
    return urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")


def parse(raw):
    body = re.sub(r"(?s)<script.*?</script>", "", raw)
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", body)))
    m = re.search(
        r"Gross pay \$([\d,]+\.\d{2}).{0,320}?state income tax \$([\d,]+\.\d{2})"
        r".{0,120}?Net take-home pay \$([\d,]+\.\d{2})",
        t,
    )
    if not m:
        return None
    num = lambda x: float(x.replace(",", ""))
    return {"state": num(m.group(2)), "net": num(m.group(3))}


fails = 0
print(f"{'page':20}{'state tax live (want)':>30}{'net live (want)':>30}{'':>7}")
for row in FIG:
    page = slug(row["state"])
    want_state, want_net = row["new"][0], row["new"][1]
    try:
        got = parse(fetch(page))
    except Exception as exc:  # network failure must not be read as a pass
        print(f"{page:20}{'FETCH ERROR':>30}{str(exc)[:40]:>30}{'':>7}")
        fails += 1
        continue
    if got is None:
        print(f"{page:20}{'worked example not found':>30}{'':>30}{'':>7}")
        fails += 1
        continue
    ok = abs(got["state"] - want_state) < 0.02 and abs(got["net"] - want_net) < 0.02
    if not ok:
        fails += 1
    a = f"{got['state']:.2f} ({want_state:.2f})"
    b = f"{got['net']:,.2f} ({want_net:,.2f})"
    print(f"{page:20}{a:>30}{b:>30}{'PASS' if ok else 'FAIL':>7}")

print(f"\n{len(FIG) - fails}/{len(FIG)} pages correct")
sys.exit(0 if fails == 0 else 1)
