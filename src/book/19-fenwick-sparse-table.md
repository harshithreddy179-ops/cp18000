Prefix sums answer range queries on a **fixed** array. When the array changes between queries, you need a structure that supports both updates and queries in O(log n). The Fenwick tree (binary indexed tree) is the lightest one: ten lines, tiny constant factor. The sparse table covers the other common case: range minimum on a static array in O(1).

## Fenwick tree

Point update (add v to a[i]) and prefix sum (a[1] + ... + a[i]), both O(log n). Range sums are two prefix sums.

```cpp
struct Fenwick {
    int n;
    vector<long long> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, long long v) {                 // a[i] += v, 1-indexed
        for (; i <= n; i += i & -i) t[i] += v;
    }
    long long sum(int i) const {                   // a[1] + ... + a[i]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }
    long long sum(int l, int r) const { return sum(r) - sum(l - 1); }
};
```

How it works: t[i] stores the sum of a range of length (i & −i) ending at i. Adding moves up through the ranges that contain i; summing walks down through disjoint ranges that cover [1, i]. You don't need to re-derive it in a contest; you need to type it correctly.

- **Set** a[i] = v: add v − (current value), keeping the current values in a separate array.
- **Range update, point query**: Fenwick over the difference array. To add v on [l, r]: `add(l, v); add(r + 1, -v);`. The value at i is `sum(i)`. CSES "Range Update Queries".
- **Range update, range query**: two Fenwick trees (the standard trick); or use a lazy segment tree (chapter 20).

CSES "Dynamic Range Sum Queries" is the basic use.

## Counting inversions

The number of pairs i < j with a[i] > a[j]. Go left to right; for each element, count earlier elements greater than it with a Fenwick tree over values:

```cpp
long long inversions(const vector<int>& a) {     // values compressed to 1..m
    int m = *max_element(a.begin(), a.end());
    Fenwick f(m);
    long long inv = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        inv += i - f.sum(a[i]);                    // earlier elements greater than a[i]
        f.add(a[i], 1);
    }
    return inv;
}
```

O(n log n). Inversion counting shows up as "minimum adjacent swaps to sort", "number of crossings", and inside many counting problems.

## Coordinate compression

Values up to 10^9 can't index a Fenwick tree. Replace each value by its rank (chapter 18) first:

```cpp
vector<int> compress(vector<int>& a) {            // a becomes 1..m, returns sorted distinct values
    vector<int> vals = a;
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (int& x : a) x = lower_bound(vals.begin(), vals.end(), x) - vals.begin() + 1;
    return vals;
}
```

If the queries mention values too (CSES "Salary Queries": count employees with salary in [a, b] while salaries change), read **all** queries first, compress every value that appears anywhere, then process. This offline compression is a very common pattern.

## Order statistics with a Fenwick tree

With a Fenwick tree of counts over compressed values, "find the k-th smallest element" is a descent over the tree's bits in O(log n):

```cpp
// smallest position p with sum(p) >= k (counts are non-negative)
int kth(const Fenwick& f, long long k) {
    int pos = 0;
    int LOG = 1;
    while ((1 << LOG) <= f.n) LOG++;
    for (int j = LOG; j >= 0; j--) {
        int nxt = pos + (1 << j);
        if (nxt <= f.n && f.t[nxt] < k) { pos = nxt; k -= f.t[nxt]; }
    }
    return pos + 1;
}
```

CSES "List Removals" (remove the k-th remaining element repeatedly) is exactly this: a Fenwick tree with 1 at each remaining position.

## Sparse table: O(1) range minimum

For a **static** array, precompute the minimum of every range whose length is a power of two. Any range [l, r] is covered by two (overlapping) such ranges, and overlap doesn't matter for min.

```cpp
struct SparseTable {
    vector<vector<int>> st;
    SparseTable(const vector<int>& a) {
        int n = a.size(), K = __lg(max(n, 1)) + 1;
        st.assign(K, vector<int>(n));
        st[0] = a;
        for (int k = 1; k < K; k++)
            for (int i = 0; i + (1 << k) <= n; i++)
                st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    }
    int query(int l, int r) const {                // min of a[l..r], 0-indexed, inclusive
        int k = __lg(r - l + 1);
        return min(st[k][l], st[k][r - (1 << k) + 1]);
    }
};
```

O(n log n) build, O(1) query. Works for any **idempotent** operation (min, max, gcd, AND, OR), not for sums. CSES "Static Range Minimum Queries". It's also how you get O(1) LCA from an Euler tour (chapter 30) and fast "range gcd" checks inside binary searches.

## Which structure?

| Need | Use |
|---|---|
| range sum, no updates | prefix sums |
| range min/max/gcd, no updates | sparse table |
| point update, range sum | Fenwick |
| range add, point query | Fenwick on differences |
| point update, range min/max, or anything custom | segment tree |
| range update and range query | lazy segment tree |

## Practice

Week 27 (1500 to 1800): CSES "Dynamic Range Sum Queries", "Range Update Queries", "Static Range Minimum Queries", "Range Xor Queries", "List Removals", "Salary Queries", plus Codeforces data-structure problems. Fenwick trees also power DP optimisations (chapter 25) and Euler-tour tree queries (chapter 30).
