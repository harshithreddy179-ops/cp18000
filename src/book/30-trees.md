Trees are the most common graph in contest problems: n vertices, n − 1 edges, connected, no cycles. Between any two vertices there is exactly one path. That uniqueness is what makes trees so tractable: almost everything can be computed with one or two DFS passes.

## Rooting the tree

Pick a root (usually vertex 1). Now every vertex has a **parent**, **children**, a **depth**, and a **subtree** (itself and everything below it).

```cpp
int n;
vector<vector<int>> g;
vector<int> par, dep, sz;

void dfs(int v, int p) {
    par[v] = p;
    sz[v] = 1;
    for (int u : g[v]) {
        if (u == p) continue;
        dep[u] = dep[v] + 1;
        dfs(u, v);
        sz[v] += sz[u];      // subtree size: computed after children
    }
}
```

The pattern is general: values that depend on **children** (subtree sizes, subtree sums, DP) are computed **after** the recursive calls; values that depend on the **parent** (depth, distance from root) are computed **before**.

CSES "Subordinates": the answer for each vertex is sz[v] − 1.

Recursion depth can reach n (a path). On Codeforces the stack is large; elsewhere, or for n = 10^6, use an iterative order: BFS from the root gives an order where parents come before children; process it backwards to go bottom-up.

```cpp
// iterative: order[] has parents before children
vector<int> order = {1};
par[1] = 0;
for (size_t i = 0; i < order.size(); i++) {
    int v = order[i];
    for (int u : g[v]) if (u != par[v]) { par[u] = v; order.push_back(u); }
}
for (int i = n - 1; i >= 0; i--) {
    int v = order[i];
    sz[v] = 1;
    for (int u : g[v]) if (u != par[v]) sz[v] += sz[u];
}
```

## Diameter

The longest path between any two vertices. Two BFS/DFS passes: from any vertex, find the farthest vertex a; from a, the farthest vertex b; dist(a, b) is the diameter. CSES "Tree Diameter".

Why: the farthest vertex from anywhere is always an endpoint of some diameter.

Corollary: the farthest vertex from any v is one of the diameter's two endpoints. So "for every vertex, its maximum distance to any other vertex" (CSES "Tree Distances I") = max(dist(v, a), dist(v, b)): three BFS runs.

## Tree DP

dp[v] summarises the subtree of v, computed from the children's dp values.

**Maximum matching** (CSES "Tree Matching"): dp[v][0] = best matching in v's subtree with v unmatched; dp[v][1] = with v matched to one of its children.

**Maximum independent set / counting colourings** (AtCoder DP "Independent Set"): dp[v][0] = number of ways with v white, dp[v][1] with v black (black vertices can't be adjacent):

```cpp
const long long MOD = 1e9 + 7;
vector<array<long long,2>> dpc;
void solveTree(int v, int p, const vector<vector<int>>& gr) {
    dpc[v] = {1, 1};
    for (int u : gr[v]) {
        if (u == p) continue;
        solveTree(u, v, gr);
        dpc[v][0] = dpc[v][0] * ((dpc[u][0] + dpc[u][1]) % MOD) % MOD;   // v white: child anything
        dpc[v][1] = dpc[v][1] * dpc[u][0] % MOD;                          // v black: child white
    }
}
```

## Rerooting (all roots at once)

"Compute something for **every** vertex as the root" in O(n), not O(n^2). Two passes:

1. **Down pass**: root at 1, compute subtree answers.
2. **Up pass**: move the root from v to its child u. The new answer at u combines u's subtree answer with "everything except u's subtree", which you get from v's full answer minus u's contribution.

**Example: sum of distances from each vertex to all others** (CSES "Tree Distances II"). Let ans[v] = Σ dist(v, x). Moving the root from v to child u brings sz[u] vertices one step closer and n − sz[u] one step farther:

ans[u] = ans[v] − sz[u] + (n − sz[u])

So compute ans[1] with one DFS (sum of depths), then propagate top-down. When the combine operation has no inverse (max, gcd), use prefix/suffix arrays over each vertex's children (chapter 7). AtCoder DP "Subtree" is the classic hard rerooting.

## Euler tour: subtrees become ranges

Number vertices in DFS order: tin[v] when entering, tout[v] when the whole subtree is done. Then **the subtree of v is exactly the range [tin[v], tout[v]]** of the DFS order.

```cpp
int timer = 0;
vector<int> tin, tout, euler;   // euler[t] = vertex with tin = t
void tour(int v, int p, const vector<vector<int>>& gr) {
    tin[v] = timer; euler[timer] = v; timer++;
    for (int u : gr[v]) if (u != p) tour(u, v, gr);
    tout[v] = timer - 1;
}
```

Now "add x to v's value, query the sum of v's subtree" is a point update and a range query on an array: a Fenwick tree (chapter 19). CSES "Subtree Queries". "Is u in the subtree of v?" is `tin[v] <= tin[u] && tin[u] <= tout[v]`, O(1).

**Path queries to the root**: add the value at tin[v] and subtract it at tout[v] + 1 (a difference array over the tour); then a prefix sum at tin[u] gives the sum of values on the path from the root to u. CSES "Path Queries".

## Binary lifting and LCA

The **lowest common ancestor** LCA(u, v) is the deepest vertex that is an ancestor of both. Distances follow: dist(u, v) = dep[u] + dep[v] − 2·dep[LCA(u, v)].

Binary lifting: up[j][v] = the 2^j-th ancestor of v.

```cpp
struct LCA {
    int LOG;
    vector<vector<int>> up;
    vector<int> dep;
    LCA(int n, const vector<vector<int>>& gr, int root = 1) : dep(n + 1, 0) {
        LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        up.assign(LOG, vector<int>(n + 1, root));
        vector<int> order = {root};
        vector<bool> seen(n + 1, false);
        seen[root] = true;
        for (size_t i = 0; i < order.size(); i++) {
            int v = order[i];
            for (int u : gr[v]) if (!seen[u]) {
                seen[u] = true; up[0][u] = v; dep[u] = dep[v] + 1; order.push_back(u);
            }
        }
        for (int j = 1; j < LOG; j++)
            for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    }
    int kth(int v, int k) {                    // k-th ancestor (root if k too big)
        for (int j = 0; j < LOG; j++) if (k >> j & 1) v = up[j][v];
        return v;
    }
    int lca(int a, int b) {
        if (dep[a] < dep[b]) swap(a, b);
        a = kth(a, dep[a] - dep[b]);           // lift a to b's depth
        if (a == b) return a;
        for (int j = LOG - 1; j >= 0; j--)
            if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
        return up[0][a];
    }
    int dist(int a, int b) { return dep[a] + dep[b] - 2 * dep[lca(a, b)]; }
};
```

O(n log n) to build, O(log n) per query. CSES "Company Queries I" (k-th ancestor), "Company Queries II" (LCA), "Distance Queries".

Binary lifting also stores aggregates: the maximum edge weight on the jump, so "maximum edge on the path u–v" is O(log n). That's how you check MST edge replacements (chapter 28).

**Counting paths through vertices** (CSES "Counting Paths"): for each path (a, b), add 1 at a and b, subtract 1 at LCA(a, b) and at its parent; then subtree sums give how many paths pass through each vertex. This "difference on a tree" trick is the tree version of difference arrays.

## Small-to-large merging

To compute, for every vertex, a set-like summary of its subtree (number of distinct colours, the most frequent value), merge the children's sets into the **largest** child's set. Each element moves O(log n) times (every move at least doubles the size of its set), so the total is O(n log n) set operations, O(n log^2 n) time.

```cpp
// distinct colours in every subtree (CSES "Distinct Colors")
vector<set<int>*> S;
vector<int> color, answer;
void merge(int v, int p, const vector<vector<int>>& gr) {
    S[v] = new set<int>{color[v]};
    for (int u : gr[v]) {
        if (u == p) continue;
        merge(u, v, gr);
        if (S[u]->size() > S[v]->size()) swap(S[u], S[v]);
        for (int c : *S[u]) S[v]->insert(c);
        delete S[u];
    }
    answer[v] = S[v]->size();
}
```

Swapping pointers instead of copying sets is what keeps it fast. Chapter 21 has more on small-to-large.

## Practice

Week 21 (rooting, sizes, diameter, first tree DPs), week 33 (Euler tour, binary lifting, LCA), week 38 (tree DP and rerooting), week 41 (small-to-large).
