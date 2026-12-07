A handful of DP problems are so standard that you should be able to write them in your sleep: knapsack, longest increasing subsequence, longest common subsequence and edit distance, and interval DP. Many contest problems are one of these with a twist.

## 0/1 knapsack

n items with weight w_i and value v_i; capacity W; each item at most once; maximise value.

- dp[i][c] = best value using the first i items with total weight ≤ c.
- Transition: skip item i, or take it: dp[i][c] = max(dp[i−1][c], dp[i−1][c − w_i] + v_i).

One-dimensional version: loop capacity **downwards**, so dp[c − w] still holds the value from before item i was considered (each item used at most once):

```cpp
long long knapsack(const vector<int>& w, const vector<long long>& v, int W) {
    vector<long long> dp(W + 1, 0);
    for (size_t i = 0; i < w.size(); i++)
        for (int c = W; c >= w[i]; c--)
            dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
    return dp[W];
}
```

Looping **upwards** gives the unbounded knapsack (each item any number of times). That one-character difference is worth understanding fully. CSES "Book Shop", AtCoder DP "Knapsack 1".

### When the capacity is huge

AtCoder DP "Knapsack 2": W up to 10^9 but values small. Swap the roles: dp[val] = minimum weight to get exactly value val. The answer is the largest val with dp[val] ≤ W. **When one dimension is too big, index by the other one.**

### Subset sums

"Which sums can be formed?" is knapsack with booleans (CSES "Money Sums"), or with a bitset for speed (chapter 12). "Count ways to split 1..n into two equal-sum sets" is counting knapsack (CSES "Two Sets II"; divide by 2 at the end with a modular inverse, since each split is counted twice).

## Longest increasing subsequence

O(n^2) version: dp[i] = length of the LIS ending at i = 1 + max dp[j] over j < i with a[j] < a[i].

O(n log n) version: keep `tails[k]` = the smallest possible last element of an increasing subsequence of length k + 1. For each element, replace the first tail ≥ it (or append):

```cpp
int lis(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);   // strictly increasing
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}
```

Use `upper_bound` for non-decreasing subsequences. `tails` is not an actual subsequence; only its length is meaningful. CSES "Increasing Subsequence".

Many problems hide an LIS: "maximum number of nested envelopes" (sort by one dimension, LIS on the other, careful with ties), "minimum number of non-increasing subsequences that cover the array" (equals the length of the longest strictly increasing subsequence).

## Longest common subsequence and edit distance

LCS of strings s and t:

- dp[i][j] = LCS of s[0..i) and t[0..j).
- If s[i−1] == t[j−1]: dp[i][j] = dp[i−1][j−1] + 1; else max(dp[i−1][j], dp[i][j−1]).

Edit distance (insert, delete, replace, each cost 1; CSES "Edit Distance"):

```cpp
int editDistance(const string& s, const string& t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 0; i <= n; i++) dp[i][0] = i;      // delete everything
    for (int j = 0; j <= m; j++) dp[0][j] = j;      // insert everything
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = min({dp[i - 1][j] + 1,                               // delete s[i-1]
                            dp[i][j - 1] + 1,                               // insert t[j-1]
                            dp[i - 1][j - 1] + (s[i - 1] != t[j - 1])});    // replace or match
    return dp[n][m];
}
```

To **reconstruct** the actual subsequence or edit script, walk back from dp[n][m], at each step choosing the transition that produced the value. AtCoder DP "LCS" asks for the string itself.

## Grid and path DP

dp over a grid where you move right/down is the 2D version of chapter 23. Variants: maximise the sum collected, count paths with obstacles, two people walking at once (state = both positions, or step number + both rows).

## Interval DP

dp[l][r] = the answer for the subarray/substring l..r, computed from shorter intervals. Fill by increasing length.

**Example: Removal Game (CSES).** Players alternately take the first or last number; each maximises their own total. dp[l][r] = (first player's score) − (second player's score) on a[l..r]:

```cpp
long long removalGame(const vector<long long>& a) {
    int n = a.size();
    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    for (int len = 1; len <= n; len++)
        for (int l = 0; l + len - 1 < n; l++) {
            int r = l + len - 1;
            if (len == 1) { dp[l][r] = a[l]; continue; }
            dp[l][r] = max(a[l] - dp[l + 1][r], a[r] - dp[l][r - 1]);
        }
    return dp[0][n - 1];   // difference; first player's score = (sum + diff) / 2
}
```

AtCoder DP "Deque" is the same game. **"Slimes"** (merge adjacent piles, cost = merged size, minimise total) is the classic O(n^3) interval DP: dp[l][r] = min over split points k of dp[l][k] + dp[k+1][r] + sum(l..r).

## Rectangle cutting and other "split" DPs

CSES "Rectangle Cutting": dp[a][b] = minimum cuts to split an a × b rectangle into squares = 0 if a == b, else the minimum over all horizontal and vertical cuts. O(a·b·(a + b)), fine for 500.

## Counting DP with constraints

CSES "Array Description": some positions fixed, others free in [1, m], adjacent values differ by at most 1. dp[i][v] = number of ways for the first i positions with a[i] = v. Transition from v − 1, v, v + 1. This "value as a state dimension" pattern is everywhere in counting problems.

## Recognising which classic it is

| Signal | Probably |
|---|---|
| choose items, capacity limit | knapsack |
| "subsequence", "increasing" | LIS |
| two strings, align them | LCS / edit distance |
| merge/split adjacent things, small n (≤ 500) | interval DP |
| a game taking from the ends | interval DP (minimax) |
| grid, moves right/down | grid DP |

## Practice

Week 15 runs through all of these: AtCoder DP D, E, F, H and the CSES classics (Book Shop, Array Description, Edit Distance, Increasing Subsequence, Money Sums, Two Sets II, Rectangle Cutting), plus Codeforces DP at 1300 to 1600.
