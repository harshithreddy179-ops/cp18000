# 1800: rockettttt's competitive programming year

A 365-day plan from Codeforces **1152 to 1800**, a full CP handbook, and a tracker
that ticks problems off by itself when you solve them on Codeforces or LeetCode.

- **Today**: the day's 3 competitive programming problems (Codeforces, CSES,
  AtCoder) + 1 LeetCode problem, the chapters to read, backlog, streak, next rounds.
- **Plan**: 52 weeks in 5 phases. Each week has a topic, a rating band, handbook
  chapters and a pool of extra problems. Already solved a planned problem before
  the plan started? It's swapped automatically for a fresh one from the same pool.
- **Handbook**: 39 chapters, C++ for CP through DP, graphs, trees, number theory,
  segment trees, strings and contest strategy.
- **Contests**: upcoming Codeforces rounds, and an upsolve board for every rated
  round you've done.
- **Stats**: your rating against the planned curve, solves by difficulty and tag,
  and a year heatmap.

## Change your details

Defaults live in [`src/config.ts`](src/config.ts) (handles, start date). Edit that
file on GitHub and Vercel redeploys. The Settings page can override them per
browser.

Progress you tick by hand (CSES, AtCoder) is stored in the browser. Use
**Settings → Download backup / Load backup** to move it between devices.
Codeforces and LeetCode solves sync on every device by themselves.

## How syncing works

- Codeforces: the browser calls the public Codeforces API (`/api/cf` is a fallback
  proxy). Your full submission history is read, so every solve counts.
- LeetCode: `/api/lc` (a Vercel function) asks LeetCode's public GraphQL for your
  last 20 accepted problems and merges them in. Sync at least every 20 solves.

## Regenerate the plan

```bash
python3 scripts/build_plan.py   # writes src/data/plan.json
npm install && npm run dev
```

The curriculum (weeks, topics, rating bands, classic problems) is in
`scripts/curriculum.py`. The generator is deterministic.

## Handbook PDF

`public/handbook.pdf` is the whole handbook as a printable book (also linked from
the Handbook page). To rebuild it after editing chapters, point `FONT_DIR` at the
woff2 files of Archivo, Source Serif 4 and JetBrains Mono (the `@fontsource`
packages have them) and run `FONT_DIR=... npm run pdf` (needs Python Playwright
and Chrome).

## Data sources and credits

- Codeforces problemset with ratings and tags (ratings as of 2026-10-24) via
  [Ronin5205/codeforces-problemset-statements](https://github.com/Ronin5205/codeforces-problemset-statements)
- Topic-curated problem lists from the [USACO Guide](https://usaco.guide)
  (cpinitiative/usaco-guide, CC BY-NC-SA 4.0)
- LeetCode list from [NeetCode](https://neetcode.io) (neetcode-gh/leetcode, MIT)
- [CSES Problem Set](https://cses.fi/problemset/) and the
  [AtCoder Educational DP Contest](https://atcoder.jp/contests/dp)

Personal, non-commercial project.
