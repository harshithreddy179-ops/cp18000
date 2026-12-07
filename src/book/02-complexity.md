Before you think about *how* to solve a problem, the constraints already tell you *how fast* the solution has to be. Experienced contestants read the constraints first and immediately know which ideas are even possible.

## The budget

A Codeforces judge does roughly **10^8 to 3·10^8 simple operations per second** in C++. "Simple" means additions, comparisons, array accesses. Operations on `map`, `set` or with heavy modulo are several times more expensive.

So with a 1 or 2 second limit, aim for **at most about 10^8 operations** and you'll pass comfortably. Between 10^8 and 10^9 you need a light constant factor. Above 10^9, rethink.

## From n to complexity

| n up to | Intended complexity | Typical idea |
|---|---|---|
| 10 to 11 | O(n!) | try all permutations |
| 20 | O(2^n · n) | all subsets, bitmask DP |
| 40 | O(2^(n/2)) | meet in the middle |
| 100 to 500 | O(n^3) | triple loop, Floyd–Warshall, interval DP |
| 2000 to 5000 | O(n^2) | double loop, 2D DP |
| 10^5 to 10^6 | O(n log n) or O(n) | sort, binary search, two pointers, segment tree |
| 10^9 to 10^18 | O(log n) or O(sqrt n) or O(1) | math formula, binary search on answer, fast power |

Read it backwards too: if n = 2·10^5 and you have an O(n^2) idea, that's 4·10^10 operations and it **will** time out, so don't code it. Find the observation that gets rid of a factor of n.

## Sum of n over test cases

Many problems say: *t ≤ 10^4 test cases, and the sum of n over all test cases does not exceed 2·10^5.* This means:

- Work proportional to n per test is fine: total 2·10^5.
- Work proportional to the **maximum** n per test is not: 10^4 tests × 2·10^5 = 2·10^9. So never `memset` or allocate a global array of size 2·10^5 inside each test. Size things by this test's n.
- O(n^2) per test is still dangerous: one test can have n = 2·10^5.

## Counting operations in loops

Nested loops multiply. But be careful about loops whose inner part is not the full range:

```cpp
for (int i = 1; i <= n; i++)
    for (int j = i; j <= n; j += i)  // runs n/i times
        work();
```

Total: n/1 + n/2 + n/3 + ... + n/n ≈ **n ln n**. This harmonic-series pattern appears in sieves and "for every divisor" loops, and it's fast: for n = 10^6 it's about 1.4·10^7.

The sieve of Eratosthenes is O(n log log n), effectively linear.

## Amortized complexity

Some loops look quadratic but aren't, because the total work over the whole run is bounded:

```cpp
// two pointers: r only moves forward, so the while loop runs n times IN TOTAL
int r = 0;
for (int l = 0; l < n; l++) {
    while (r < n && ok(l, r)) r++;
    // ...
}
```

The same argument applies to a monotonic stack: each element is pushed once and popped at most once, so the whole thing is O(n) even though there's a `while` inside a `for`. When you see a nested loop, ask: **how many times in total** can the inner loop run?

## log factors

log2(2·10^5) ≈ 18 and log2(10^18) ≈ 60. So:

- O(n log n) with n = 2·10^5 is about 3.6·10^6. Easy.
- O(n log^2 n) is about 6.5·10^7. Usually fine.
- O(n log n) with a `map` inside is several times slower than with a sorted `vector`. Usually still fine.

## Memory

Memory limit is usually 256 MB.

| Thing | Size |
|---|---|
| `int` | 4 bytes |
| `long long` | 8 bytes |
| 10^7 ints | 40 MB |
| 5000 × 5000 ints | 100 MB |
| 5000 × 5000 long longs | 200 MB, dangerous |

`vector<vector<int>>` with many small inner vectors has overhead of about 24 bytes per inner vector. 10^6 empty inner vectors is 24 MB already. A recursion of depth 10^6 uses stack memory too.

When a 2D DP table is too big, check whether each row depends only on the previous row. Then two rows are enough (chapter 24).

## Using constraints as hints

Constraints are part of the problem statement, and setters choose them on purpose.

- **n ≤ 20** next to 10^5 elsewhere: something is exponential in n. Bitmasks.
- **Values ≤ 10^6** while n ≤ 2·10^5: you can index arrays by value (counting, sieve over values).
- **k ≤ 100** with n ≤ 10^5: O(n·k) is intended.
- **n ≤ 10^18**: the answer is a formula, or binary search, or something that cycles.
- **t ≤ 10^4 with tiny n**: maybe precompute everything once.
- **A strange limit like n ≤ 5000** in a Div 2 C: O(n^2) DP or O(n^2) brute force over pairs.

## Practice

Every problem you solve this year, before coding, say out loud: "n is up to ___, so I need about ___." It takes three seconds and saves you from implementing solutions that can't pass.
