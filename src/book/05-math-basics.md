Most Div 2 A and B problems are math in disguise: parity, divisibility, a sum formula, or a pattern you can see after a few small cases. None of it is hard math. It's a small toolkit used quickly.

## Parity

Even + even = even, odd + odd = even, even + odd = odd. Odd · odd = odd; anything · even = even.

Parity arguments settle many "is it possible" questions:

- An operation that adds 2 to an element never changes its parity.
- An operation that changes two elements by +1 and -1 keeps the parity of the sum.
- If you need to reach a target sum with steps of ±2, the parity of the difference must be even.

```cpp
bool odd = x & 1;        // same as x % 2 != 0, and works for negatives
```

`x % 2 == 1` is **false** for negative odd numbers in C++ (`-3 % 2 == -1`). Use `x % 2 != 0` or `x & 1`.

## Divisibility

- a divides b (written a | b) when b % a == 0.
- If a | b and a | c then a | (b + c) and a | (b - c).
- A number is divisible by 3 (or 9) exactly when its digit sum is.
- The product of k consecutive integers is divisible by k!.
- n and n + 1 are always coprime (their gcd is 1).

`gcd` and `lcm` are built into C++17: `gcd(a, b)`, `lcm(a, b)`. `lcm` can overflow: compute `a / gcd(a, b) * b` so the division happens first. Chapter 13 goes deeper.

## Floor and ceiling

- `a / b` for non-negative integers is floor(a / b).
- ceil(a / b) = `(a + b - 1) / b` for non-negative a and positive b.
- The number of multiples of k in [1, n] is n / k. In [l, r]: `r / k - (l - 1) / k` (for l ≥ 1).
- The number of integers in [l, r] is `r - l + 1`.

Example: "how many groups of size k do I need for n people?" is `(n + k - 1) / k`.

## Sums you should know

| Sum | Formula |
|---|---|
| 1 + 2 + ... + n | n(n+1)/2 |
| arithmetic progression a, a+d, ..., k terms | k·(first + last)/2 |
| 1 + 2 + 4 + ... + 2^(k-1) | 2^k − 1 |
| 1^2 + 2^2 + ... + n^2 | n(n+1)(2n+1)/6 |
| number of pairs among n | n(n−1)/2 |
| number of subarrays of an array of length n | n(n+1)/2 |

With n up to 10^9, n(n+1)/2 is about 5·10^17: `long long`, and multiply after converting.

## Modulo arithmetic, the basics

When the statement says "print the answer modulo 10^9 + 7", reduce after every operation so numbers never overflow:

```cpp
const long long MOD = 1e9 + 7;
long long x = (a % MOD) * (b % MOD) % MOD;      // product: both < MOD, so < 10^18
long long y = (a + b) % MOD;
long long z = ((a - b) % MOD + MOD) % MOD;      // subtraction: fix the sign
```

Division is the one operation you can't do directly; it needs a modular inverse. Chapter 14 covers it.

## Small cases and patterns

The single most useful habit for math problems: **compute the answer for n = 1, 2, 3, ..., 8 by hand or brute force and look at the table.** Typical patterns:

- the answer depends only on n mod 2 (or mod 3, or mod 4);
- the answer is n − 1, or n/2 rounded up;
- the answer is a power of two, or the position of the highest bit;
- the answer is always 0, 1 or 2, and you only need to detect which.

When you find a pattern, check it on two more values before trusting it.

## Digits

```cpp
long long digitSum(long long x) { long long s = 0; while (x > 0) { s += x % 10; x /= 10; } return s; }
int numDigits(long long x) { return to_string(x).size(); }
```

Problems about the digits of numbers up to 10^18 often reduce to the last digit, the digit sum, or working on the number as a string.

## Inequalities and bounds

Many "minimum number of operations" answers are found as a **lower bound you can achieve**:

1. Show you need at least X operations (each operation can fix at most one bad element, so at least (number of bad elements) operations).
2. Show X operations are enough (a construction).

When the bound and the construction meet, you're done. Typical bounds: each operation decreases the sum by at most 2, so you need at least ceil(sum / 2); the maximum element needs at least max − min steps; and so on.

## The pigeonhole principle

If you put n + 1 items into n boxes, some box holds two. Contest uses:

- Among n + 1 integers, two have the same remainder mod n.
- Among any n + 1 prefix sums mod n (including the empty prefix), two are equal, so some non-empty subarray has sum divisible by n.
- If the answer is "find two elements with property P" and values are bounded by V, then when n > V the answer exists trivially; you only have to search when n is small.

The last pattern appears a lot: "if n is large the answer is always YES, otherwise brute force".

## Min, max and absolute values

- |a − b| is the distance between a and b on the number line.
- The point minimising the sum of distances |x − a_i| is the **median** of the a_i.
- The value minimising max |x − a_i| is (min + max) / 2.
- Sorting makes "sum over pairs of |a_i − a_j|" a single pass: after sorting, a_j appears with + sign j times and − sign (n − 1 − j) times (0-indexed).

## Practice

Week 2 is math week. The CSES problems are classics: "Two Knights" (count with a formula, then subtract attacking pairs), "Two Sets" (sum parity and a greedy construction), "Bit Strings" (2^n mod 10^9 + 7), "Trailing Zeros" (count factors of 5), "Coin Piles" (two conditions together). For each, write the formula on paper before coding.
