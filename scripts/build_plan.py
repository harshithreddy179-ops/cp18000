"""
Generate src/data/plan.json: 365 days x (3 competitive-programming problems + 1 LeetCode).

Sources (all public):
  scripts/data/cf_problems.json  Codeforces problemset with ratings/tags (via
                                 github.com/Ronin5205/codeforces-problemset-statements,
                                 ratings refreshed from the CF API on 2026-10-24)
  scripts/data/usaco_cf.json     CF problems curated per topic by the USACO Guide
                                 (cpinitiative/usaco-guide, CC BY-NC-SA 4.0)
  scripts/data/neetcode.json     NeetCode problem list (neetcode-gh/leetcode, MIT)

Deterministic: same inputs + seed -> same plan.   Run:  python3 scripts/build_plan.py
"""
import json
import os
import random
import sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(__file__))
from curriculum import PHASES, WEEKS, CSES, ATCODER, ADHOC  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "scripts", "data")
OUT = os.path.join(ROOT, "src", "data", "plan.json")
SEED = 1800

rng = random.Random(SEED)

cf_list = json.load(open(os.path.join(DATA, "cf_problems.json"), encoding="utf-8"))
CF = {}
for p in cf_list:
    CF[f"CF{p['c']}{p['i']}"] = p
USACO = json.load(open(os.path.join(DATA, "usaco_cf.json")))
NEET = json.load(open(os.path.join(DATA, "neetcode.json")))

# tags we never want in the plan below ~2100 unless a week asks for them explicitly
HEAVY = {"fft", "flows", "graph matchings", "2-sat", "string suffix structures",
         "expression parsing", "schedules", "chinese remainder theorem",
         "communication", "geometry", "matrices", "*special"}
GRAPHY = {"graphs", "dfs and similar", "trees", "shortest paths", "dsu"}
ADHOC_SET = set(ADHOC)

# contests with 10+ problems are ICPC mirrors / team olympiads / Kotlin Heroes:
# long statements, unusual style. Use them only when nothing else fits.
_letters = defaultdict(set)
for _p in cf_list:
    _letters[_p["c"]].add(_p["i"][0])
BIG_CONTESTS = {c for c, s in _letters.items() if max(s) >= "J"}

used = set()
problems = {}  # id -> compact record for the site


def key(p):
    return f"CF{p['c']}{p['i']}"


def register(pid):
    if pid in problems:
        return
    if pid.startswith("CF"):
        p = CF[pid]
        problems[pid] = {"s": "cf", "n": p["n"], "r": p["r"], "t": p["t"],
                         "u": f"https://codeforces.com/problemset/problem/{p['c']}/{p['i']}"}
    elif pid.startswith("CSES"):
        n = int(pid[4:])
        problems[pid] = {"s": "cses", "n": CSES[n], "u": f"https://cses.fi/problemset/task/{n}"}
    elif pid.startswith("AC"):
        task = pid[2:]
        contest = task.split("_")[0]
        problems[pid] = {"s": "ac", "n": ATCODER[task],
                         "u": f"https://atcoder.jp/contests/{contest}/tasks/{task}"}
    else:
        raise ValueError(pid)


def base_ok(p, week, allow_interactive=False):
    if not p["r"] or key(p) in used:
        return False
    t = set(p["t"])
    if "*special" in t:
        return False
    if "interactive" in t and not allow_interactive:
        return False
    wtags = set(week.get("tags") or [])
    if (t & HEAVY) - wtags:
        return False
    if p["len"] > 4200:  # very long statements: reading practice, not algorithm practice
        return False
    return True


def score(p, boost, focus_tags):
    s = 0.0
    if key(p) in boost:
        s += 3.0
    t = set(p["t"])
    if focus_tags:
        s += 0.8 * min(2, len(t & focus_tags))
    if len(t) <= 3:
        s += 0.5
    if p["c"] >= 1500:
        s += 0.6
    if p["c"] >= 1800:
        s += 0.4
    if p["len"] > 2600:
        s -= 0.8
    return s + rng.random() * 1.3


def candidates(week, rating, mode, minc, day_contests, tags_override=None, strict=True):
    tags = set(tags_override if tags_override is not None else (week.get("tags") or []))
    allow_int = week.get("interactive", False) and mode == "topic"
    out = []
    for p in cf_list:
        if p["r"] != rating or p["c"] < minc or p["c"] in day_contests:
            continue
        if strict and p["c"] in BIG_CONTESTS:
            continue
        if not base_ok(p, week, allow_int):
            continue
        t = set(p["t"])
        if mode == "topic":
            if not (t & tags):
                continue
        elif mode == "adhoc":
            if not (t & ADHOC_SET):
                continue
            allowed = ADHOC_SET | {"dp", "combinatorics", "data structures", "games", "hashing"}
            if week["phase"] >= 3:
                allowed |= GRAPHY | {"probabilities", "divide and conquer", "ternary search"}
            if not t <= allowed:
                continue
        elif mode == "any":
            pass
        out.append(p)
    return out


def pick(week, rating, mode, day_contests, tags_override=None):
    """Pick the best unused CF problem; relax rating/contest/tag constraints if needed."""
    minc = week.get("minc", 1000)
    boost = set()
    for m in week.get("usaco", []):
        boost.update(USACO.get(m, []))
    focus = set(tags_override if tags_override is not None else (week.get("tags") or []))
    if mode != "topic":
        focus = set()
    attempts = []
    for strict in (True, False):
        for dr in (0, -100, 100, -200, 200):
            for mc in (minc, 500, 1):
                attempts.append((rating + dr, mc, mode, strict))
        if mode == "topic":
            for dr in (0, -100, 100):
                attempts.append((rating + dr, 1, "adhoc", strict))
    for r, mc, md, strict in attempts:
        if r < 800:
            continue
        cands = candidates(week, r, md, mc, day_contests, tags_override, strict)
        if cands:
            best = max(cands, key=lambda p: score(p, boost, focus))
            pid = key(best)
            used.add(pid)
            register(pid)
            day_contests.add(best["c"])
            return pid
    raise RuntimeError(f"no problem for week {week['w']} rating {rating} mode {mode}")


def r100(x):
    return int(round(x / 100.0)) * 100


# ------------------------------------------------------------------ LeetCode
lc_used = set()
LC_BY_PATTERN = defaultdict(list)
for q in NEET:
    LC_BY_PATTERN[q["pattern"]].append(q)


def pick_lc(patterns):
    for pat in patterns:
        for q in LC_BY_PATTERN.get(pat, []):
            if q["slug"] not in lc_used:
                lc_used.add(q["slug"])
                return q["slug"]
    for q in NEET:  # global roadmap order
        if q["slug"] not in lc_used:
            lc_used.add(q["slug"])
            return q["slug"]
    return None


# ------------------------------------------------------------------ build
topic_weeks = [w for w in WEEKS if w.get("kind", "topic") == "topic"]
REVIEW_OFFSETS = [1, 2, 3, 5, 8, 13]

# reserve every classic first so CF picks never collide with them
for w in WEEKS:
    for c in w.get("classics", []):
        register(c)
        used.add(c)

weeks_out = []
day_no = 0
for wi, week in enumerate(WEEKS):
    kind = week.get("kind", "topic")
    lo, hi = week["band"]
    mid = r100((lo + hi) / 2)
    ndays = week.get("days", 7)
    classics = list(week.get("classics", []))
    cpd = week.get("cpd", 1)
    prev_topics = [w for w in topic_weeks if w["w"] < week["w"]]
    days = []
    for k in range(1, ndays + 1):
        day_no += 1
        dc = set()  # contests used today
        cp = []
        if kind == "topic" and k <= 6:
            # slot 1 (+2 in heavy-learning weeks): classics that teach the technique
            for _ in range(cpd):
                if classics and len(cp) < 2:
                    cp.append({"id": classics.pop(0), "slot": "learn"})
            if not cp:
                cp.append({"id": pick(week, lo, "topic", dc), "slot": "warm"})
            if len(cp) < 2:
                core = mid if k <= 3 else min(hi, mid + 100)
                cp.append({"id": pick(week, core, "topic", dc), "slot": "core"})
            if k % 2 == 1:
                cp.append({"id": pick(week, hi, "topic", dc), "slot": "stretch"})
            else:
                cp.append({"id": pick(week, hi, "adhoc", dc), "slot": "mixed"})
            dtype = "topic"
        elif kind == "topic":
            # day 7: review — older topic (spaced repetition), this week's topic, a stretch
            off = REVIEW_OFFSETS[week["w"] % len(REVIEW_OFFSETS)]
            target = [w for w in prev_topics if w["w"] <= week["w"] - off] or prev_topics
            rv = target[-1] if target else week
            cp.append({"id": pick(week, mid, "topic", dc, tags_override=rv["tags"]),
                       "slot": "review", "from": rv["w"]})
            cp.append({"id": pick(week, hi, "topic", dc), "slot": "core"})
            cp.append({"id": pick(week, min(hi + 100, 2200), "adhoc", dc), "slot": "stretch"})
            dtype = "review"
        elif kind == "checkpoint":
            pool = [w for w in prev_topics if w["phase"] >= week["phase"] - 1] or prev_topics
            rv = pool[(k * 3 + week["w"]) % len(pool)]
            cp.append({"id": pick(week, mid, "topic", dc, tags_override=rv["tags"]),
                       "slot": "review", "from": rv["w"]})
            cp.append({"id": pick(week, mid, "adhoc", dc), "slot": "mixed"})
            cp.append({"id": pick(week, hi, "adhoc", dc), "slot": "stretch"})
            dtype = "checkpoint"
        else:  # drill
            ratings = [lo, mid, hi] if k % 2 else [mid, mid, hi]
            modes = ["adhoc", "any", "any"] if week.get("tags") == [] else ["adhoc", "adhoc", "adhoc"]
            if week["w"] == 47:
                modes = ["adhoc", "adhoc", "any"]
            for r, md in zip(ratings, modes):
                cp.append({"id": pick(week, r, md, dc), "slot": "drill"})
            dtype = "drill"
        lc = pick_lc(week.get("lc") or [])
        days.append({"d": day_no, "k": k, "type": dtype, "cp": cp, "lc": lc})

    # extras: swaps/alternates + optional practice
    extras = list(classics)  # unplaced classics first
    mode = "topic" if kind == "topic" else ("adhoc" if week.get("tags") else "any")
    for r in (lo, lo, mid, mid, mid, hi, hi, hi, lo, mid, hi, hi):
        extras.append(pick(week, r, mode, set()))
    weeks_out.append({
        "w": week["w"], "phase": week["phase"], "title": week["title"], "focus": week["focus"],
        "kind": kind, "chapters": week["chapters"], "band": [lo, hi],
        "tags": week.get("tags") or [], "lc": week.get("lc") or [],
        "days": days, "extras": extras,
    })

lc_out = {q["slug"]: {"t": q["title"], "d": q["diff"], "p": q["pattern"],
                      "nc": q["nc150"], "b75": q["blind75"]} for q in NEET}
lc_extras = [q["slug"] for q in NEET if q["slug"] not in lc_used]

plan = {
    "meta": {
        "seed": SEED, "days": day_no,
        "sources": [
            "Codeforces problemset (ratings as of 2026-10-24) via Ronin5205/codeforces-problemset-statements",
            "USACO Guide curated problem lists (cpinitiative/usaco-guide, CC BY-NC-SA 4.0)",
            "NeetCode problem list (neetcode-gh/leetcode, MIT)",
            "CSES Problem Set (cses.fi), AtCoder Educational DP Contest",
        ],
    },
    "phases": PHASES,
    "weeks": weeks_out,
    "problems": problems,
    "leetcode": lc_out,
    "lcExtras": lc_extras,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(plan, f, ensure_ascii=False, separators=(",", ":"))

# ------------------------------------------------------------------ report
all_cp = [c["id"] for w in weeks_out for d in w["days"] for c in d["cp"]]
assert day_no == 365, day_no
assert len(all_cp) == 365 * 3, len(all_cp)
assert len(set(all_cp)) == len(all_cp), "duplicate problem in plan"
ext = [e for w in weeks_out for e in w["extras"]]
assert not (set(ext) & set(all_cp)), "extra duplicates a daily problem"
assert len(set(ext)) == len(ext)
lcs = [d["lc"] for w in weeks_out for d in w["days"]]
assert None not in lcs and len(set(lcs)) == 365
src = Counter(problems[i]["s"] for i in all_cp)
print("days", day_no, "| daily CP", len(all_cp), dict(src), "| extras", len(ext),
      "| LC", len(lcs), "| LC extras", len(lc_extras))
print("plan.json bytes", os.path.getsize(OUT))
for w in weeks_out:
    rs = [problems[c["id"]].get("r") for d in w["days"] for c in d["cp"] if problems[c["id"]]["s"] == "cf"]
    print(f"W{w['w']:>2} {w['title'][:38]:<38} CF ratings {min(rs)}-{max(rs)} avg {sum(rs)//len(rs)}"
          f" | LC {Counter(NEET_P for NEET_P in [lc_out[d['lc']]['p'][:14] for d in w['days']]).most_common(2)}")
