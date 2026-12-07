After the classics, DP problems at 1700 to 2000 add one more ingredient: a state that's a **bitmask**, a **digit position**, a **tree vertex**, or a transition that's too slow until you **speed it up** with prefix sums or a data structure. This chapter covers each.

## Bitmask DP

When n ≤ 20 and the state needs to know **which** items are used, store the set as a mask.

**Assignment / matching** (AtCoder DP "Matching"): n men, n women, compatibility matrix; count perfect matchings. Process men in order; dp[mask] = ways to match the first popcount(mask) men to the women in mask.

```cpp
long long countMatchings(const vector<vector<int>>& ok) {
    int n = ok.size();
    const long long MOD = 1e9 + 7;
    vector<long long> dp(1 << n, 0);
    dp[0] = 1;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (!dp[mask]) continue;
        int i = __builtin_popcount(mask);            // next man to match
        if (i >= n) continue;
        for (int w = 0; w < n; w++)
            if (ok[i][w] && !(mask >> w & 1))
                dp[mask | 1 << w] = (dp[mask | 1 << w] + dp[mask]) % MOD;
    }
    return dp[(1 << n) - 1];
}
```

**Hamiltonian paths** (CSES "Hamiltonian Flights"): dp[mask][v] = number of paths visiting exactly the vertices in mask, ending at v. O(2^n · n^2). The travelling salesman problem is the same with min instead of sum.

**Packing into bins** (CSES "Elevator Rides"): dp[mask] = (fewest rides, smallest weight in the last ride) for the people in mask. Storing a pair and comparing lexicographically is a neat trick: it lets one dimension (rides) dominate and the other break ties.

**Iterating submasks**: dp over partitions ("split the set into groups", AtCoder DP "Grouping") iterates over submasks of each mask, O(3^n) total.

## Digit DP

Count numbers in [0, N] (N up to 10^18) with some digit property. Build the number digit by digit from the most significant; the state is (position, whether we're still equal to N's prefix — "tight", plus whatever the property needs).

**Example: count numbers in [0, N] with no two adjacent equal digits** (CSES "Counting Numbers" asks this on a range [a, b]: answer f(b) − f(a − 1)).

```cpp
// numbers in [0, N] with no two equal adjacent digits
long long countNoAdjacentEqual(long long N) {
    if (N < 0) return 0;
    string s = to_string(N);
    int L = s.size();
    // memo[pos][last digit + 1][started]: only for non-tight states
    vector<vector<array<long long,2>>> memo(L, vector<array<long long,2>>(11, {-1, -1}));
    auto go = [&](auto&& self, int pos, int last, bool tight, bool started) -> long long {
        if (pos == L) return 1;
        if (!tight && memo[pos][last + 1][started] != -1) return memo[pos][last + 1][started];
        int hi = tight ? s[pos] - '0' : 9;
        long long res = 0;
        for (int d = 0; d <= hi; d++) {
            if (started && d == last) continue;
            bool nowStarted = started || d != 0;
            res += self(self, pos + 1, nowStarted ? d : -1, tight && d == hi, nowStarted);
        }
        if (!tight) memo[pos][last + 1][started] = res;
        return res;
    };
    return go(go, 0, -1, true, false);
}
```

The ingredients are always the same:

- **tight**: are we still on N's prefix? If yes, the current digit can go up to s[pos]; otherwise up to 9.
- **started**: have we placed a non-zero digit? Leading zeros often don't count as digits.
- the **property state**: last digit, digit sum so far, remainder mod k, count of some digit.

AtCoder DP "Digit Sum": count numbers ≤ K (K has up to 10^4 digits) whose digit sum is divisible by D: state (position, tight, sum mod D).

## DP on trees

dp[v][...] summarises v's subtree (chapter 30). Typical states: whether v is chosen/coloured/matched; the number of chosen vertices in the subtree (a knapsack over children, which is O(n^2) total if you bound the loops by subtree sizes); the longest path going down from v.

**Rerooting** gives answers for all roots (chapter 30): AtCoder DP "Subtree", CSES "Tree Distances II".

## Speeding up transitions

A DP is too slow when each state looks at many previous states. Three common fixes:

### Prefix sums over the previous row

If dp[i][j] = Σ dp[i−1][k] for k in a range [j − a, j], keep prefix sums of row i − 1 and each state is O(1). AtCoder DP "Candies" (distribute K candies among N children, child i gets at most a_i): O(N·K) instead of O(N·K^2).

```cpp
// dp[i][k] = ways to give k candies to the first i children
long long candies(const vector<int>& a, int K) {
    const long long MOD = 1e9 + 7;
    vector<long long> dp(K + 1, 0);
    dp[0] = 1;
    for (int lim : a) {
        vector<long long> pre(K + 2, 0), nd(K + 1, 0);
        for (int k = 0; k <= K; k++) pre[k + 1] = (pre[k] + dp[k]) % MOD;
        for (int k = 0; k <= K; k++) nd[k] = (pre[k + 1] - pre[max(0, k - lim)] + MOD) % MOD;
        dp = nd;
    }
    return dp[K];
}
```

### A data structure over previous states

If dp[i] = max over j < i with h[j] < h[i] of dp[j] + w[i] (AtCoder DP "Flowers": the weighted LIS), store dp values in a Fenwick tree or segment tree indexed by h, and query the prefix maximum: O(n log n). CSES "Increasing Subsequence II" counts increasing subsequences the same way with a Fenwick tree of counts.

### Monotonic deque

If dp[i] = min over a sliding window of j of dp[j] + cost, the window minimum (chapter 18) makes it O(n).

## Other DP shapes you'll meet

- **DP over pairs of positions** (two pointers in two strings, two walkers on a grid).
- **Expected-value DP** (chapter 16).
- **Profile / broken-profile DP** over a grid with a mask of the current column (CSES "Counting Tilings"). Above 1800, but good to have seen.
- **dp with "answer is small" dimensions**: when an answer is bounded by log n or sqrt n, make it a state dimension.

## How to approach a hard DP

1. Write the brute force recursion with all parameters it needs.
2. Look at which parameters actually matter for the future. Compress the rest.
3. Count states × transitions. Too slow? Look for a transition that sums or maximises over a **range**: prefix sums, data structures, deques.
4. Still too slow? Swap what's a state and what's a value (knapsack with large capacity: index by value).

## Practice

Week 25 (interval, game and bitmask DP), week 34 (digit DP and optimised transitions), week 38 (tree DP, rerooting, harder subset DP). The AtCoder Educational DP Contest (letters A to Z) is the best single DP resource there is; the plan uses most of it.
