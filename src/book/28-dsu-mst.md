The disjoint set union (DSU, union–find) keeps track of which elements are in the same group while groups merge. It's twenty lines of code, nearly O(1) per operation, and it solves a surprising number of problems: connectivity, Kruskal's minimum spanning tree, offline queries, and "merge things and track the biggest group".

## The structure

```cpp
struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) {
        while (x != p[x]) x = p[x] = p[p[x]];   // path halving
        return x;
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;               // already together
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;                               // attach smaller under larger
        sz[a] += sz[b];
        return true;
    }
    bool same(int a, int b) { return find(a) == find(b); }
    int size(int x) { return sz[find(x)]; }
};
```

Each group is a tree; `find` returns its root. Two optimisations make it fast:

- **Union by size**: attach the smaller tree under the larger, so trees stay shallow.
- **Path compression** (here, path halving): while walking up, point nodes closer to the root.

Together they make each operation effectively constant (inverse Ackermann). `unite` returning `false` when the elements were already joined is very handy: it tells you that the new edge closes a cycle.

## Online connectivity

CSES "Road Construction": roads are added one by one; after each, print the number of components and the size of the largest. Start with n components; each successful `unite` decreases the count by one; track the maximum size.

DSU only **merges**. If edges are deleted, either process the queries in reverse (deletions become additions, see chapter 21) or use other tools.

## Minimum spanning tree

A spanning tree connects all n vertices with n − 1 edges; the minimum spanning tree (MST) has the smallest total weight.

### Kruskal

Sort edges by weight; add each edge if it connects two different components.

```cpp
// edges: (w, u, v). Returns total weight, or -1 if the graph is disconnected.
long long kruskal(int n, vector<array<long long,3>> edges) {
    sort(edges.begin(), edges.end());
    DSU d(n + 1);
    long long total = 0;
    int used = 0;
    for (auto [w, u, v] : edges)
        if (d.unite(u, v)) { total += w; used++; }
    return used == n - 1 ? total : -1;
}
```

CSES "Road Reparation". O(m log m) for the sort.

**Why it's correct (the cut property):** for any split of the vertices into two sides, the lightest edge crossing the split belongs to some MST. Kruskal always adds the lightest edge that crosses between two current components, so it never makes a mistake.

### Prim

Grow one tree from a start vertex, always adding the cheapest edge leaving it (a priority queue, like Dijkstra). Same complexity; useful on dense graphs given as matrices (O(n^2) without a heap). Kruskal is usually simpler.

### MST facts that solve problems

- **Minimax paths**: in the MST, the path between u and v minimises the maximum edge weight among all u–v paths. "Minimum possible maximum weight on a route" is an MST question.
- If all edge weights are distinct, the MST is unique.
- An edge (u, v, w) belongs to **some** MST iff u and v are not connected using only edges strictly lighter than w. Process edges in weight groups to answer this for every edge (CSES "MST Edge Check").
- **Maximum spanning tree**: sort descending.
- Second-best MST, "add one edge and update the MST": use the max edge on the tree path (binary lifting, chapter 30).

## Problems that are secretly DSU

- **Equivalence constraints**: "a_i = a_j" relations, then count groups or check a contradiction.
- **Grid regions merging** as cells are activated over time (process cells in order, unite with active neighbours).
- **Offline queries in sorted order**: "for each query (v, limit), how many vertices are reachable using edges with weight ≤ limit?" Sort queries by limit, add edges in weight order, answer with `size(find(v))`.
- **Reverse time**: "remove edges one by one, report connectivity" becomes "add edges in reverse order".
- **Parity / bipartite DSU**: store, for each node, the parity of its distance to the root. Uniting with a "must be different" constraint checks bipartiteness online.

```cpp
// DSU with parity: rel(a, b, d) says color[a] xor color[b] == d
struct ParityDSU {
    vector<int> p, par, sz;
    ParityDSU(int n) : p(n), par(n, 0), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    pair<int,int> find(int x) {                 // (root, parity of x relative to root)
        int parity = 0;
        while (x != p[x]) { parity ^= par[x]; x = p[x]; }
        return {x, parity};
    }
    bool rel(int a, int b, int d) {             // false if contradiction
        auto [ra, pa] = find(a);
        auto [rb, pb] = find(b);
        if (ra == rb) return (pa ^ pb) == d;
        if (sz[ra] < sz[rb]) { swap(ra, rb); swap(pa, pb); }
        p[rb] = ra; par[rb] = pa ^ pb ^ d; sz[ra] += sz[rb];
        return true;
    }
};
```

(This version skips path compression to keep parities simple; union by size alone keeps it O(log n).)

## Practice

Week 19 (DSU and MST at 1400 to 1700), week 41 (DSU in offline techniques), week 46 (MST properties). Whenever a problem says "merge" or "connect" and asks about groups, try DSU first.
