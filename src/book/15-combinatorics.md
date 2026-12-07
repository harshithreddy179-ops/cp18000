Counting problems ask "how many ways?" The answer is almost never found by listing; it's found by a formula built from a few standard pieces, and by counting in a clever order. With factorials and inverses from chapter 14, every formula here is O(1) to evaluate.

## The basic rules

- **Product rule.** Independent choices multiply: 3 shirts and 4 trousers give 12 outfits.
- **Sum rule.** Disjoint cases add: split the count into cases that don't overlap, count each, add.
- **Complement.** Count everything, subtract the bad ones. Often far easier than counting the good ones directly.
- **Bijection.** If two sets correspond one-to-one, they have the same size. Recognising that "your" objects are secretly binary strings or lattice paths is half the battle.

## The standard counts

| Objects | Count |
|---|---|
| sequences of length k from n symbols | n^k |
| arrangements of n distinct items | n! |
| ordered choices of k from n (no repeats) | n! / (n−k)! |
| subsets of size k from n | C(n, k) = n! / (k! (n−k)!) |
| arrangements of a multiset with counts c1, ..., cm | n! / (c1! ... cm!) |
| lattice paths from (0,0) to (a,b) with right/up steps | C(a + b, a) |
| ways to write n as an ordered sum of k non-negative parts | C(n + k − 1, k − 1) |
| ... with k positive parts | C(n − 1, k − 1) |

## Binomial coefficients

Pascal's rule C(n, k) = C(n−1, k−1) + C(n−1, k) gives a DP table for small n without any modular inverse:

```cpp
// C[n][k] for n up to 5000, mod p (works for any modulus)
vector<vector<int>> pascal(int n, int p) {
    vector<vector<int>> C(n + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= n; i++) {
        C[i][0] = 1;
        for (int k = 1; k <= i; k++) C[i][k] = (C[i - 1][k - 1] + C[i - 1][k]) % p;
    }
    return C;
}
```

For large n, use factorials and inverse factorials (chapter 14). Identities you'll use:

- C(n, k) = C(n, n − k).
- Σ_k C(n, k) = 2^n.
- Σ_k C(n, k) (−1)^k = 0 for n ≥ 1 (equal numbers of even and odd subsets).
- Vandermonde: Σ_i C(a, i) · C(b, k − i) = C(a + b, k).
- Hockey stick: C(r, r) + C(r+1, r) + ... + C(n, r) = C(n + 1, r + 1).

## Stars and bars

Distributing n identical items into k distinct boxes = arranging n stars and k − 1 bars in a row = **C(n + k − 1, k − 1)**. If every box must get at least one, first put one in each: C(n − 1, k − 1). CSES "Distributing Apples" is exactly this.

Upper limits per box ("each box holds at most 5") need inclusion–exclusion on top.

## Multinomials: arranging with repeats

The number of distinct strings using the letters of s: n! divided by the factorial of each letter's count. CSES "Creating Strings II" (with factorials mod p).

## Inclusion–exclusion

To count elements in at least one of the sets A1, ..., Am:

|A1 ∪ ... ∪ Am| = Σ|Ai| − Σ|Ai ∩ Aj| + Σ|Ai ∩ Aj ∩ Ak| − ...

In practice: loop over subsets of the "bad properties", count objects having **all** properties in the subset, add with sign (−1)^(size).

**Example: numbers ≤ n divisible by at least one of k given primes** (CSES "Prime Multiples", k ≤ 20):

```cpp
long long countDivisible(long long n, const vector<long long>& p) {
    int k = p.size();
    long long total = 0;
    for (int mask = 1; mask < (1 << k); mask++) {
        long long prod = 1;
        bool tooBig = false;
        for (int i = 0; i < k && !tooBig; i++)
            if (mask >> i & 1) {
                if (prod > n / p[i]) tooBig = true;   // product exceeds n: contributes 0
                else prod *= p[i];
            }
        if (tooBig) continue;
        long long cnt = n / prod;
        total += (__builtin_popcount(mask) & 1) ? cnt : -cnt;
    }
    return total;
}
```

**Derangements** (permutations with no fixed point) count by inclusion–exclusion to D(n) = (n − 1) · (D(n−1) + D(n−2)), with D(1) = 0, D(2) = 1. CSES "Christmas Party".

**Counting coprime pairs** uses the same idea over the square-free divisors of numbers, with the Möbius function as the sign (CSES "Counting Coprime Pairs", week 24).

## Catalan numbers

Cat(n) = C(2n, n) / (n + 1): 1, 1, 2, 5, 14, 42, ... It counts balanced bracket sequences with n pairs, lattice paths that don't cross the diagonal, binary trees with n nodes, ways to triangulate a polygon, and many more. CSES "Bracket Sequences I".

The proof behind the formula is the **reflection trick**: bad paths (that go below the diagonal) correspond one-to-one with paths to a reflected endpoint, so bad = C(2n, n + 1), and good = C(2n, n) − C(2n, n + 1). The same trick counts bracket-like sequences with a fixed prefix (CSES "Bracket Sequences II").

## The contribution technique

When asked for a **sum over all subsets, subarrays or pairs** of some quantity, don't enumerate them. For each element (or each pair), count **how many** of the objects it contributes to, and multiply.

- Sum of all subarray sums: a[i] appears in (i + 1)(n − i) subarrays (0-indexed).
- Sum over all subsets of the maximum: sort; a[i] is the maximum of exactly 2^i subsets (it plus any subset of the smaller ones).
- Number of pairs (i, j) with some property, summed over all permutations: by symmetry, each specific pair has the property in the same fraction of permutations.

This turns most "sum over exponentially many objects" problems into one loop.

## Counting with symmetry

- In a random permutation, every element is equally likely to be at any position, and each of the two orders of any pair is equally likely. So the expected number of inversions is n(n−1)/4, and the total over all n! permutations is n! · n(n−1)/4.
- Rotations of a necklace: Burnside's lemma (CSES "Counting Necklaces") averages fixed points over the symmetry group. It's beyond 1800 but nice to know it exists.

## Counting with DP

When a formula doesn't appear, count with DP: dp[i][state] = number of ways to build the first i positions ending in `state` (chapter 23). Many Div 2 D counting problems are a DP plus one combinatorial formula for a piece of it.

## Practice

Week 11: factorials, binomials, stars and bars, derangements. Week 24: inclusion–exclusion, Catalan numbers, contributions (at 1400 to 1700). Week 35 uses the same tools for probabilities.
