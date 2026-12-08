The plan gives you one LeetCode problem every day: 365 problems from the NeetCode roadmap, ordered by pattern and aligned with the Codeforces topic of the week where possible. This chapter explains why that track is there, how LeetCode differs from Codeforces, and how to turn it into interview performance.

## Why both

Codeforces trains **finding ideas under time pressure**. LeetCode trains **clean, explainable solutions to standard patterns**, which is what most placement interviews and online assessments test. The overlap is large, but the habits differ:

| | Codeforces | LeetCode / interviews |
|---|---|---|
| Input | read from stdin, many test cases | function arguments, one call per test |
| Goal | correct and fast enough | optimal complexity, clean code, explanation |
| Hidden part | tricky observation | edge cases and follow-up questions |
| Typical topics | math, greedy, constructive, DP, graphs | arrays, hashing, two pointers, trees, linked lists, DP, graphs |

Doing both makes you better at each: CP makes interview problems feel easy; LeetCode makes your CP code cleaner.

## Pattern map

The NeetCode patterns, where they live in this book, and when the plan practises them.

| LeetCode pattern | Handbook | Plan weeks |
|---|---|---|
| Arrays & Hashing | 1, 7 | 1–4, 35, 40, 41, 43, 45, 47 |
| Two Pointers | 8 | 5, 16, 48 |
| Sliding Window | 8 | 7, 44 |
| Stack | 18 | 12, 30, 48, 49 |
| Binary Search | 9 | 6, 23, 42, 50 |
| Linked List | (interview-only) | 8, 11, 31, 50, 51 |
| Trees | 30 | 21, 28, 33, 51, 52 |
| Tries | 32 | 30 |
| Heap / Priority Queue | 18 | 26, 27, 41 |
| Backtracking | 22 | 13, 39 |
| Graphs | 26, 28, 29 | 17, 19, 20, 37, 46 |
| Advanced Graphs | 27, 28 | 18, 46 |
| 1-D DP | 23 | 14 |
| 2-D DP | 24, 25 | 15, 25, 34, 38 |
| Greedy | 6 | 22, 32, 45 |
| Intervals | 6 | 36 |
| Math & Geometry | 5, 13 | 10, 24, 29 |
| Bit Manipulation | 12 | 9, 35 |

**Linked lists** don't appear in contests at all, but they're an interview favourite. The tricks to know: dummy head node, fast and slow pointers (middle, cycle detection), reversing in place, merging sorted lists.

## C++ on LeetCode

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int best = 0, lo = INT_MAX;
        for (int p : prices) {
            lo = min(lo, p);
            best = max(best, p - lo);
        }
        return best;
    }
};
```

- **No global state.** LeetCode calls your function many times in one process. A global array or `static` variable keeps its value between test cases. Keep everything inside the function (or reset it at the start).
- **Pass by reference** (`vector<int>&`) to avoid copies.
- `unordered_map` is safe here (no hacks), and usually expected.
- `long long` for sums: LeetCode's tests include overflow cases too.
- Trees and lists arrive as pointers (`TreeNode*`, `ListNode*`); always handle `nullptr`.

## Solving a LeetCode problem the interview way

Practise saying these steps out loud, even when alone. In an interview, the explanation is half the score.

1. **Clarify.** Input sizes, duplicates, negatives, empty input, what to return if no answer.
2. **Examples.** Work one small example by hand; make one edge case.
3. **Brute force first.** State it and its complexity in one sentence. It shows you understand the problem.
4. **Optimise.** Find the bottleneck; name the pattern (hash map for lookups, two pointers on sorted data, heap for top-k, DP for overlapping subproblems).
5. **Code it cleanly.** Good names, small helper functions.
6. **Test.** Walk through your code with the example and the edge case.
7. **Complexity.** Time and space, with one sentence of justification.

## Time targets

- **Easy**: 10–15 minutes.
- **Medium**: 20–30 minutes. This is the interview level; most of the 365 are mediums.
- **Hard**: 45 minutes, then read a solution and re-solve it two days later.

If you're stuck past the target, use the same stuck protocol as for Codeforces (chapter 0): hint, then idea, then write it yourself, then re-solve later.

## LeetCode contests

LeetCode Weekly (Sundays 8:00 AM IST) and Biweekly (alternate Saturdays 8:00 PM IST) have four problems in 90 minutes. They're good practice for online assessments, which have the same format. Do them when they don't clash with a Codeforces round; Codeforces comes first for this plan's goal.

## When placement season comes

- Re-solve the **Blind 75** subset of what you've done (the problems tagged as classics) a few weeks before interviews. Speed and clean explanations matter more than new problems.
- Practise writing code without an IDE (on paper or a plain editor) a few times.
- Learn to explain one project and one hard problem you solved, start to finish.
- Your Codeforces rating is a strong signal on a resume; at 1600+ it helps you stand out.

## Practice

The daily LeetCode problem is the practice. On the Today page it's the fourth row; it syncs from your LeetCode account each time you open the site.
