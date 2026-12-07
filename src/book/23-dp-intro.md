Dynamic programming is the topic that most separates 1400 from 1800. It isn't a single algorithm: it's a way of thinking. You describe the problem with **states**, write how each state depends on smaller ones, and let a table do the rest. Once that way of thinking clicks, a huge class of problems opens up.

## The idea

A problem has optimal substructure when the best answer for a big instance is built from best answers for smaller instances, and those smaller instances overlap (the same subproblem is needed many times). Then you solve each subproblem **once** and store it.

Fibonacci, the smallest example: computing F(n) by plain recursion calls F(n−2) twice, F(n−3) three times, and takes exponential time. Storing each F(i) makes it O(n).

## The four questions

Every DP solution is answers to four questions. Write them down before coding.

1. **State**: what does dp[...] mean, in words? "dp[i] = the number of ways to make sum i." Be exact, including the boundaries.
2. **Transition**: how is dp[state] computed from smaller states? Think about the **last decision**: what was the last coin, the last step, the last element taken?
3. **Base case**: the smallest states, set directly. dp[0] = 1 (one way to make sum 0: take nothing).
4. **Answer and order**: which state is the answer, and in which order do you fill the table so dependencies are ready?

## Example 1: Dice Combinations (CSES)

Count the ways to get sum n by throwing a die repeatedly (order matters).

1. State: dp[s] = number of ordered sequences of throws with sum s.
2. Transition: the last throw was 1..6, so dp[s] = dp[s−1] + ... + dp[s−6].
3. Base: dp[0] = 1.
4. Answer dp[n]; fill s from 1 upwards.

```cpp
const long long MOD = 1e9 + 7;
long long diceCombinations(int n) {
    vector<long long> dp(n + 1, 0);
    dp[0] = 1;
    for (int s = 1; s <= n; s++)
        for (int f = 1; f <= 6 && f <= s; f++)
            dp[s] = (dp[s] + dp[s - f]) % MOD;
    return dp[n];
}
```

## Example 2: Minimizing Coins (CSES)

Minimum number of coins to make sum x, with unlimited coins of given values.

1. State: dp[s] = minimum coins with total s (infinity if impossible).
2. Transition: the last coin is some c: dp[s] = min over coins c ≤ s of dp[s − c] + 1.
3. Base: dp[0] = 0.

```cpp
int minCoins(const vector<int>& coins, int x) {
    const int INF = 1e9;
    vector<int> dp(x + 1, INF);
    dp[0] = 0;
    for (int s = 1; s <= x; s++)
        for (int c : coins)
            if (c <= s && dp[s - c] != INF) dp[s] = min(dp[s], dp[s - c] + 1);
    return dp[x] == INF ? -1 : dp[x];
}
```

This is where the greedy "largest coin first" fails and DP doesn't (chapter 6).

## Example 3: ordered vs unordered counting

CSES "Coin Combinations I" counts **ordered** ways (2+1 and 1+2 differ): loop over sums outside, coins inside, exactly like the dice. "Coin Combinations II" counts **unordered** ways (multisets): loop over **coins outside**, sums inside, so each combination is built in one fixed coin order.

```cpp
// unordered: each multiset of coins counted once
vector<long long> dp(x + 1, 0);
dp[0] = 1;
for (int c : coins)
    for (int s = c; s <= x; s++)
        dp[s] = (dp[s] + dp[s - c]) % MOD;
```

Swapping two loops changes the answer completely. Make sure you can explain why.

## Example 4: Frog 1 (AtCoder DP A)

A frog jumps from stone i to i+1 or i+2, paying |h_i − h_j|. Minimum total cost to reach stone n.

- dp[i] = minimum cost to reach stone i.
- dp[i] = min(dp[i−1] + |h_i − h_{i−1}|, dp[i−2] + |h_i − h_{i−2}|).
- dp[0] = 0.

"Frog 2" allows jumps up to k: the same with a loop over the last jump length. "Vacation" adds a second dimension: dp[i][a] = best happiness for the first i days if day i's activity is a.

## Adding a dimension

When "the best up to position i" doesn't capture enough to decide the future, add what's missing to the state:

- what the last element/activity was (Vacation);
- how many items you've used so far;
- the current value or remainder (Array Description: dp[i][v] = ways where position i holds value v);
- whether some condition has already happened (a flag 0/1).

The question to ask: **"to continue from here, what do I need to remember?"** That's your state. Then check the table size: states × transitions per state ≤ about 10^8.

## Grid DP

Count paths in a grid moving right or down, avoiding traps (CSES "Grid Paths I"):

```cpp
// grid of '.' and '*', count paths from (0,0) to (n-1,n-1)
long long gridPaths(const vector<string>& g) {
    int n = g.size();
    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    if (g[0][0] == '.') dp[0][0] = 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            if (g[i][j] == '*') { dp[i][j] = 0; continue; }
            if (i > 0) dp[i][j] = (dp[i][j] + dp[i - 1][j]) % MOD;
            if (j > 0) dp[i][j] = (dp[i][j] + dp[i][j - 1]) % MOD;
        }
    return dp[n - 1][n - 1];
}
```

## Top-down vs bottom-up

- **Bottom-up** (the loops above): fill the table in dependency order. Fast, no recursion depth issues.
- **Top-down** (memoised recursion): write the recursive formula, and cache results. Easier when the order is awkward or only a few states are actually reached.

```cpp
vector<long long> memo;                  // initialise to -1
long long f(int s, const vector<int>& coins) {
    if (s == 0) return 0;
    if (memo[s] != -1) return memo[s];
    long long best = LLONG_MAX / 2;
    for (int c : coins) if (c <= s) best = min(best, f(s - c, coins) + 1);
    return memo[s] = best;
}
```

Both are correct; use the one you can write without bugs. Bottom-up is usually preferred for speed and for the memory trick below.

## Saving memory

If row i only depends on row i − 1, keep two rows (or one, filled in the right direction). 0/1 knapsack in one array loops the capacity **downwards** so each item is used once (chapter 24).

## Debugging a DP

1. Print the table for a tiny input and compare with what you'd compute by hand.
2. Check the base case and the boundaries (index −1, sums below 0).
3. Check the loop order: is every state you read already final?
4. Check overflow and the modulus.
5. Compare against a brute force (chapter 22) on random small inputs.

## How to get good at DP

There's no shortcut: solve a lot of DP problems, and for each one write the four answers (state, transition, base, order) in a comment before the code. After 50 problems you'll start seeing states immediately. The plan gives you two full DP weeks now (14 and 15), then 25, 34 and 38, and DP shows up in Mixed slots all year.

## Practice

Week 14: AtCoder DP A to C and the CSES DP section's first problems (Dice Combinations, Minimizing Coins, Coin Combinations I and II, Removing Digits, Grid Paths I), plus Codeforces DP at 1200 to 1500.
