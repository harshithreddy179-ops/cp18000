You are at **1152** (peak 1205) after 11 rated rounds. The goal is **1800** by December 2027: the solid middle of Expert, blue on Codeforces. This chapter explains how the year is built, what a good practice day looks like, and the habits that decide whether a year of practice turns into rating.

## What 1800 actually means

Rating is a measure of how many problems you solve **in a live round, and how fast**. At 1800 you typically:

- solve Div 2 A and B in the first 20 to 25 minutes, almost every round;
- solve Div 2 C in most rounds, often D;
- solve Div 3 A to E, sometimes F;
- rarely lose rating to a wrong answer on an easy problem, because you test before you submit.

None of that needs rare algorithms. Most Div 2 A to D problems are greedy, math, constructive, binary search, prefix sums, two pointers, basic DP and basic graphs. The rest of the 1800 toolkit (segment trees, LCA, digit DP) shows up in D and E. That's why the plan keeps sending you "Mixed" thinking problems all year instead of only drilling algorithms.

## How the plan is built

The year has **5 phases, 52 weeks, 365 days**. Every week has one topic, a band of Codeforces ratings, a few chapters from this book, and a pool of extra problems.

| Phase | Weeks | Topics | Target |
|---|---|---|---|
| 1. Foundations Sprint | 1–6 | C++/STL, implementation, math, greedy, prefix sums, two pointers, binary search | 1250 |
| 2. Pupil to Specialist | 7–16 | strings, constructive, bits, number theory, modular math, STL structures, backtracking, DP I–II | 1400 |
| 3. Specialist to Expert | 17–32 | graphs, shortest paths, DSU, trees, greedy II, combinatorics, Fenwick, segment trees, strings, games | 1600 |
| 4. Expert to 1800 | 33–46 | LCA, digit/tree/bitmask DP, probability, lazy segment trees, SCC, matrix power, SOS, tries | 1750 |
| 5. Contest Mastery | 47–52 | timed Div 2 C/D drills, speed week, weak-topic week | 1800 |

Every day has **three competitive programming problems and one LeetCode problem**. Each CP problem has a slot that tells you why it's there and how long to spend:

| Slot | What it is | Time box |
|---|---|---|
| Learn | A classic (CSES, AtCoder DP) that teaches the week's technique. Read the chapter first. | until solved; use the chapter |
| Warm-up | On topic, a little below your level | 20–30 min |
| Core | On topic, at your training level | 45–60 min |
| Stretch | On topic, hard for you right now | 60–90 min, then editorial |
| Mixed | Off topic, Div 2 style thinking. The week's topic is no hint here. | 45–60 min |
| Review | A topic from an earlier week, so it doesn't fade | 45 min |
| Drill | Phase 5 contest practice. Time yourself. | as in a round |

Day 7 of each week is a **review day**: one problem from an older topic, one from this week, one stretch. Weeks 16, 26 and 39 are **checkpoints**: no new theory, mixed problems and virtual contests.

## A practice day

Two and a half to three and a half hours. Split it if you have to; don't skip it.

1. **Read (20–30 min).** The chapter section for the week, or re-read your notes. Only on Learn days do you need the full chapter.
2. **Problem 1 (Learn or Warm-up).** Solve it cleanly, then compare with a good solution. Clean code is speed later.
3. **Problem 2 (Core).** The most important problem of the day. Give it an honest 45 minutes before any hint.
4. **Problem 3 (Stretch or Mixed).** Try hard. If the time box runs out, use the stuck protocol below.
5. **LeetCode (20–40 min).** Patterns for interviews. Write it in C++ and aim for the optimal complexity first time.
6. **Two minutes of notes.** One line per problem: the key idea, in your words. "Sort by end time, then greedy." "Answer is at most 2, check if 0 or 1." These lines are gold before a contest.

## The stuck protocol

Being stuck is the training. Giving up early wastes the struggle; struggling forever wastes the day. Use this:

1. **Time box ends.** Write down what you know and what you tried.
2. **Read only the first hint**, or the first paragraph of the editorial. Try again for 15 minutes.
3. **Still stuck: read the full idea,** then close the editorial and **write the code yourself.** Never copy.
4. **Mark it for a re-solve.** In a week, solve it again from scratch without looking. If you can't, you didn't learn it yet.

The worst habit in CP is reading a solution, nodding, and moving on. If you didn't write it yourself, it didn't happen.

## Contests: where rating actually moves

Practice builds skill; rated rounds convert it into rating. Every week:

- **Two rated rounds.** Div 2, Div 3, Div 4 and Educational rounds all count. If you miss one, do a **virtual contest** of an old round with the timer running.
- **Upsolve within 48 hours.** After each round, solve the first problem you couldn't solve during the round. The Contests page shows an upsolve board for every round you've done.
- **Don't fear rating drops.** Your rating will go down in some rounds. Players who do every round and upsolve them keep climbing; players who skip rounds to protect their rating stay where they are.

Chapter 33 covers contest strategy in detail: reading order, when to skip, how to avoid penalties.

## How to read an editorial

When you do read one, read it like this: what is the **one observation** that makes the problem easy? Write that sentence down. Then check how the solution uses it, and what the complexity is. Most editorials are 80% details around one key idea, and that idea is what you're trying to steal.

## Habits that decide the year

- **Consistency beats intensity.** Three problems every day beats twenty on Sunday. Missing a day is fine; missing two in a row is how plans die. The backlog on the Today page is there so you can catch up instead of restarting.
- **Don't look at tags.** Tags tell you the idea, and finding the idea is the skill. The site hides them by default.
- **Test before you submit.** Run the samples, then one edge case you invented (n = 1, all equal, maximum values). A wrong answer costs 10 minutes of penalty and, worse, your focus.
- **Practice above your rating.** Most practice should sit 100 to 300 above your current rating. Solving many easy problems feels productive and moves nothing.
- **Keep the LeetCode track going.** It's light, and it's your placement prep. Chapter 36 maps LeetCode patterns to CP.

## Using this site

- **Ticks.** Codeforces and LeetCode problems tick themselves when you sync (it happens every time you open the site, and every 10 minutes). CSES and AtCoder problems you tick yourself.
- **Swaps.** If you solved a planned Codeforces problem before the plan started, it's already swapped for a fresh one from the week's pool. The swap button gives you a different problem from the pool if one really isn't working for you. Use it rarely: the problem you want to skip is often the one you need.
- **Backup.** Your ticks for CSES and AtCoder live in the browser. Settings has a backup button; use it now and then, and to move to a new device.
- **Stats.** The rating chart shows where the plan expects you to be. If you fall behind the dashed line for a month, look at the Stats page for weak tags and spend review days there.

## If you fall behind

Life happens: exams, illness, travel. When you come back:

1. Don't try to clear the whole backlog. Do **today's** problems first.
2. Clear backlog problems from the current week only. Older backlog: Core slots only, skip Warm-ups.
3. If you are more than two weeks behind, move the start date in Settings so the plan lines up with where you are. The point is the order and the habit, not the calendar.

Now open [Chapter 1](/book/01-cpp-for-cp) and set up your template. Day 1's first problem is waiting.
