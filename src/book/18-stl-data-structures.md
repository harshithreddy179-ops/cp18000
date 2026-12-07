Chapter 1 listed the containers. This chapter is about **using** them to solve problems: which structure turns an O(n^2) idea into O(n log n), and the patterns (monotonic stack, sliding-window deque, two heaps, multiset sweeps) that come up constantly.

## Picking a structure

| You need | Use | Cost |
|---|---|---|
| last-in first-out, matching brackets, "nearest to the left" | `stack` / `vector` | O(1) |
| first-in first-out, BFS | `queue` | O(1) |
| both ends | `deque` | O(1) |
| repeatedly take the smallest/largest | `priority_queue` | O(log n) |
| sorted set, find next/previous value, delete arbitrary | `set` / `multiset` | O(log n) |
| key → value, sorted | `map` | O(log n) |
| key → value, fast | `unordered_map` (careful with hacks) | O(1) average |
| k-th element / rank in a dynamic set | PBDS `ordered_set` | O(log n) |

## Monotonic stack: nearest smaller element

For each element, find the nearest element to its left that is smaller. Keep a stack of candidates in increasing order; anything larger than the current element can never be the answer for later elements, so pop it.

```cpp
vector<int> nearestSmallerLeft(const vector<int>& a) {
    int n = a.size();
    vector<int> res(n, -1);              // index of nearest smaller to the left, -1 if none
    vector<int> st;                      // indices with increasing values
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] >= a[i]) st.pop_back();
        if (!st.empty()) res[i] = st.back();
        st.push_back(i);
    }
    return res;
}
```

Each index is pushed and popped once: O(n). CSES "Nearest Smaller Values".

Variations: nearest **greater** (flip the comparison), to the **right** (iterate backwards), strictly vs non-strictly (`>=` vs `>`; matters with duplicates).

**Largest rectangle in a histogram**: for each bar, the widest rectangle using its full height stretches between its nearest smaller bars on each side. Two monotonic-stack passes, O(n). CSES "Advertisement". The same "for each element, how far does it extend as the minimum" view counts subarrays by their minimum (contribution technique, chapter 15).

## Monotonic deque: sliding window minimum

Minimum of every window of size k in O(n): keep a deque of indices whose values increase from front to back. Drop the front when it leaves the window; drop the back while it's not smaller than the new element.

```cpp
vector<int> slidingMin(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> res;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
}
```

CSES "Sliding Window Minimum". This also speeds up DP transitions of the form dp[i] = min(dp[j]) over a sliding range of j.

## Heaps for greedy

- **Always process the cheapest available item next**: Dijkstra (chapter 27), merging files with minimal cost (always merge the two smallest).
- **Keep the best k so far**: a min-heap of size k; when it grows past k, pop the smallest. Top-k sums, scheduling with deadlines.
- **Room/machine assignment**: a min-heap of (time it becomes free, id). CSES "Room Allocation".

```cpp
priority_queue<long long, vector<long long>, greater<long long>> pq(a.begin(), a.end());
long long cost = 0;
while (pq.size() > 1) {
    long long x = pq.top(); pq.pop();
    long long y = pq.top(); pq.pop();
    cost += x + y;
    pq.push(x + y);
}
```

**Two heaps for a running median**: a max-heap with the lower half, a min-heap with the upper half, rebalanced so sizes differ by at most one. The median is a heap top.

## multiset as a sorted bag

`multiset` handles "the next value ≥ x that's still available" with deletions, which heaps can't do.

- **Concert Tickets (CSES)**: each customer wants the most expensive ticket ≤ their maximum. Find with `upper_bound(x)` and step back one, then erase that one copy.

```cpp
multiset<int> tickets(h.begin(), h.end());
for (int x : customers) {
    auto it = tickets.upper_bound(x);
    if (it == tickets.begin()) { cout << -1 << '\n'; continue; }
    --it;
    cout << *it << '\n';
    tickets.erase(it);          // erase this copy only
}
```

- **Traffic Lights (CSES)**: keep the set of light positions and a multiset of segment lengths; inserting a light splits one segment into two. Answer = largest segment.
- **Towers (CSES)**: for each cube, put it on the tower whose top is the smallest value greater than it (`upper_bound`); the number of towers is the answer. This is also the patience-sorting view of LIS.

## Ordered set with rank queries (PBDS)

GCC's policy-based data structures give a set that also answers "how many elements are < x" and "what's the k-th smallest" in O(log n):

```cpp
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/tree_policy.hpp>
using namespace __gnu_pbds;
template <class T>
using ordered_set = tree<T, null_type, less<T>, rb_tree_tag, tree_order_statistics_node_update>;

// ordered_set<int> s; s.insert(5);
// s.order_of_key(x)   -> number of elements < x
// *s.find_by_order(k) -> k-th smallest, 0-indexed
```

For duplicates, store pairs `(value, unique id)`. A Fenwick tree over compressed values (chapter 19) does the same job and is more portable.

## Coordinate compression

When values are up to 10^9 but there are only n of them, replace each value by its rank so it can index an array:

```cpp
vector<int> vals = a;
sort(vals.begin(), vals.end());
vals.erase(unique(vals.begin(), vals.end()), vals.end());
for (int& x : a) x = lower_bound(vals.begin(), vals.end(), x) - vals.begin();
```

## Common traps

- `multiset::erase(value)` removes **all** copies. Use `erase(find(value))`.
- Dereferencing `end()` or `prev(begin())` after a failed search. Check before using the iterator.
- Modifying a container while iterating over it. `erase` returns the next valid iterator: `it = s.erase(it);`.
- Popping an empty stack/queue/heap. Check `empty()` first.
- Heap order: `priority_queue<int>` is a **max**-heap. For a min-heap, use `greater<>` or push negated values.

## Practice

Week 12 (stacks, queues, sets, heaps at 1200 to 1500). These structures then appear inside almost every later topic: Dijkstra, sweeps, greedy with heaps, window problems.
