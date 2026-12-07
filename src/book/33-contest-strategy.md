You can be an 1800-strength problem solver and still sit at 1400 if your contests go badly: slow starts, panicked wrong answers, an hour sunk into the wrong problem. Contest performance is its own skill, and it's very trainable.

## How Codeforces rating works (enough to stop worrying about it)

- Your rating changes after every rated round based on your **place** compared to the place your rating predicts. Beat the prediction, gain; fall short, lose.
- The prediction comes from the ratings of everyone in the round. You can't game it; you can only solve more problems, faster, with fewer wrong submissions.
- In Div 2 and Div 1 rounds, **points decrease over time** and each wrong submission costs a penalty. In Div 3, Div 4 and Educational rounds (ICPC rules), your score is the number of problems solved, ties broken by total time plus 10 minutes per wrong attempt on solved problems.
- Rating is noisy. A ±100 swing on one round means nothing. Look at the trend over 10 rounds.

The only reliable way up: **more problems solved per round, earlier.**

## Before the round

- **Same template, same setup** every time. No new editor on contest day.
- **Eat, water, no distractions.** 2 hours of focus is real work.
- **Register early.** Late registration exists but don't rely on it.
- **Warm up** with one easy problem 20 minutes before, to get the typing going.

## During the round

### Order

Read A and B immediately. In Div 2, A and B are solved by almost everyone; your rating depends on how fast. Then C. Read D only when C is done or when you're clearly stuck on C.

**Glance at the standings** after 20 to 30 minutes: if many people solved D but few solved C, D might be easier for you. Problem order isn't always difficulty order.

### Time budgets

A rough guide at your level:

| Problem | Target at 1200–1400 | Target at 1600–1800 |
|---|---|---|
| Div 2 A | 5–10 min | under 5 min |
| Div 2 B | 15–25 min | 10–15 min |
| Div 2 C | 30–50 min | 20–30 min |
| Div 2 D | stretch | 40–60 min |

If you're way over budget on a problem, **switch** to the next one for 10 minutes. Fresh eyes on the old problem often find the idea.

### Before every submission

Thirty seconds that save ten minutes of penalty:

1. Samples pass.
2. Edge case: n = 1, all equal, maximum values. One of them, quickly.
3. Overflow: anything that can exceed 2·10^9 in `long long`?
4. Multi-test: input fully read, no state leaks?
5. Output format matches.

### After a wrong answer

Don't resubmit in a panic with random changes. Re-read the statement (especially "at most"/"exactly", indices, output format), check the five points above, think of one more edge case. If you're still stuck after 10 minutes, write a brute force and stress test it (chapter 35): in a two-hour round, that's often the fastest way to find the bug.

### Stuck on an idea

Use the problem-solving loop (chapter 3): small cases, structure of the answer, invariants. Write a brute force and print a table of answers. Re-read the constraints for hints.

### The last 20 minutes

If you won't solve the current problem, check earlier ones for things the system tests might break: overflow, time limit on max input. In Div 2 with hacks, your pretests-passed solutions can still fail system tests.

## After the round: upsolving

This is where most of the learning happens.

1. **Within 48 hours, solve the first problem you didn't solve in the round.** Try for 30 to 60 minutes on your own first; then read the editorial using the stuck protocol from chapter 0.
2. If you solved it, try the next one.
3. Write the key idea of each upsolved problem in your notebook.
4. For every wrong submission in the round, write down **why** (overflow, misread, wrong greedy, off by one). After ten rounds you'll see your personal top three mistakes, and you can fix them deliberately.

The Contests page tracks this for you: each of your rounds shows which problems you solved in the round, which you upsolved later, and the next one to do.

## Virtual contests

When you can't make a live round, do a **virtual contest**: pick a past round on Codeforces, click "Virtual participation", and compete against the original standings with a real timer. Treat it exactly like a live round, including no editorial until the end. Checkpoint weeks (16, 26, 39) and the whole of phase 5 are built around virtual contests.

Choose rounds you haven't seen. Div 2 and Educational rounds from the last two years match the current style best.

## Which rounds to do

- **Div 3 and Div 4** are great at 1150 to 1400: lots of solvable problems, so you practise speed and accuracy. Div 4 is rated below 1400 and Div 3 below 1600, so enjoy them while they count.
- **Educational rounds** are rated for Div 2 and teach standard techniques.
- **Div 2** rounds are the main event; do them all.
- **Div 1 + 2 combined** and **Global** rounds: do them, the first few problems are Div 2 level.
- Off Codeforces: **AtCoder Beginner Contests** (very clean, great for learning), **CodeChef Starters** and **LeetCode weekly** for extra practice. Times are on the Contests page.

Two Codeforces rounds a week is the target. More is fine if you still upsolve.

## Rating psychology

- **Expect drops.** Everyone has bad rounds. A drop after a good stretch is normal variance, not a sign you got worse.
- **Never skip rounds to protect your rating.** Rating that you're afraid to lose isn't helping you; rounds are where you get better.
- **Judge yourself by problems solved and upsolved**, not by the number next to your name. Rating follows skill with a delay of a few weeks.
- **Plateaus happen** around 1400 and 1600 for most people. The fix is usually harder practice (higher-rated problems) and better upsolving, not more easy problems.

## Penalties and hacks

- In Div 2 scoring, every wrong submission on a problem you later solve costs 50 points; in ICPC-style rounds it costs 10 minutes. Testing two more minutes is almost always cheaper than resubmitting blind.
- **Hacks**: in Div 2 rounds with hacking, you can lock a problem and look at others' code. At your level, ignore hacking; spend the time solving.
- Watch out for being hacked yourself: `unordered_map` without a custom hash, solutions that are borderline on time.

## Practice

Two rated rounds a week, every week, for the whole year. Week 16, 26 and 39 checkpoints and phase 5 are the dedicated contest-skill weeks. Before each round, re-read the "before every submission" list.
