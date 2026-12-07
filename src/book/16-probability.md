Probability problems in Codeforces almost always ask for an **expected value**, usually "modulo 998244353". Two ideas solve most of them: **linearity of expectation** and **expected-value DP**. The modulus is just fractions done with inverses.

## Expected value

E[X] = Σ (value × probability). For a fair die, E = (1 + 2 + ... + 6)/6 = 3.5.

## Linearity of expectation

E[X + Y] = E[X] + E[Y], **always**, even when X and Y depend on each other. This is the most useful fact in the chapter.

Use it with **indicator variables**: to find the expected number of "good events", write the count as a sum of indicators I_k (1 if event k happens, else 0). Then E[count] = Σ P(event k). You never need the joint distribution.

**Example: expected number of fixed points of a random permutation.** I_i = 1 if p_i = i. P(p_i = i) = 1/n. Sum over n positions: **1**, for every n.

**Example: expected number of inversions** in a random permutation: each pair (i < j) is inverted with probability 1/2, so n(n−1)/4.

**Example: CSES "Inversion Probability"** (week 35): each a_i is uniform in [1, r_i]. For each pair i < j, compute P(a_i > a_j) by summing over values (O(r) per pair is fine for the limits there), then add all pairs.

## Expected-value DP

When the process has states, let E[s] = expected remaining cost (or steps) from state s. Then

E[s] = cost(s) + Σ P(s → t) · E[t]

and you solve this from the terminal states backwards.

**Example: expected number of die rolls to get a 6.** E = 1 + (5/6) E, so E = 6. In general, an event with probability p takes 1/p tries on average (geometric distribution).

**Example: AtCoder DP "Sushi" (week 35).** States are (number of plates with 1, 2, 3 pieces). The trick is that picking an empty plate keeps the state the same, which puts E[s] on both sides; solve for it algebraically before writing the DP.

When a state can loop back to itself with probability q, the equation E = c + q·E + (rest) solves to E = (c + rest) / (1 − q). Always move the self-loop to the left side first.

## Probability DP

Sometimes you need the full distribution, not just the mean: dp[i][v] = probability that after i steps the value is v.

```cpp
// distribution of the sum of n dice (CSES "Dice Probability")
vector<double> dist(6 * n + 1, 0.0);
dist[0] = 1.0;
for (int i = 0; i < n; i++) {
    vector<double> nd(6 * n + 1, 0.0);
    for (int s = 0; s <= 6 * i; s++)
        if (dist[s] > 0)
            for (int f = 1; f <= 6; f++) nd[s + f] += dist[s] / 6.0;
    dist = nd;
}
```

AtCoder DP "Coins" is the same shape: dp[i][j] = probability of j heads among the first i coins.

## Doing it modulo a prime

"Print the answer as P · Q^(−1) mod 998244353" means: the answer is a fraction P/Q; print P times the modular inverse of Q (chapter 14).

In practice you never build P and Q separately. Represent **every probability** as a number mod p: the probability 1/6 is `inv(6)`, 2/3 is `2 * inv(3) % p`. Then add and multiply as usual. Linearity and DP work unchanged because the field arithmetic obeys the same rules as fractions.

```cpp
const long long P = 998244353;
long long inv6 = power(6, P - 2, P);   // power() from chapter 14
// expected value of one die: (1+2+...+6) * inv6 = 21 * inv6
long long e = 21 * inv6 % P;
```

**Comparisons and floating point don't mix with this.** If a problem asks "which option is more likely", compute with doubles; if it asks for the exact value mod p, compute mod p.

## Common patterns

- **"Expected number of X"**: linearity with indicators, almost always.
- **"Expected maximum/minimum"**: E[max] = Σ_v P(max ≥ v) for non-negative integers. P(max ≥ v) = 1 − P(all < v), which multiplies nicely for independent variables.
- **"Expected time until ..."**: expected-value DP on states, solved backwards; watch for self-loops.
- **"Probability that ..." over random permutations**: symmetry. Every relative order of k specific elements is equally likely (1/k! each).
- **Random walks with absorbing ends**: linear equations along a line, often with a closed form.

## Common traps

- Multiplying probabilities of dependent events as if independent. Linearity of expectation needs no independence; products of probabilities do.
- Forgetting the self-loop in an expected-value equation.
- Using `double` when an exact answer mod p is required, or vice versa.
- Summing E over states in the wrong direction: expected-remaining DP runs from the end; probability-of-reaching DP runs from the start.

## Practice

Week 35 (1500 to 1900): AtCoder "Sushi", CSES "Dice Probability", "Moving Robots" (probability DP on a grid per robot, then linearity over cells), "Candy Lottery" (E[max] trick) and "Inversion Probability".
