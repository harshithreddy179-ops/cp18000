Prefix sums answer "what's the sum of this range?" in O(1) after O(n) preparation. That simple idea, and its relatives (difference arrays, 2D prefix sums, prefix XOR, counting prefix values in a map), solve a huge share of Div 2 B and C problems.

## 1D prefix sums

```cpp
// a is 1-indexed: a[1..n]
vector<long long> pre(n + 1, 0);
for (int i = 1; i <= n; i++) pre[i] = pre[i - 1] + a[i];
// sum of a[l..r], inclusive:
long long sum = pre[r] - pre[l - 1];
```

The extra `pre[0] = 0` removes every special case for ranges starting at 1. That's why prefix sums are cleanest 1-indexed.

The same works for counts: `cnt[i]` = number of positions ≤ i with some property. Then "how many in [l, r]" is `cnt[r] - cnt[l-1]`.

## Difference arrays: range updates

The reverse problem: many updates "add v to every element in [l, r]", then read the final array. Mark only the endpoints:

```cpp
vector<long long> d(n + 2, 0);
// for each update (l, r, v):
d[l] += v;
d[r + 1] -= v;
// after all updates:
for (int i = 1; i <= n; i++) d[i] += d[i - 1];   // d[i] is now the total added to a[i]
```

Each update is O(1) and the final pass O(n). The difference array of a sequence is "next minus current"; prefix sums undo it. When a problem's operation is "add to a range", rewriting the array as differences often turns it into an operation on two single points, which is a common key observation.

## 2D prefix sums

`P[i][j]` = sum of the rectangle from (1, 1) to (i, j):

```cpp
vector<vector<long long>> P(n + 1, vector<long long>(m + 1, 0));
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        P[i][j] = a[i][j] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];

// sum of rectangle (x1, y1) to (x2, y2), inclusive
auto rect = [&](int x1, int y1, int x2, int y2) {
    return P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1];
};
```

This is inclusion–exclusion: add the big rectangle, subtract the two strips, add back the corner you subtracted twice. CSES "Forest Queries" is exactly this.

2D difference arrays work the same way: to add v to a rectangle, add v at (x1, y1), subtract at (x1, y2+1) and (x2+1, y1), add at (x2+1, y2+1), then take 2D prefix sums.

## Prefix XOR, and what doesn't work

XOR also has an inverse (XOR itself), so prefix XOR works exactly like prefix sums: `xor(l..r) = px[r] ^ px[l-1]`.

**Min and max don't have inverses**, so prefix minimum can't answer "minimum of [l, r]". It can answer "minimum of the first i elements", which is often all you need. For true range minimum, see sparse tables (chapter 19) and segment trees (chapter 20).

## Prefix and suffix arrays together

"For each i, compute something over all elements except a[i]": combine a prefix array (everything before i) with a suffix array (everything after i).

```cpp
// gcd of all elements except a[i], for every i (0-indexed)
vector<long long> pg(n + 1, 0), sg(n + 2, 0);
for (int i = 0; i < n; i++) pg[i + 1] = gcd(pg[i], a[i]);
for (int i = n - 1; i >= 0; i--) sg[i] = gcd(sg[i + 1], a[i]);
// without a[i]: gcd(pg[i], sg[i + 1])
```

This works for any associative operation, including ones without an inverse (gcd, min, max). AtCoder "GCD on Blackboard" in week 4 uses exactly this.

## Counting subarrays with a given sum

How many subarrays have sum exactly k? A subarray [l, r] has sum `pre[r] - pre[l-1]`. So for each r, count earlier prefix values equal to `pre[r] - k`:

```cpp
map<long long, int> seen;
seen[0] = 1;                 // the empty prefix
long long cur = 0, ans = 0;
for (int i = 0; i < n; i++) {
    cur += a[i];
    auto it = seen.find(cur - k);
    if (it != seen.end()) ans += it->second;
    seen[cur]++;
}
```

This works with negative numbers too, unlike two pointers. CSES "Subarray Sums II".

### Divisible by n

Sum divisible by n means `pre[r] ≡ pre[l-1] (mod n)`. Count equal remainders, being careful to make them non-negative:

```cpp
vector<long long> cnt(n, 0);
cnt[0] = 1;
long long cur = 0, ans = 0;
for (int i = 0; i < n; i++) {
    cur = ((cur + a[i]) % n + n) % n;
    ans += cnt[cur];
    cnt[cur]++;
}
```

CSES "Subarray Divisibility". The same "equal prefix values" idea counts subarrays with equal numbers of two letters (treat one as +1, the other as −1, count equal prefix sums), subarrays with XOR 0, and more.

## Maximum subarray sum

The best subarray ending at r is `pre[r]` minus the smallest prefix before it:

```cpp
long long best = LLONG_MIN, cur = 0, minPre = 0;
for (int i = 0; i < n; i++) {
    cur += a[i];
    best = max(best, cur - minPre);
    minPre = min(minPre, cur);
}
```

That's Kadane's algorithm seen through prefix sums. CSES "Maximum Subarray Sum". With a length constraint (length between a and b), keep the minimum over a sliding window of prefix values: CSES "Maximum Subarray Sum II", week 23.

## Recognising prefix-sum problems

- many queries about ranges, no updates;
- "number of subarrays such that ...";
- operations that add to ranges, applied many times;
- "for each i, something about everything to its left / right".

## Practice

Week 4 is prefix sums. The CSES set walks through the whole chapter: static range sums, 2D rectangles, maximum subarray, counting sums with a map, and divisibility with remainders.
