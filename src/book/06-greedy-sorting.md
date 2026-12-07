A greedy algorithm makes the locally best choice at each step and never looks back. When it works, it's the simplest possible solution. When it doesn't, it fails silently on some test you didn't think of. The skill is knowing which, and sorting is usually the step that makes a greedy correct.

## Why sort first

Many problems don't care about the input order: you choose a set, you pair things up, you schedule tasks. When order doesn't matter, **sort**, because sorted data has structure:

- the smallest and largest are at the ends;
- equal values are adjacent;
- "how many are ≤ x" is a binary search;
- pairing the i-th smallest with the i-th smallest (or the i-th largest) becomes a single pass.

If the problem asks about original positions, sort pairs `(value, index)` and keep the index.

## Comparators beyond < and >

Sort by a derived key, and break ties deliberately:

```cpp
// tasks: (duration, deadline). Sort by duration, ties by deadline.
sort(t.begin(), t.end(), [](const array<long long,2>& a, const array<long long,2>& b) {
    if (a[0] != b[0]) return a[0] < b[0];
    return a[1] < b[1];
});
```

Two useful special comparators:

- **Fractions without floating point.** To sort by a/b (b > 0), compare a1·b2 < a2·b1 instead of a1/b1 < a2/b2. Use `long long` (or `__int128`) for the products.
- **Concatenation order.** To arrange numbers (as strings) into the largest concatenation, sort with `a + b > b + a`.

## How to tell if a greedy is right

1. **Try to break it.** Make five small inputs designed to fool it: ties, one huge element, the greedy choice blocking a better later choice. If you can't break it, it's probably right.
2. **Brute force it.** For small n, compare against an exhaustive search on hundreds of random inputs (chapter 35). This is the contest-time proof.
3. **Exchange argument.** The classic proof, below.

A famous wrong greedy: making change with the largest coin first. With coins {1, 3, 4} and amount 6, greedy takes 4 + 1 + 1 (three coins) but 3 + 3 uses two. Coin change needs DP (chapter 23) unless the coin system is special.

## The exchange argument

To prove "sorting by key K and taking items in that order is optimal":

1. Take any optimal solution. If it's not in K-order, there are two **adjacent** items x, y with y before x although K(x) < K(y).
2. Show that swapping x and y doesn't make the solution worse.
3. Repeat until sorted. The sorted solution is at least as good as the optimal one, so it is optimal.

**Example: minimise the total completion time.** Tasks with durations d_i are done one after another; task i finishes at time C_i; minimise the sum of the C_i.

Swap two adjacent tasks x, y (y first). Everything before and after them finishes at the same time. Before the swap the pair contributes (T + d_y) + (T + d_y + d_x); after the swap, (T + d_x) + (T + d_x + d_y). The swap helps exactly when d_x < d_y. So **shortest task first** is optimal. CSES "Tasks and Deadlines" is this argument in disguise.

## Patterns you will meet again and again

### Interval scheduling: choose the most non-overlapping intervals

Sort by **end time**, take every interval that starts after the last one you took ended.

```cpp
sort(iv.begin(), iv.end(), [](auto& a, auto& b) { return a.second < b.second; }); // (start, end)
int cnt = 0; long long lastEnd = LLONG_MIN;
for (auto [s, e] : iv) if (s >= lastEnd) { cnt++; lastEnd = e; }
```

Why end time: the interval that ends first leaves the most room for the rest. (Exchange: replace the first interval of any optimal answer with the earliest-ending one; nothing breaks.) Sorting by start time or by length is wrong; find counterexamples to convince yourself. CSES "Movie Festival".

### Pair the smallest with the largest

When pairing things under a capacity (two people per gondola with weight limit x), sort and use two pointers: try to pair the lightest remaining with the heaviest remaining; if they don't fit, the heaviest goes alone. CSES "Ferris Wheel".

### Match two sorted lists

Applicants with desired sizes and apartments with sizes: sort both, walk with two pointers, match when within tolerance, otherwise advance the smaller side. CSES "Apartments".

### The median minimises total distance

Making all sticks the same length with cost |a_i − x| summed: choose x = the median. Moving x towards the median always reduces the cost, because more points are on that side. CSES "Stick Lengths".

### Sweep over sorted events

Turn intervals into events (+1 at arrival, −1 at leaving), sort events by time, and keep a running count. The maximum running count is the maximum overlap. CSES "Restaurant Customers".

```cpp
vector<pair<int,int>> ev;           // (time, +1 or -1)
for (auto [a, b] : people) { ev.push_back({a, +1}); ev.push_back({b, -1}); }
sort(ev.begin(), ev.end());         // -1 sorts before +1 at the same time: leave first
int cur = 0, best = 0;
for (auto [t, d] : ev) { cur += d; best = max(best, cur); }
```

Think about ties: should someone leaving at time t and someone arriving at time t overlap? The sort order of events decides it.

### Greedy with a priority queue

When the best choice changes as you go, keep candidates in a heap:

- **Assigning rooms** (CSES "Room Allocation"): sort guests by arrival; a min-heap of (departure, room) tells you whether the room that frees up earliest is free yet.
- **Choose at most one job per day to maximise profit, each with a deadline:** process jobs by deadline, push profits into a min-heap, and when the heap holds more jobs than days available, pop the smallest. This "keep the best k so far" heap trick appears everywhere.

### Take what's forced, then the best

At each step, first do whatever is forced (an element that can only go one place), then choose greedily among the rest. Constructive and matching problems often reduce to this.

## Common traps

- **Greedy by the wrong key.** Sorting by start instead of end, by value instead of value/weight. Brute force on small cases catches it.
- **Ties.** Two items with equal keys might need a secondary order. Ask what happens when everything is equal.
- **Comparators that aren't strict.** `<=` in a comparator is undefined behaviour.
- **Greedy where DP is needed.** If an early choice can ruin later options in a way you can't predict, it's DP. "Pick k items with constraints between neighbours" is usually DP.

## Practice

Week 3 is all greedy and sorting at 1000 to 1300. Week 22 comes back to harder greedy (exchange arguments, intervals, heaps). For every greedy you submit this year, say in one sentence **why** it's correct before you code it. If you can't, test it against a brute force.
