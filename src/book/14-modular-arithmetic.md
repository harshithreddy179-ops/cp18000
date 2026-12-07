"Print the answer modulo 10^9 + 7" appears in a third of counting problems. It's there so the true answer (often astronomically large) fits in a 64-bit integer. Working modulo a prime is mechanical once you know four rules and one trick for division.

## The rules

With M = 10^9 + 7 (prime) or 998244353 (also prime):

```cpp
const long long M = 1e9 + 7;
long long add(long long a, long long b) { return (a + b) % M; }
long long sub(long long a, long long b) { return ((a - b) % M + M) % M; }
long long mul(long long a, long long b) { return a % M * (b % M) % M; }
```

- Reduce after **every** operation. Two numbers below M multiply to at most about 10^18, which fits in `long long` (up to 9.2·10^18).
- After subtraction, add M before taking `%` again, because C++ `%` can return negatives.
- Comparisons don't survive reduction: you can't take max or min of values mod M. If a problem needs the true minimum, compute it without the modulus (or with exact big arithmetic) first.

## Fast exponentiation

a^b mod M in O(log b) by squaring:

```cpp
long long power(long long a, long long b, long long m = M) {
    long long r = 1;
    a %= m;
    if (a < 0) a += m;
    while (b > 0) {
        if (b & 1) r = r * a % m;
        a = a * a % m;
        b >>= 1;
    }
    return r;
}
```

Write b in binary: a^13 = a^8 · a^4 · a^1. The loop squares a to get a^1, a^2, a^4, ... and multiplies in the ones whose bit is set. CSES "Exponentiation".

## Division: the modular inverse

There's no `/` mod M. Instead, multiply by the **inverse**: the number inv(b) with b · inv(b) ≡ 1 (mod M).

For prime M, **Fermat's little theorem** gives b^(M−1) ≡ 1, so inv(b) = b^(M−2):

```cpp
long long inv(long long b) { return power(b, M - 2); }
long long divide(long long a, long long b) { return mul(a, inv(b)); }
```

b must not be a multiple of M. For a non-prime modulus, use extended Euclid (chapter 13), and an inverse exists only when gcd(b, m) = 1.

**Exponents reduce mod M − 1.** Since a^(M−1) ≡ 1, a^e ≡ a^(e mod (M−1)) for a not divisible by M. CSES "Exponentiation II" computes a^(b^c): reduce b^c modulo M − 1 first.

## Factorials and binomial coefficients

Precompute factorials and inverse factorials once; then every C(n, k) is O(1):

```cpp
const int N = 1000000;
long long fact[N + 1], invFact[N + 1];

void precompute() {
    fact[0] = 1;
    for (int i = 1; i <= N; i++) fact[i] = fact[i - 1] * i % M;
    invFact[N] = power(fact[N], M - 2);
    for (int i = N; i > 0; i--) invFact[i - 1] = invFact[i] * i % M;
}

long long C(int n, int k) {
    if (k < 0 || k > n) return 0;
    return fact[n] * invFact[k] % M * invFact[n - k] % M;
}
```

Computing inverse factorials backwards from one exponentiation is faster than N separate exponentiations. CSES "Binomial Coefficients" answers 10^5 queries this way. Chapter 15 is about what to do with C(n, k).

## A modular integer type (optional)

Writing `% M` everywhere is error-prone. A small struct makes the code read like normal math:

```cpp
struct mint {
    static const long long MOD = 1000000007;
    long long v;
    mint(long long x = 0) : v((x % MOD + MOD) % MOD) {}
    mint operator+(mint o) const { return mint(v + o.v); }
    mint operator-(mint o) const { return mint(v - o.v); }
    mint operator*(mint o) const { return mint(v * o.v); }
    mint pow(long long e) const {
        mint r = 1, a = *this;
        while (e > 0) { if (e & 1) r = r * a; a = a * a; e >>= 1; }
        return r;
    }
    mint inv() const { return pow(MOD - 2); }
    mint operator/(mint o) const { return *this * o.inv(); }
};
```

Then `mint ans = mint(n) * (n + 1) / 2;` just works. Use it if it helps you; plain functions are fine too.

## Matrix exponentiation

A linear recurrence, like Fibonacci F(n) = F(n−1) + F(n−2), is a matrix multiplication:

```
| F(n+1) |   | 1 1 |   | F(n)   |
| F(n)   | = | 1 0 | · | F(n−1) |
```

So F(n) comes from the n-th power of a 2×2 matrix, and powers are computed by squaring, exactly like numbers: O(k^3 log n) for a k×k matrix.

```cpp
using Mat = vector<vector<long long>>;

Mat mulMat(const Mat& A, const Mat& B) {
    int n = A.size(), m = B[0].size(), k = B.size();
    Mat C(n, vector<long long>(m, 0));
    for (int i = 0; i < n; i++)
        for (int t = 0; t < k; t++) {
            if (!A[i][t]) continue;
            for (int j = 0; j < m; j++) C[i][j] = (C[i][j] + A[i][t] * B[t][j]) % M;
        }
    return C;
}

Mat matPow(Mat A, long long e) {
    int n = A.size();
    Mat R(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) R[i][i] = 1;
    while (e > 0) {
        if (e & 1) R = mulMat(R, A);
        A = mulMat(A, A);
        e >>= 1;
    }
    return R;
}
```

Applications in week 40: Fibonacci numbers for n up to 10^18 (CSES "Fibonacci Numbers"), dice sums with a 6×6 matrix ("Throwing Dice"), and **counting walks of length k in a graph**: the (i, j) entry of A^k, where A is the adjacency matrix ("Graph Paths I").

## Common traps

- Forgetting to reduce an input value that can be ≥ M (or negative) before multiplying.
- `int` instead of `long long` in a product: `a * b % M` with `int` a, b overflows before the `%`.
- Dividing with `/` instead of multiplying by the inverse.
- Taking max/min of reduced values.
- Using 1e9 + 7 as a `double`: `const long long M = 1e9 + 7;` is fine because the value is converted exactly, but don't do arithmetic on `1e9 + 7` directly.

## Practice

Week 11: exponentiation, inverses, factorials, binomials. Week 40: matrix exponentiation. Week 35: expected values mod p, which use inverses for every division.
