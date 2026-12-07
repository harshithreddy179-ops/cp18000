Binary search is easy to describe and notoriously easy to get wrong by one. This chapter gives you one template that always terminates and always returns the right boundary, and then the far more important idea: **binary search on the answer**.

## The only template you need

Every binary search finds a boundary in a sequence of falses followed by trues:

```
x:      lo ...                   ... hi
ok(x):  F  F  F  F  F  T  T  T  T  T
                       ^ want this: the first true
```

```cpp
// Smallest x in [lo, hi] with ok(x) == true.
// Requires: ok is monotone (false...false true...true).
// Returns hi + 1 if ok is false everywhere.
long long firstTrue(long long lo, long long hi, auto ok) {
    hi++;                                  // search space is [lo, hi]
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;             // mid might be the answer: keep it
        else lo = mid + 1;                 // mid is not: discard it
    }
    return lo;
}
```

Why it terminates: the range [lo, hi] shrinks every iteration because `mid < hi` (mid rounds down) and `lo` moves strictly past `mid` when it moves.

The mirror question, "largest x with ok(x) true" for a predicate that is true...true false...false, is `firstTrue` on the negated predicate, minus one.

Write `lo + (hi - lo) / 2`, not `(lo + hi) / 2`: the sum can overflow when the bounds are near 10^18.

## On sorted arrays

The STL already does it: `lower_bound` is "first element ≥ x", `upper_bound` is "first element > x" (chapter 1). Use them for arrays. Write your own loop when the "array" is a function you compute.

Common counting queries on a sorted vector:

```cpp
// how many elements are < x, <= x, in [l, r]
int lessThan = lower_bound(a.begin(), a.end(), x) - a.begin();
int atMost   = upper_bound(a.begin(), a.end(), x) - a.begin();
int inRange  = upper_bound(a.begin(), a.end(), r) - lower_bound(a.begin(), a.end(), l);
```

## Binary search on the answer

This is the real power. When a problem asks for

- the **minimum** value of something such that a condition holds, or
- **"minimise the maximum"** / **"maximise the minimum"**, or
- the smallest k for which something is possible,

and checking a **given** candidate is easy while finding the best directly is hard, then binary search over the answer with a `check` function.

Monotonicity is what you must verify: if answer x works, does x + 1 also work? If yes, binary search.

### Example: Factory Machines (CSES)

n machines, machine i makes one product every k_i seconds. What's the minimum time to make t products?

- check(T): in time T, machine i makes T / k_i products. Sum them; is it ≥ t?
- Monotone: more time never makes fewer products.
- Bounds: 0 to min(k) · t (the fastest machine alone does it).

```cpp
long long minTime(const vector<long long>& k, long long t) {
    long long hi = *min_element(k.begin(), k.end()) * t;
    auto ok = [&](long long T) {
        long long made = 0;
        for (long long x : k) {
            made += T / x;
            if (made >= t) return true;   // stop early: avoids overflow
        }
        return false;
    };
    return firstTrue(0, hi, ok);
}
```

Note the early exit: summing T / k_i for 2·10^5 machines can overflow `long long` when T is near 10^18. Stop as soon as you have enough.

### Example: minimise the maximum (Array Division, CSES)

Split an array into k contiguous parts to minimise the largest part sum.

- check(S): greedily cut a new part whenever adding the next element would exceed S. Do we use at most k parts?
- Monotone: a bigger S never needs more parts.
- Bounds: max(a) to sum(a).

The greedy inside the check is easy; the whole problem is the realisation that "is S achievable?" is easier than "what is the best S?".

### Example: k-th smallest by counting (Multiplication Table, CSES)

Find the median of all products i · j in an n × n table. You can't list n^2 numbers, but you can **count** how many are ≤ x: row i contributes min(n, x / i). The median is the first x where the count reaches (n^2 + 1) / 2. "Find the k-th smallest of a huge implicit set" is almost always "binary search on the value + count".

## Binary search on real numbers

Iterate a fixed number of times instead of comparing with an epsilon:

```cpp
double lo = 0, hi = 1e9;
for (int it = 0; it < 100; it++) {
    double mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid; else lo = mid;
}
// answer is hi (or lo; they agree to ~1e-9 relative)
```

100 iterations shrink any range by 2^100. That's more than enough, and it can't loop forever.

## Recognising it

- The answer is a number, and "is the answer ≤ X?" is a yes/no question you can answer in O(n) or O(n log n).
- The constraints allow O(n log V), where V is the range of answers (log V ≈ 60 for 10^18).
- Phrases: "minimum possible maximum", "maximum possible minimum", "smallest k such that", "at least t items".

## Ternary search, briefly

When a function first decreases and then increases (unimodal), ternary search finds its minimum: compare f(m1) and f(m2) at two interior points and discard a third. On integers, it's often simpler to binary search on the sign of f(x + 1) − f(x). Week 42 has practice.

## Common traps

- **Non-monotone predicate.** Binary search silently returns garbage. Check monotonicity on paper.
- **Bounds that exclude the answer.** The answer must be inside [lo, hi]. When unsure, widen the bounds; it only costs a few iterations.
- **Overflow in the check.** Cap partial sums, use early exits, or use `__int128`.
- **Off by one in the result.** Test your search on an array of size 1 and on a predicate that's always false.

## Practice

Week 6 is binary search; week 23 brings harder checks (greedy inside the check, data structures inside the check). "Minimise the maximum" will keep appearing in Div 2 C and D all year.
