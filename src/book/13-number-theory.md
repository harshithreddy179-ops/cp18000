Number theory problems at this level use a small, reusable toolkit: gcd, primes, factorisation, divisors, and a couple of sieves. Learn the code once and you'll recognise when to reach for it.

## GCD and LCM

```cpp
long long g = gcd(a, b);                  // C++17, in <numeric>
long long l = a / gcd(a, b) * b;          // divide first: avoids overflow
```

Facts worth knowing:

- gcd(a, b) = gcd(b, a mod b), the Euclidean algorithm, O(log min(a, b)).
- gcd(a, b) = gcd(a, b − a). So the gcd of a set doesn't change if you replace elements by their differences. **gcd(a_1 + x, ..., a_n + x) = gcd(a_1 + x, a_2 − a_1, ..., a_n − a_1)**: a classic trick for "gcd after adding x to everything".
- gcd(a, b) · lcm(a, b) = a · b.
- The gcd of a prefix can only stay the same or drop to a divisor, so it changes at most log2(max) times. Same for suffixes. "gcd over subarrays" problems use this.

### Extended Euclid

Finds x, y with a·x + b·y = gcd(a, b). Needed for modular inverses when the modulus isn't prime, and for linear Diophantine equations.

```cpp
long long extgcd(long long a, long long b, long long& x, long long& y) {
    if (b == 0) { x = 1; y = 0; return a; }
    long long x1, y1;
    long long g = extgcd(b, a % b, x1, y1);
    x = y1;
    y = x1 - (a / b) * y1;
    return g;
}
```

a·x + b·y = c has integer solutions iff gcd(a, b) divides c.

## Primes

### Testing one number: O(sqrt n)

```cpp
bool isPrime(long long n) {
    if (n < 2) return false;
    for (long long d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}
```

Fine for one number up to 10^12 (10^6 iterations). For 10^18, use Miller–Rabin (rarely needed below 1900).

### Sieve of Eratosthenes: all primes up to N

```cpp
vector<bool> sieve(int N) {
    vector<bool> isP(N + 1, true);
    isP[0] = false;
    if (N >= 1) isP[1] = false;
    for (int i = 2; (long long)i * i <= N; i++)
        if (isP[i])
            for (int j = i * i; j <= N; j += i) isP[j] = false;
    return isP;
}
```

O(N log log N); N = 10^7 runs in well under a second.

### Smallest prime factor sieve: fast factorisation of many numbers

Store the smallest prime factor of every number up to N. Then factorising any x ≤ N takes O(log x):

```cpp
vector<int> spfSieve(int N) {
    vector<int> spf(N + 1, 0);
    for (int i = 2; i <= N; i++)
        if (spf[i] == 0)
            for (int j = i; j <= N; j += i)
                if (spf[j] == 0) spf[j] = i;
    return spf;
}

vector<pair<int,int>> factorize(int x, const vector<int>& spf) {   // (prime, exponent)
    vector<pair<int,int>> f;
    while (x > 1) {
        int p = spf[x], e = 0;
        while (x % p == 0) { x /= p; e++; }
        f.push_back({p, e});
    }
    return f;
}
```

Use it when you need to factorise up to 2·10^5 numbers that are each ≤ 10^7.

### Factorising one number: trial division

```cpp
vector<pair<long long,int>> factorize(long long n) {
    vector<pair<long long,int>> f;
    for (long long p = 2; p * p <= n; p++) {
        if (n % p) continue;
        int e = 0;
        while (n % p == 0) { n /= p; e++; }
        f.push_back({p, e});
    }
    if (n > 1) f.push_back({n, 1});   // what's left is a prime
    return f;
}
```

Every n has at most one prime factor greater than sqrt(n), which is why the leftover is prime.

## Divisors

All divisors come in pairs (d, n/d) with d ≤ sqrt(n):

```cpp
vector<long long> divisors(long long n) {
    vector<long long> d;
    for (long long i = 1; i * i <= n; i++)
        if (n % i == 0) { d.push_back(i); if (i != n / i) d.push_back(n / i); }
    sort(d.begin(), d.end());
    return d;
}
```

From the factorisation n = p1^e1 · ... · pk^ek:

- number of divisors = (e1 + 1) · ... · (ek + 1);
- sum of divisors = Π (p^(e+1) − 1) / (p − 1).

Numbers up to 10^9 have at most 1344 divisors; up to 10^18, at most about 10^5. "Try every divisor" is often fast enough.

**Divisors of all numbers up to N at once:** loop over d and its multiples, the harmonic-series trick (chapter 2). O(N log N):

```cpp
vector<vector<int>> divs(N + 1);
for (int d = 1; d <= N; d++)
    for (int m = d; m <= N; m += d) divs[m].push_back(d);
```

CSES "Counting Divisors" asks for the divisor count of up to 10^5 numbers ≤ 10^6: a counting version of this loop, or the factorisation formula with an SPF sieve.

## Euler's totient

φ(n) counts the integers in [1, n] coprime to n: φ(n) = n · Π (1 − 1/p) over primes p dividing n.

```cpp
long long phi(long long n) {
    long long r = n;
    for (long long p = 2; p * p <= n; p++) {
        if (n % p) continue;
        while (n % p == 0) n /= p;
        r -= r / p;
    }
    if (n > 1) r -= r / n;
    return r;
}
```

Used for Euler's theorem (a^φ(m) ≡ 1 mod m when gcd(a, m) = 1, so exponents can be reduced mod φ(m)) and for counting coprime pairs.

## Patterns in contest problems

- **"Common divisor" problems**: for each candidate divisor d (largest first), count how many numbers are multiples of d using a count array over values. CSES "Common Divisors": the largest d with at least two multiples present. O(V log V).
- **Changing gcd by adding**: use gcd(a, b) = gcd(a, b − a).
- **Parity of divisor counts**: only perfect squares have an odd number of divisors.
- **Large n, small answer**: the answer is often related to the smallest prime factor of n (if n is even, ...; otherwise p = smallest prime factor ...).
- **Coprime constructions**: consecutive integers are coprime; 1 is coprime to everything.

## Practice

Week 10 for the basics, week 29 for SPF sieve, totient and divisor sums (CSES "Sum of Divisors" needs the trick of grouping equal values of n / i). Number theory appears in Div 2 B to D throughout the year; when you see "divisible", "gcd", "prime" or "factor" in a statement, this is the chapter.
