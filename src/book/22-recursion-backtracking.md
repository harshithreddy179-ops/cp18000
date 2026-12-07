When n is small (≤ 8 for permutations, ≤ 20 for subsets, ≤ 40 split in half), the intended solution is often to **try everything**. Doing that cleanly, and pruning when it's too slow, is a skill of its own. It's also how you write the brute force you'll stress test against all year.

## Recursion in one minute

A recursive function solves a problem by solving smaller versions of itself. Two parts:

- **Base case**: the smallest version, answered directly.
- **Recursive step**: reduce the problem and combine the answers.

Think of a call as "trust that it works for smaller inputs", the same way induction works. Don't trace the whole call tree in your head.

## Generating all subsets

Each element is either in or out: 2^n leaves.

```cpp
int n;
vector<int> a, chosen;

void subsets(int i) {
    if (i == n) {
        // use `chosen`
        return;
    }
    subsets(i + 1);                 // skip a[i]
    chosen.push_back(a[i]);
    subsets(i + 1);                 // take a[i]
    chosen.pop_back();              // undo: this is the "backtrack"
}
```

With n ≤ 20 you can also loop over masks (chapter 12). Recursion is better when you want to **prune**.

**Example: CSES "Apple Division".** Split n ≤ 20 apples into two groups with minimum weight difference. Try all 2^n assignments; track the sum of one group; the difference is |total − 2·sum|.

## Generating all permutations

The STL does it: sort, then `next_permutation` until it returns false. O(n! · n), fine for n ≤ 8 or 9. With duplicates in the input, it generates each distinct arrangement once (CSES "Creating Strings").

Recursive version, when you need to prune or build partial permutations:

```cpp
vector<int> perm;
vector<bool> used;

void permute(int n) {
    if ((int)perm.size() == n) { /* use perm */ return; }
    for (int v = 0; v < n; v++) {
        if (used[v]) continue;
        used[v] = true; perm.push_back(v);
        permute(n);
        perm.pop_back(); used[v] = false;
    }
}
```

## Backtracking with pruning

Backtracking builds a solution step by step and abandons a branch as soon as it can't lead to a valid answer.

**Example: 8 queens with blocked squares (CSES "Chessboard and Queens").** Place one queen per row. Keep which columns and diagonals are used; a square (r, c) is on diagonals r + c and r − c + 7.

```cpp
vector<string> board(8);
bool col[8], d1[15], d2[15];
int ways = 0;

void place(int r) {
    if (r == 8) { ways++; return; }
    for (int c = 0; c < 8; c++) {
        if (board[r][c] == '*' || col[c] || d1[r + c] || d2[r - c + 7]) continue;
        col[c] = d1[r + c] = d2[r - c + 7] = true;
        place(r + 1);
        col[c] = d1[r + c] = d2[r - c + 7] = false;
    }
}
```

Pruning techniques, roughly in order of how often they help:

1. **Check constraints as early as possible**, not only at the leaf.
2. **Order choices well**: try the most constrained variable first, or the most promising value first (finds a solution sooner, and with "best so far" bounds, prunes more).
3. **Bound**: if even the most optimistic completion can't beat the best answer found so far, stop (branch and bound).
4. **Symmetry**: fix the first choice when all choices are equivalent up to symmetry.
5. **Memoisation**: if the same sub-state is reached many times, store its result. At that point it's DP (chapter 23).

CSES "Grid Path Description" is the famous hard exercise: count paths with a partly fixed description through a 7×7 grid, which only runs in time with clever pruning (stop when the path splits the unvisited cells into two parts).

## Recursion with a return value

Many problems are "the best value over all choices": return it from the recursion instead of storing globals.

```cpp
// minimum |sumA - sumB| over all splits of a[i..n-1], given current sums
long long best(int i, long long sumA, long long sumB, const vector<long long>& a) {
    if (i == (int)a.size()) return llabs(sumA - sumB);
    return min(best(i + 1, sumA + a[i], sumB, a), best(i + 1, sumA, sumB + a[i], a));
}
```

## Tower of Hanoi: recursion as a proof

Moving n disks from peg A to C: move n − 1 to B, move the largest to C, move n − 1 from B to C. That's 2^n − 1 moves, and the recursion **is** the proof that it works. CSES "Tower of Hanoi".

```cpp
void hanoi(int n, int from, int to, int via, vector<pair<int,int>>& out) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to, out);
    out.push_back({from, to});
    hanoi(n - 1, via, to, from, out);
}
```

## Meet in the middle

2^40 is too many, but 2^20 twice is fine. Split the items into two halves, enumerate all subset sums of each half (about 10^6 each), then combine the halves with sorting and two pointers or binary search.

**Example: count subsets with sum exactly x, n ≤ 40 (CSES "Meet in the Middle").**

```cpp
vector<long long> allSums(const vector<long long>& v) {
    vector<long long> s = {0};
    for (long long x : v) {
        int k = s.size();
        for (int i = 0; i < k; i++) s.push_back(s[i] + x);
    }
    return s;
}

long long countSubsets(const vector<long long>& a, long long x) {
    int h = a.size() / 2;
    vector<long long> L = allSums(vector<long long>(a.begin(), a.begin() + h));
    vector<long long> R = allSums(vector<long long>(a.begin() + h, a.end()));
    sort(R.begin(), R.end());
    long long cnt = 0;
    for (long long s : L) {
        auto range = equal_range(R.begin(), R.end(), x - s);
        cnt += range.second - range.first;
    }
    return cnt;
}
```

O(2^(n/2) · n). The pattern "enumerate halves, combine with a sorted structure" also solves "closest subset sum to x" and "number of paths with XOR k through the middle of a grid".

## When brute force is the intended solution

- Small constraints next to large ones (n ≤ 8 while values ≤ 10^9).
- The answer space is small: the answer is at most 3, or one of a few candidate values.
- A "try each of the 26 letters" or "try each divisor" outer loop, where each try is fast.

Always estimate: number of states × work per state ≤ 10^8.

## Your brute force is a testing tool

Every time you're unsure of a clever solution, write the dumbest correct one (all subsets, all permutations, all pairs) and compare them on random small inputs. Chapter 35 shows the full workflow. Being fast at writing brute forces is worth more than it seems.

## Practice

Week 13: CSES "Apple Division", "Chessboard and Queens", "Tower of Hanoi", "Grid Path Description", plus Codeforces brute-force problems at 1200 to 1500. Week 42 returns to meet in the middle.
