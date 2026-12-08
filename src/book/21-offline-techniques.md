"Offline" means you read **all queries first** and answer them in whatever order is convenient, then print the answers in the original order. That freedom turns many hard online problems into easy ones. This chapter collects the offline tricks that appear at 1700 to 2000, plus small-to-large merging and a taste of square-root decomposition.

## Sort the queries

The basic move: attach the original index to each query, sort queries by a parameter, and sweep.

**Distinct values in ranges** (CSES "Distinct Values Queries"): for each query [l, r], count distinct values. Sort queries by r. Sweep positions left to right; for each position i holding value v, the element that "represents" v is its **latest** occurrence: add 1 at i in a Fenwick tree and remove 1 at v's previous occurrence. A query [l, r] at time r is then the sum over [l, r].

```cpp
// a: values (0-indexed positions), queries: (l, r, idx), 0-indexed inclusive
vector<int> distinctInRanges(const vector<int>& a, vector<array<int,3>> qs) {
    int n = a.size();
    sort(qs.begin(), qs.end(), [](auto& x, auto& y) { return x[1] < y[1]; });
    vector<long long> bit(n + 1, 0);
    auto add = [&](int i, int v) { for (i++; i <= n; i += i & -i) bit[i] += v; };
    auto pre = [&](int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; };
    map<int,int> last;
    vector<int> ans(qs.size());
    int p = 0;
    for (auto [l, r, id] : qs) {
        while (p <= r) {
            auto it = last.find(a[p]);
            if (it != last.end()) add(it->second, -1);
            add(p, 1);
            last[a[p]] = p;
            p++;
        }
        ans[id] = pre(r) - (l ? pre(l - 1) : 0);
    }
    return ans;
}
```

The same "sort by right end, keep the latest occurrence" works for many "something about the last occurrence" queries.

**Queries with thresholds**: "how many vertices are reachable from v using edges of weight ≤ w?" Sort queries by w and edges by weight; add edges to a DSU as the threshold grows (chapter 28).

## Reverse time

Deletions are hard; insertions are easy. If all deletions are known in advance, process the timeline backwards: start from the final state and **add** things back, answering queries in reverse.

- "Remove edges one by one; after each removal, how many components?" becomes DSU with additions.
- "Remove elements from a set; after each, what's the largest gap?" becomes inserting into a set.

## Coordinate compression of everything

When updates and queries both mention values up to 10^9, read everything, compress all values that appear anywhere, then run a Fenwick or segment tree over the compressed coordinates (chapter 19).

## Small-to-large merging

When you merge sets repeatedly (DSU components, subtrees of a tree) and each merge has to touch elements, **always move the smaller set into the larger one.** An element moves only when its set at least doubles, so each element moves O(log n) times.

```cpp
// merge set b into set a, small into large; a ends up holding the union
void mergeInto(set<int>& a, set<int>& b) {
    if (a.size() < b.size()) swap(a, b);   // O(1): swaps internals
    for (int x : b) a.insert(x);
    b.clear();
}
```

Uses:

- for every tree vertex, the number of distinct colours in its subtree (CSES "Distinct Colors", chapter 30);
- maintaining, per DSU component, a map of counts (merge the maps small-to-large inside `unite`);
- "for each vertex, the most frequent colour in its subtree" (keep a count map and the best count alongside).

`swap` on two `std::set`s, `map`s or `vector`s is O(1). That's what makes this cheap.

## Square-root decomposition, briefly

Split the array into blocks of size about sqrt(n). Keep a summary per block. An update touches one element and one block summary; a query handles O(sqrt n) full blocks plus O(sqrt n) loose elements. O(sqrt n) per operation; with n = 2·10^5, about 450.

```cpp
struct SqrtSum {
    int n, B;
    vector<long long> a, blk;
    SqrtSum(const vector<long long>& v) : n(v.size()), B(max(1, (int)sqrt(v.size()))), a(v), blk((v.size() + B - 1) / B + 1, 0) {
        for (int i = 0; i < n; i++) blk[i / B] += a[i];
    }
    void set(int i, long long x) { blk[i / B] += x - a[i]; a[i] = x; }
    long long sum(int l, int r) {                  // inclusive
        long long s = 0;
        while (l <= r && l % B != 0) s += a[l++];
        while (l + B - 1 <= r) { s += blk[l / B]; l += B; }
        while (l <= r) s += a[l++];
        return s;
    }
};
```

For sums a Fenwick tree is better, but sqrt decomposition handles operations that segment trees struggle with (counting elements less than x in a range with updates: sorted blocks + binary search).

**Mo's algorithm** answers offline range queries when you can add/remove one element at a time cheaply: sort queries by (block of l, r) and move two pointers. O((n + q) sqrt n) pointer moves. It's mostly above 1800 but recognising it ("range queries, offline, add/remove one element is easy, no other structure works") is useful.

## Splitting by size (sqrt heuristics)

"Heavy" vs "light": things with more than sqrt(n) items are few (at most sqrt(n) of them), so treat them separately with precomputation, and treat light ones by brute force. Examples: graph vertices of high degree, values that appear many times, queries with large k.

## Practice

Week 41 (small-to-large and offline queries at 1700 to 2000): CSES "Distinct Colors", "New Roads Queries" (when do two vertices become connected: DSU with binary search, or offline over time), plus Codeforces data-structure problems that need one of these tricks.
