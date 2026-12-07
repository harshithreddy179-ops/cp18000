Two pointers turns many O(n^2) "check every pair" or "check every subarray" solutions into O(n). The idea: two indices that only ever move forward, so together they make at most 2n steps.

## When it works

Two pointers needs **monotonicity**. For windows: if the window [l, r] is good, then every smaller window inside it is good too (or the reverse: if it's bad, every bigger window containing it is bad). Then as r moves right, the best l only moves right.

Positive numbers and "sum ≤ S": shrinking a window lowers its sum, so it stays good. Monotone. With negative numbers, removing an element can increase the sum, and two pointers breaks. Use prefix sums with a map instead (chapter 7).

## Pattern 1: longest good window

Longest subarray with sum ≤ S, all elements positive:

```cpp
int best = 0;
long long sum = 0;
int l = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum > S) sum -= a[l++];   // shrink until good again
    best = max(best, r - l + 1);
}
```

The `while` loop runs at most n times **in total** over the whole `for` loop, because l only increases. O(n).

## Pattern 2: count good windows

With the same loop, every window [l', r] with l ≤ l' ≤ r is good, so each r contributes `r - l + 1` good subarrays:

```cpp
long long count = 0;
// inside the loop above, after the while:
count += r - l + 1;
```

**Exactly k is at-most-k minus at-most-(k−1).** "Subarrays with exactly k distinct values" isn't monotone directly, but "at most k distinct" is. Count both and subtract. This trick is worth memorising.

```cpp
long long atMost(const vector<int>& a, int k) {
    map<int, int> freq;
    long long res = 0;
    int l = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        freq[a[r]]++;
        while ((int)freq.size() > k) {
            if (--freq[a[l]] == 0) freq.erase(a[l]);
            l++;
        }
        res += r - l + 1;
    }
    return res;
}
// exactly k distinct: atMost(a, k) - atMost(a, k - 1)
```

CSES "Distinct Values Subarrays II" is a direct application.

## Pattern 3: pointers from both ends

On a **sorted** array, find a pair with sum x:

```cpp
int i = 0, j = n - 1;
while (i < j) {
    long long s = a[i] + a[j];
    if (s == x) { /* found */ break; }
    if (s < x) i++;   // need bigger: move the small end up
    else j--;         // need smaller: move the big end down
}
```

Why it's safe to discard a[i] when the sum is too small: a[i] plus the largest remaining element is still too small, so a[i] can't be in any pair. CSES "Sum of Two Values" (keep original indices: sort pairs of (value, index)). "Sum of Three Values" fixes the first element and runs this on the rest: O(n^2).

## Pattern 4: walking two sequences

- **Merging** two sorted arrays.
- **Is s a subsequence of t?** Walk through t, advance a pointer in s when characters match. If the pointer reaches the end of s, yes.
- **Matching** applicants to apartments, two sorted lists (chapter 6).

```cpp
bool isSubsequence(const string& s, const string& t) {
    size_t i = 0;
    for (char c : t) if (i < s.size() && s[i] == c) i++;
    return i == s.size();
}
```

## Pattern 5: a window with a structure inside

When the window's property needs more than a sum (distinct count, maximum, frequency of the mode), keep a data structure updated as elements enter and leave:

- `map` or a count array for frequencies and distinct counts;
- a `multiset` for the window's minimum, maximum or median (CSES "Sliding Window Median" in week 23);
- a monotonic deque for the window maximum in O(1) amortised (chapter 18).

CSES "Playlist" (longest window with all distinct values) uses a frequency map or the last position of each value.

## Fixed-size windows

For a window of exactly k elements, add a[r] and remove a[r − k]:

```cpp
long long sum = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    if (r >= k) sum -= a[r - k];
    if (r >= k - 1) { /* window a[r-k+1..r] has sum `sum` */ }
}
```

## Common traps

- **Negative numbers** break sum-based windows. Check the constraints.
- **Not undoing state.** When l moves, everything added for a[l] must be removed.
- **Pair-sum duplicates.** When counting pairs with equal values, moving both pointers at once skips pairs. Count runs of equal values instead.

## Practice

Week 5 for the basics, week 23 for windows with data structures inside. On LeetCode, the "Two Pointers" and "Sliding Window" patterns in weeks 5 and 7 are the same ideas in interview form.
