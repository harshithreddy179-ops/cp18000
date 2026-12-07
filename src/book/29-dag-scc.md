Directed graphs have structure that undirected ones don't: dependencies, one-way reachability, cycles that trap you. This chapter covers directed acyclic graphs (DAGs) and topological order, DP over DAGs, strongly connected components (SCCs), 2-SAT, and functional graphs (every vertex has exactly one outgoing edge).

## Topological order

A DAG can be ordered so every edge goes from earlier to later. That order exists **iff** the graph has no directed cycle.

**Kahn's algorithm**: repeatedly take a vertex with no incoming edges.

```cpp
// returns a topological order, or an empty vector if there's a cycle
vector<int> topoSort(int n, const vector<vector<int>>& g) {
    vector<int> indeg(n + 1, 0), order;
    for (int v = 1; v <= n; v++) for (int u : g[v]) indeg[u]++;
    queue<int> q;
    for (int v = 1; v <= n; v++) if (indeg[v] == 0) q.push(v);
    while (!q.empty()) {
        int v = q.front(); q.pop();
        order.push_back(v);
        for (int u : g[v]) if (--indeg[u] == 0) q.push(u);
    }
    if ((int)order.size() < n) return {};   // some vertices are on a cycle
    return order;
}
```

CSES "Course Schedule". Replace the queue with a min-heap to get the lexicographically smallest order.

DFS gives a topological order too: the reverse of the order in which vertices **finish**.

## DP over a DAG

Process vertices in topological order; when you reach a vertex, all its predecessors are final.

- **Longest path** (CSES "Longest Flight Route", AtCoder DP "Longest Path"): dp[v] = max over edges u → v of dp[u] + 1, with parents for reconstruction.
- **Counting paths** (CSES "Game Routes"): ways[v] = Σ ways[u] over u → v.
- **Shortest path with negative weights but no cycles**: plain relaxation in topological order, no Bellman–Ford needed.

```cpp
// number of paths from 1 to n in a DAG, mod 1e9+7
long long countPaths(int n, const vector<vector<int>>& g) {
    vector<int> order = topoSort(n, g);
    vector<long long> ways(n + 1, 0);
    ways[1] = 1;
    for (int v : order)
        for (int u : g[v]) ways[u] = (ways[u] + ways[v]) % 1000000007;
    return ways[n];
}
```

Many DP problems are secretly DP on a DAG: the states are vertices and transitions are edges. If your DP transitions never cycle, any topological order of states works.

## Strongly connected components

In a directed graph, u and v are **strongly connected** if each can reach the other. SCCs partition the vertices. Contracting each SCC to a single vertex gives the **condensation**, which is always a DAG.

That's the main use: **turn any directed graph into a DAG of SCCs**, then do DAG DP. CSES "Coin Collector": collect all coins inside an SCC (you can walk around it freely), then find the best path in the condensation.

### Kosaraju's algorithm

1. DFS on the graph, recording vertices in order of finishing time.
2. DFS on the **reversed** graph, in decreasing finishing time; each DFS tree is one SCC.

```cpp
struct SCC {
    int n, cnt = 0;
    vector<vector<int>> g, rg;
    vector<int> order, comp;
    vector<bool> vis;
    SCC(int n) : n(n), g(n + 1), rg(n + 1), comp(n + 1, -1), vis(n + 1, false) {}
    void addEdge(int u, int v) { g[u].push_back(v); rg[v].push_back(u); }
    void dfs1(int v) {
        vis[v] = true;
        for (int u : g[v]) if (!vis[u]) dfs1(u);
        order.push_back(v);
    }
    void dfs2(int v, int c) {
        comp[v] = c;
        for (int u : rg[v]) if (comp[u] == -1) dfs2(u, c);
    }
    void run() {
        for (int v = 1; v <= n; v++) if (!vis[v]) dfs1(v);
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            if (comp[v] == -1) dfs2(v, cnt++);
        }
    }
};
```

Components come out in topological order of the condensation (component 0 has no incoming edges from other components). CSES "Planets and Kingdoms" prints the component ids directly.

**Is the whole graph strongly connected?** (CSES "Flight Routes Check"): DFS from vertex 1 in the graph and in the reversed graph; if both reach everything, yes; otherwise the first unreached vertex gives the counterexample pair.

Tarjan's algorithm does it in one DFS with low-link values (chapter 31 uses the same idea for bridges). Either is fine.

## 2-SAT

Boolean variables x1..xn and clauses of the form (a ∨ b), where a and b are variables or their negations. Is there an assignment satisfying all clauses?

Build an implication graph with 2n vertices (x and ¬x for each variable). A clause (a ∨ b) gives edges ¬a → b and ¬b → a. Then:

- unsatisfiable **iff** some x and ¬x are in the same SCC;
- otherwise, set x = true iff comp[x] comes **after** comp[¬x] in topological order (with Kosaraju numbering above: comp[x] > comp[¬x]).

CSES "Giant Pizza". Recognise 2-SAT by "each item has two choices, and constraints talk about pairs".

## Functional graphs

Every vertex has exactly one outgoing edge (i → f(i)). Following edges from any vertex eventually enters a cycle. The graph looks like cycles with trees hanging into them ("rho" shapes).

Typical questions:

- **Where am I after k steps?** For k up to 10^9: binary lifting. up[j][v] = the vertex after 2^j steps; up[j][v] = up[j−1][up[j−1][v]]. Then decompose k into powers of two. CSES "Planets Queries I".

```cpp
// up[0][v] = f[v]; LOG = 30 for k up to 1e9
const int LOG = 30;
vector<array<int, LOG>> buildLift(const vector<int>& f) {
    int n = f.size();
    vector<array<int, LOG>> up(n);
    for (int v = 0; v < n; v++) up[v][0] = f[v];
    for (int j = 1; j < LOG; j++)
        for (int v = 0; v < n; v++) up[v][j] = up[up[v][j - 1]][j - 1];
    return up;
}
int jump(const vector<array<int, LOG>>& up, int v, long long k) {
    for (int j = 0; j < LOG; j++) if (k >> j & 1) v = up[v][j];
    return v;
}
```

- **Cycle length and distance to the cycle** for every vertex (CSES "Planets Cycles"): find each cycle with a colouring walk, then propagate distances backwards along the trees.
- **Can I get from a to b, and in how many steps?** (CSES "Planets Queries II"): combine "distance to cycle", "which cycle", and position on the cycle.

Permutations are the special case where every vertex also has exactly one **incoming** edge: no trees, only cycles.

## Practice

Week 20 (topological sort and DAG DP), week 37 (SCC, 2-SAT and functional graphs at 1700 to 2000).
