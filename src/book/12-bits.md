Bitwise operations show up in two ways: as a **tool** (masks for subsets, fast tricks) and as a **topic** (problems about XOR, AND, OR). For the topic, one idea solves most problems: **look at each bit separately.**

## The operators

| Operator | Meaning | Example (5 = 101, 3 = 011) |
|---|---|---|
| `a & b` | AND: 1 where both are 1 | 5 & 3 = 1 |
| `a \| b` | OR: 1 where either is 1 | 5 \| 3 = 7 |
| `a ^ b` | XOR: 1 where they differ | 5 ^ 3 = 6 |
| `~a` | NOT: flip every bit | ~5 = −6 (as `int`) |
| `a << k` | shift left: multiply by 2^k | 5 << 1 = 10 |
| `a >> k` | shift right: divide by 2^k | 5 >> 1 = 2 |

**Precedence trap:** `&`, `|`, `^` bind **weaker** than `==`. `x & 1 == 0` means `x & (1 == 0)`, which is always 0. Always parenthesise: `(x & 1) == 0`.

**Width trap:** `1 << 40` overflows `int`. Write `1LL << 40`.

## Single-bit operations

```cpp
bool has  = (x >> k) & 1;   // is bit k set?
x |=  (1LL << k);           // set bit k
x &= ~(1LL << k);           // clear bit k
x ^=  (1LL << k);           // toggle bit k
long long low = x & -x;     // lowest set bit, as a value (x > 0)
x &= x - 1;                 // clear the lowest set bit
bool pow2 = x > 0 && (x & (x - 1)) == 0;
int highest = __lg(x);      // index of the highest set bit (x > 0)
int ones = __builtin_popcountll(x);
```

## XOR: the facts that solve problems

- a ^ a = 0 and a ^ 0 = a. XOR is its own inverse.
- XOR is commutative and associative: order doesn't matter.
- So **XOR of a list where every value appears twice except one = that one value.**
- Prefix XOR works like prefix sums: xor(l..r) = px[r] ^ px[l−1] (chapter 7).
- 1 ^ 2 ^ ... ^ n has a period-4 formula:

```cpp
long long xorUpTo(long long n) {   // 0 ^ 1 ^ ... ^ n
    switch (n % 4) { case 0: return n; case 1: return 1; case 2: return n + 1; default: return 0; }
}
```

- If a ^ b = c then a ^ c = b. "Find a pair with XOR equal to k" is "for each a, is a ^ k present?".

## Sums and bitwise operations

- a + b = (a ^ b) + 2 · (a & b). XOR is addition without carries; AND marks where the carries happen.
- a | b = (a ^ b) + (a & b) = a + b − (a & b).
- a ^ b ≤ a + b and a & b ≤ min(a, b) ≤ max(a, b) ≤ a | b.

These identities turn "find a, b with a + b = s and a ^ b = x" into arithmetic: a & b = (s − x)/2, which must be a non-negative integer with no bits in common with x.

## Per-bit thinking

When an expression combines numbers with bitwise operators, **each bit position behaves independently**. Solve the problem for one bit, then add up 2^k times the answer for bit k.

**Sum of XOR over all pairs.** For bit k, if c numbers have that bit set, exactly c · (n − c) pairs have it set in their XOR:

```cpp
long long pairXorSum(const vector<long long>& a) {
    long long n = a.size(), res = 0;
    for (int k = 0; k < 31; k++) {
        long long c = 0;
        for (long long x : a) c += (x >> k) & 1;
        res += c * (n - c) * (1LL << k);
    }
    return res;
}
```

The same works for sums of AND (pairs where both have the bit: c(c−1)/2) and OR (all pairs minus pairs where neither has it).

## AND and OR over subarrays

As a subarray grows, its AND can only lose bits and its OR can only gain bits. So:

- for a fixed right end, there are at most about 30 distinct values of OR (or AND) over all left ends;
- "the AND of a subarray is ≥ x" is monotone in the subarray length, which allows two pointers or binary search.

Many problems reduce to "keep the set of distinct ORs ending at the current position": a list of at most 30 values, updated as you move right.

## Greedy from the highest bit

A higher bit outweighs all lower bits together (2^k > 2^(k−1) + ... + 1). So to **maximise** an XOR, AND or OR, decide bits from the highest down: secure bit k if possible, then consider bit k − 1 without breaking the bits you already secured. This is the idea behind the binary trie (max XOR pair, chapter 32) and the XOR basis below.

## Subsets as masks

With n ≤ 20, a subset of {0..n−1} is an integer mask. Loop over all subsets:

```cpp
for (int mask = 0; mask < (1 << n); mask++) {
    long long sum = 0;
    for (int i = 0; i < n; i++)
        if (mask >> i & 1) sum += a[i];
    // use sum
}
```

That's O(2^n · n): fine for n ≤ 20. Loop over all **submasks** of a mask m:

```cpp
for (int s = m; s > 0; s = (s - 1) & m) {
    // s is a non-empty submask of m
}
```

Doing this for every m costs O(3^n) in total, fine for n ≤ 15 or so. Bitmask DP is chapter 25.

## Sum over subsets (SOS DP)

For every mask, compute the sum of f over all its submasks, in O(n · 2^n) instead of O(3^n):

```cpp
// F[mask] starts as f[mask]; afterwards F[mask] = sum of f[s] over all submasks s of mask
void sos(vector<long long>& F, int n) {
    for (int i = 0; i < n; i++)
        for (int mask = 0; mask < (1 << n); mask++)
            if (mask >> i & 1) F[mask] += F[mask ^ (1 << i)];
}
```

The loop over bits is outside on purpose: after processing bit i, F[mask] sums over submasks that differ from mask only in bits 0..i. CSES "SOS Bit Problem" (week 43) asks for exactly these kinds of counts.

## XOR basis

Every set of numbers has a small **basis** (at most 60 numbers for 60-bit values) such that the XORs of subsets of the set are exactly the XORs of subsets of the basis. It answers "maximum XOR of any subset" and "can x be written as a XOR of a subset?":

```cpp
struct XorBasis {
    long long b[61] = {};
    bool insert(long long x) {              // returns false if x was already representable
        for (int k = 60; k >= 0; k--) {
            if (!(x >> k & 1)) continue;
            if (!b[k]) { b[k] = x; return true; }
            x ^= b[k];
        }
        return false;
    }
    long long maxXor() const {
        long long r = 0;
        for (int k = 60; k >= 0; k--) r = max(r, r ^ b[k]);
        return r;
    }
};
```

It's Gaussian elimination over bits. Week 43 (CSES "Maximum Xor Subset").

## Bitset for constant-factor speedups

`bitset<N>` packs N booleans into machine words, so operations on it are about 64 times faster than on a `bool` array. Subset-sum reachability with `reach |= reach << w` is the classic use: O(n · S / 64).

```cpp
bitset<100001> reach;
reach[0] = 1;
for (int w : weights) reach |= reach << w;
// reach[s] == 1 iff some subset sums to s
```

## Practice

Week 9 (1200 to 1500): XOR identities, per-bit counting, greedy by bits. Week 43 adds SOS DP, the XOR basis and the binary trie. Whenever you see XOR in a statement, your first question should be: "what happens to a single bit?"
