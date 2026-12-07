Shortest paths is the graph topic you'll use most after BFS and DFS. Which algorithm to use depends on two questions: **are there weights**, and **can weights be negative**?

| Graph | Algorithm | Complexity |
|---|---|---|
| unweighted | BFS | O(n + m) |
| weights 0 or 1 | 0-1 BFS | O(n + m) |
| non-negative weights | Dijkstra | O(m log n) |
| negative weights, single source | Bellman–Ford | O(n · m) |
| all pairs, n ≤ ~500 | Floyd–Warshall | O(n^3) |

## Dijkstra

Always expand the closest unfinished vertex; with non-negative weights, its distance is final when it's popped.

```cpp
const long long INF = LLONG_MAX / 4;

vector<long long> dijkstra(int s, const vector<vector<pair<int,int>>>& g) {
    vector<long long> dist(g.size(), INF);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [d, v] = pq.top(); pq.pop();
        if (d != dist[v]) continue;           // stale entry: skip
        for (auto [u, w] : g[v])
            if (dist[v] + w < dist[u]) {
                dist[u] = dist[v] + w;
                pq.push({dist[u], u});
            }
    }
    return dist;
}
```

The details that matter:

- `long long` distances: 2·10^5 edges of weight 10^9 sum to 2·10^14.
- `if (d != dist[v]) continue;` skips outdated heap entries. Without it the algorithm is still correct but can be much slower.
- `greater<>` makes it a min-heap.
- **Never use Dijkstra with negative edges.** It gives wrong answers silently.

CSES "Shortest Routes I".

## 0-1 BFS

If every weight is 0 or 1, use a deque: push 0-weight neighbours to the front, 1-weight neighbours to the back. Linear time.

```cpp
vector<int> zeroOneBfs(int s, const vector<vector<pair<int,int>>>& g) {
    vector<int> dist(g.size(), INT_MAX);
    deque<int> dq;
    dist[s] = 0; dq.push_back(s);
    while (!dq.empty()) {
        int v = dq.front(); dq.pop_front();
        for (auto [u, w] : g[v])
            if (dist[v] + w < dist[u]) {
                dist[u] = dist[v] + w;
                if (w == 0) dq.push_front(u); else dq.push_back(u);
            }
    }
    return dist;
}
```

Typical use: grids where moving in some direction is free and others cost 1, or "minimum number of walls to break".

## Bellman–Ford: negative weights and negative cycles

Relax every edge n − 1 times. If an edge can still be relaxed in round n, there's a negative cycle reachable from the source.

```cpp
// edges: (u, v, w). Returns false if a negative cycle is reachable from s.
bool bellmanFord(int n, int s, const vector<array<long long,3>>& edges, vector<long long>& dist) {
    dist.assign(n + 1, INF);
    dist[s] = 0;
    for (int it = 0; it < n; it++) {
        bool changed = false;
        for (auto [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
                if (it == n - 1) return false;
            }
        if (!changed) break;
    }
    return true;
}
```

**Finding the cycle itself** (CSES "Cycle Finding"): remember which vertex was relaxed in round n, walk parents n times to land inside the cycle, then walk until you return.

**"Longest path" with possible positive cycles** (CSES "High Score"): negate weights to make it a shortest path problem. A negative cycle only matters if it's reachable from the start **and** can reach the end: check both with a reachability DFS before declaring the answer infinite.

## Floyd–Warshall: all pairs

```cpp
// d[i][j] = edge weight or INF; d[i][i] = 0
for (int k = 1; k <= n; k++)
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            if (d[i][k] < INF && d[k][j] < INF)
                d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
```

The k loop must be outermost: after iteration k, d[i][j] is the shortest path using only intermediate vertices 1..k. O(n^3): fine for n ≤ 500. CSES "Shortest Routes II". Remember that the input can have several edges between the same pair: keep the minimum.

## Modelling with states: the real skill

Most shortest-path problems at 1600 to 1900 aren't "run Dijkstra on the given graph". They're "run Dijkstra on a graph you build", where a vertex is **(position, extra state)**.

**CSES "Flight Discount"**: you may halve one flight's price. State = (city, used the coupon or not). Edges: (u, 0) → (v, 0) with cost w; (u, 0) → (v, 1) with cost w/2; (u, 1) → (v, 1) with cost w. Dijkstra on 2n states.

Other common extra states: number of times a special move was used (≤ k), current direction in a grid, time modulo something, which keys you hold (bitmask).

**The cost of the state graph**: vertices × (state count), edges × (state count). Check it fits.

### Counting shortest paths

Along with dist[], keep cnt[] = number of shortest paths, and min/max number of edges among shortest paths. When relaxing with a strictly better distance, overwrite; with an equal distance, combine. Process vertices in Dijkstra order. CSES "Investigation".

### k shortest paths

CSES "Flight Routes": allow each vertex to be popped up to k times; the i-th time you pop the target is the i-th shortest route.

### Reverse graph

"Shortest distance from every vertex **to** the target": run Dijkstra **from** the target on the reversed graph. "Is edge (u, v, w) on some shortest path from s to t?": dist_s[u] + w + dist_t[v] == dist_s[t].

### Multi-source and virtual vertices

Distance to the nearest of several sources: push all of them with distance 0 (or add a virtual source connected to all with weight 0). Edges between "groups" (all vertices of colour c are connected): add a virtual vertex per group instead of k^2 edges.

## Common traps

- `int` distances overflowing.
- Dijkstra with negative weights.
- Not skipping stale heap entries: TLE on dense graphs.
- Directed vs undirected edges: add both directions only when the statement says so.
- Unreachable vertices: print −1 (or what's asked), not a huge number.

## Practice

Week 18: the CSES shortest-path set (Shortest Routes I and II, High Score, Flight Discount, Cycle Finding, Flight Routes, Investigation) and Codeforces problems at 1400 to 1800. Week 46 returns to modelling.
