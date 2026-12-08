The segment tree is the Swiss army knife of range queries. It handles any **associative** operation (sum, min, max, gcd, "max subarray sum" with a custom node), point and range updates, and "find the first position where ..." searches, all in O(log n). Learn one clean implementation and adapt it.

## The idea

Build a binary tree over the array: the root covers [0, n), each node covers a range and its two children cover the halves. A query [l, r) is split into O(log n) nodes whose ranges exactly cover it. A point update changes one leaf and the O(log n) nodes above it.

## Iterative segment tree (point update, range query)

Short and fast. Works for any associative operation with an identity element:

```cpp
struct SegTree {
    int n;
    vector<long long> t;
    static long long combine(long long a, long long b) { return min(a, b); }   // change me
    static constexpr long long ID = LLONG_MAX;                                // identity of combine
    SegTree(const vector<long long>& a) : n(a.size()), t(2 * a.size(), ID) {
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i > 0; i--) t[i] = combine(t[2 * i], t[2 * i + 1]);
    }
    void set(int i, long long v) {                 // a[i] = v
        for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = combine(t[i], t[i ^ 1]);
    }
    long long query(int l, int r) const {          // combine of a[l..r), 0-indexed, half-open
        long long resL = ID, resR = ID;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if (l & 1) resL = combine(resL, t[l++]);
            if (r & 1) resR = combine(t[--r], resR);
        }
        return combine(resL, resR);
    }
};
```

Change `combine` and `ID` for other operations: sum with 0, max with LLONG_MIN, gcd with 0, XOR with 0. Keeping left and right results separate makes it correct for non-commutative operations too. CSES "Dynamic Range Minimum Queries".

## Recursive segment tree (when you need more)

The recursive form is longer but supports **custom nodes**, **descending the tree**, and **lazy propagation**. This is the one to know deeply.

```cpp
struct Node {
    long long sum = 0, pref = 0, suf = 0, best = 0;   // max subarray sum (empty allowed)
};
Node mergeNodes(const Node& a, const Node& b) {
    Node r;
    r.sum = a.sum + b.sum;
    r.pref = max(a.pref, a.sum + b.pref);
    r.suf = max(b.suf, b.sum + a.suf);
    r.best = max({a.best, b.best, a.suf + b.pref});
    return r;
}
Node leaf(long long v) {
    Node r;
    r.sum = v;
    r.pref = r.suf = r.best = max(0LL, v);
    return r;
}

struct MaxSubarraySeg {
    int n;
    vector<Node> t;
    MaxSubarraySeg(const vector<long long>& a) : n(a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }
    void build(int x, int lo, int hi, const vector<long long>& a) {
        if (lo == hi) { t[x] = leaf(a[lo]); return; }
        int mid = (lo + hi) / 2;
        build(2 * x, lo, mid, a); build(2 * x + 1, mid + 1, hi, a);
        t[x] = mergeNodes(t[2 * x], t[2 * x + 1]);
    }
    void update(int x, int lo, int hi, int pos, long long v) {
        if (lo == hi) { t[x] = leaf(v); return; }
        int mid = (lo + hi) / 2;
        if (pos <= mid) update(2 * x, lo, mid, pos, v); else update(2 * x + 1, mid + 1, hi, pos, v);
        t[x] = mergeNodes(t[2 * x], t[2 * x + 1]);
    }
    Node query(int x, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return Node();
        if (l <= lo && hi <= r) return t[x];
        int mid = (lo + hi) / 2;
        return mergeNodes(query(2 * x, lo, mid, l, r), query(2 * x + 1, mid + 1, hi, l, r));
    }
};
```

That's CSES "Subarray Sum Queries": the maximum subarray sum of the whole array after each point update. The lesson: **if you can merge two halves' summaries in O(1), a segment tree maintains it.** Designing the node (here: total, best prefix, best suffix, best inside) is the real problem-solving step. "Prefix Sum Queries" (max prefix sum of a range) is a smaller variant of the same node.

## Descending the tree

"Find the first index i ≥ l with a[i] ≥ x" or "find the first position where the prefix sum reaches k" in O(log n): walk down from the root, choosing the left child if it can contain the answer.

```cpp
// with a max segment tree t (recursive layout): first index with value >= x, or -1
int firstAtLeast(const vector<long long>& t, int node, int lo, int hi, long long x) {
    if (t[node] < x) return -1;
    if (lo == hi) return lo;
    int mid = (lo + hi) / 2;
    int res = firstAtLeast(t, 2 * node, lo, mid, x);
    return res != -1 ? res : firstAtLeast(t, 2 * node + 1, mid + 1, hi, x);
}
```

This is O(log n) because at every level you go into only one child that's guaranteed to contain an answer. CSES "Hotel Queries": each group takes the first hotel with enough free rooms; find it by descent, then decrease it with a point update.

## Lazy propagation: range updates

To support "add v to every element in [l, r]" together with range queries, store a pending **lazy** tag at each node: "everything in this subtree still needs +v". Push the tag to the children only when you need to go inside the node.

```cpp
struct LazySeg {                                   // range add, range sum
    int n;
    vector<long long> sum, lz;
    LazySeg(int n) : n(n), sum(4 * n, 0), lz(4 * n, 0) {}
    void apply(int x, int lo, int hi, long long v) {
        sum[x] += v * (hi - lo + 1);
        lz[x] += v;
    }
    void push(int x, int lo, int hi) {
        if (!lz[x]) return;
        int mid = (lo + hi) / 2;
        apply(2 * x, lo, mid, lz[x]);
        apply(2 * x + 1, mid + 1, hi, lz[x]);
        lz[x] = 0;
    }
    void update(int x, int lo, int hi, int l, int r, long long v) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) { apply(x, lo, hi, v); return; }
        push(x, lo, hi);
        int mid = (lo + hi) / 2;
        update(2 * x, lo, mid, l, r, v);
        update(2 * x + 1, mid + 1, hi, l, r, v);
        sum[x] = sum[2 * x] + sum[2 * x + 1];
    }
    long long query(int x, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return sum[x];
        push(x, lo, hi);
        int mid = (lo + hi) / 2;
        return query(2 * x, lo, mid, l, r) + query(2 * x + 1, mid + 1, hi, l, r);
    }
    void add(int l, int r, long long v) { update(1, 0, n - 1, l, r, v); }
    long long sumRange(int l, int r) { return query(1, 0, n - 1, l, r); }
};
```

To design a lazy segment tree, answer three questions:

1. What does a node store? (sum, min, max, count...)
2. What does a tag mean, and how does it change a node's value? (`apply`)
3. How do two tags combine when a new one arrives on top of an old one? (here: add them)

CSES "Range Updates and Sums" has two update types, "add v" and "set to v". The tag becomes a pair (set value or none, add value); a "set" overrides everything below it, and an "add" on top of a "set" just increases the set value. Getting tag composition right is the whole difficulty. "Polynomial Queries" (add 1, 2, 3, ... on a range) stores an arithmetic progression as the tag.

## Sweep line with a segment tree

Many 2D problems become 1D with a sweep: process events sorted by x, and keep a segment tree over y. "Count intersection points of horizontal and vertical segments" (CSES "Intersection Points") sweeps x, adds/removes horizontal segments at their y in a Fenwick tree, and counts with a range query at each vertical segment. Rectangle-union area uses a segment tree storing "covered length" with counts as tags.

## Common traps

- Size: recursive trees need 4n nodes.
- Mixing 0-indexed and 1-indexed, half-open and closed ranges. Pick one per implementation and write it in a comment.
- Forgetting `push` before going into children in a lazy tree.
- Recursion with `vector` copies: pass by reference.
- Using a segment tree when a Fenwick tree or prefix sums would do: more code, more bugs.

## Practice

Week 28 (point updates, descent, custom nodes) and week 36 (lazy propagation, sweep lines), both with the CSES range-query set and Codeforces problems at 1500 to 2000.
