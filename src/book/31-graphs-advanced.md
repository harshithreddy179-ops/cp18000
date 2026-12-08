This chapter collects the graph topics that sit right around 1800: bridges and articulation points (which edges or vertices are critical for connectivity), Euler paths, and a first look at bipartite matching. They appear less often than BFS or Dijkstra, but when they appear, nothing else works.

## Bridges and articulation points

A **bridge** is an edge whose removal disconnects the graph. An **articulation point** (cut vertex) is a vertex whose removal disconnects it.

One DFS finds both, using two numbers per vertex:

- `tin[v]`: the time v was first visited;
- `low[v]`: the smallest `tin` reachable from v's DFS subtree using **at most one back edge**.

For a tree edge v → u: if `low[u] > tin[v]`, nothing in u's subtree can climb back to v or above without the edge (v, u), so **(v, u) is a bridge**. If `low[u] >= tin[v]` (and v isn't the root), v is an **articulation point**. The root is an articulation point iff it has at least two DFS children.

```cpp
struct Bridges {
    int n, timer = 0;
    vector<vector<pair<int,int>>> g;        // (neighbour, edge id)
    vector<int> tin, low;
    vector<bool> isBridge, isCut;
    Bridges(int n, const vector<pair<int,int>>& edges)
        : n(n), g(n + 1), tin(n + 1, -1), low(n + 1, 0), isBridge(edges.size(), false), isCut(n + 1, false) {
        for (int i = 0; i < (int)edges.size(); i++) {
            auto [u, v] = edges[i];
            g[u].push_back({v, i});
            g[v].push_back({u, i});
        }
        for (int v = 1; v <= n; v++) if (tin[v] == -1) dfs(v, -1);
    }
    void dfs(int v, int parentEdge) {
        tin[v] = low[v] = timer++;
        int children = 0;
        for (auto [u, id] : g[v]) {
            if (id == parentEdge) continue;          // skip the edge we came by (handles multi-edges)
            if (tin[u] != -1) { low[v] = min(low[v], tin[u]); continue; }
            dfs(u, id);
            children++;
            low[v] = min(low[v], low[u]);
            if (low[u] > tin[v]) isBridge[id] = true;
            if (parentEdge != -1 && low[u] >= tin[v]) isCut[v] = true;
        }
        if (parentEdge == -1 && children > 1) isCut[v] = true;
    }
};
```

Skipping the parent **edge id** (not the parent vertex) handles multiple edges between the same pair correctly: a doubled edge is never a bridge.

Uses: "which roads are critical", "orient the edges so the graph is strongly connected" (possible iff there are no bridges), and **2-edge-connected components** (remove the bridges; the remaining components form a tree when contracted, the "bridge tree"). Problems about "paths that must use an edge" often become path queries on the bridge tree.

## Euler paths and circuits

An **Eulerian circuit** uses every edge exactly once and returns to the start.

- Undirected: exists iff all edges are in one connected component and **every vertex has even degree**. An Euler path (not closed) exists iff exactly 0 or 2 vertices have odd degree; it goes between them.
- Directed: in-degree equals out-degree everywhere (circuit), or one vertex has out − in = 1 (start) and one has in − out = 1 (end) for a path; plus connectivity.

**Hierholzer's algorithm** builds it in O(m): walk unused edges until stuck, and splice in sub-circuits as the recursion unwinds.

```cpp
// undirected Euler circuit from vertex s; edges as (u, v); returns vertex sequence (reversed walk)
vector<int> eulerCircuit(int n, const vector<pair<int,int>>& edges, int s) {
    vector<vector<pair<int,int>>> g(n + 1);
    for (int i = 0; i < (int)edges.size(); i++) {
        g[edges[i].first].push_back({edges[i].second, i});
        g[edges[i].second].push_back({edges[i].first, i});
    }
    vector<bool> used(edges.size(), false);
    vector<size_t> ptr(n + 1, 0);
    vector<int> stk = {s}, path;
    while (!stk.empty()) {
        int v = stk.back();
        while (ptr[v] < g[v].size() && used[g[v][ptr[v]].second]) ptr[v]++;
        if (ptr[v] == g[v].size()) { path.push_back(v); stk.pop_back(); }
        else {
            auto [u, id] = g[v][ptr[v]];
            used[id] = true;
            stk.push_back(u);
        }
    }
    return path;   // if path.size() != edges.size() + 1, the edges weren't all connected
}
```

The iterative stack avoids deep recursion. CSES "Mail Delivery" (undirected circuit), "Teleporters Path" (directed path), and "De Bruijn Sequence" (Euler circuit on a graph whose vertices are (k−1)-bit strings) are the standard trio.

Recognising Euler problems: "use every edge/domino/connection exactly once", "a string containing every pattern once". The degree conditions often **are** the answer to a yes/no problem.

## Bipartite matching

A matching is a set of edges with no shared vertex. In a bipartite graph (left side L, right side R), the maximum matching can be found with **Kuhn's algorithm**: for each left vertex, try to find an augmenting path with DFS. O(V · E), fine for a few thousand vertices.

```cpp
struct Kuhn {
    int nl, nr;
    vector<vector<int>> g;                  // g[left] = right neighbours (0-indexed)
    vector<int> matchR;                     // matchR[r] = matched left vertex, or -1
    vector<int> seen;
    int stamp = 0;
    Kuhn(int nl, int nr) : nl(nl), nr(nr), g(nl), matchR(nr, -1), seen(nl, 0) {}
    bool tryKuhn(int v) {
        if (seen[v] == stamp) return false;
        seen[v] = stamp;
        for (int r : g[v])
            if (matchR[r] == -1 || tryKuhn(matchR[r])) { matchR[r] = v; return true; }
        return false;
    }
    int maxMatching() {
        int res = 0;
        for (int v = 0; v < nl; v++) { stamp++; if (tryKuhn(v)) res++; }
        return res;
    }
};
```

Facts worth knowing (König's theorem): in a bipartite graph, maximum matching = minimum vertex cover, and maximum independent set = V − maximum matching. CSES "School Dance". General max flow (Dinic) is above 1800, but "is it a matching problem?" is a useful question to ask.

## Practice

Week 37 brings these in alongside SCCs at 1700 to 2000. They're less frequent than the core graph topics, so one solid pass plus the CSES problems is enough for now.
