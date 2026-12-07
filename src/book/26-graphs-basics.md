A graph is a set of **vertices** connected by **edges**. Roads between cities, friendships, cells of a grid with neighbours, states of a puzzle with moves between them: once you see the graph, a toolbox of standard algorithms applies. This chapter covers the foundation everything else in graphs builds on: storing a graph, BFS and DFS, components, bipartiteness and cycles.

## Vocabulary

- **Directed** edges go one way (u → v); **undirected** edges go both ways.
- **Weighted** edges carry a cost or length.
- A **path** is a sequence of vertices joined by edges; a **cycle** returns to its start.
- A graph is **connected** if every vertex can reach every other. A **connected component** is a maximal connected piece.
- A **tree** is a connected graph with n − 1 edges and no cycles (chapter 30).
- **Degree**: number of edges at a vertex. The sum of all degrees is 2m.

## Storing a graph: the adjacency list

```cpp
int n, m;
cin >> n >> m;
vector<vector<int>> g(n + 1);              // vertices 1..n
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    g[u].push_back(v);
    g[v].push_back(u);                     // omit for a directed graph
}
```

Weighted: `vector<vector<pair<int,int>>> g(n + 1);` with `g[u].push_back({v, w});`.

An adjacency matrix (`adj[u][v]`) is only for n ≤ ~2000 and Floyd–Warshall-style algorithms. An edge list (`vector<array<int,3>>`) is what Kruskal's algorithm wants (chapter 28).

## Depth-first search

Go as deep as possible, then backtrack. Natural with recursion:

```cpp
vector<vector<int>> g;
vector<bool> vis;

void dfs(int v) {
    vis[v] = true;
    for (int u : g[v])
        if (!vis[u]) dfs(u);
}
```

O(n + m). DFS is the tool for: connected components, cycle detection, tree traversals, topological order (chapter 29), bridges (chapter 31).

## Breadth-first search

Visit vertices in order of distance from the start. In an **unweighted** graph, BFS finds shortest paths.

```cpp
vector<int> bfs(int s, const vector<vector<int>>& g) {
    vector<int> dist(g.size(), -1);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int v = q.front(); q.pop();
        for (int u : g[v])
            if (dist[u] == -1) {
                dist[u] = dist[v] + 1;
                q.push(u);
            }
    }
    return dist;   // -1 = unreachable
}
```

Mark a vertex as visited **when you push it**, not when you pop it; otherwise it can be pushed many times.

To reconstruct the path, store `parent[u] = v` when you discover u, then walk back from the target. CSES "Message Route".

## Connected components

Run DFS (or BFS) from every unvisited vertex; each run discovers one component.

```cpp
int components = 0;
vector<int> comp(n + 1, -1);
for (int s = 1; s <= n; s++) {
    if (comp[s] != -1) continue;
    // BFS/DFS from s, setting comp[...] = components
    components++;
}
```

CSES "Building Roads": the answer is (number of components − 1) new roads, connecting one vertex of each component to the next.

## Grids are graphs

Each free cell is a vertex; edges go to the up/down/left/right neighbours. You don't need to build the graph explicitly: run BFS/DFS directly on the grid with direction arrays (chapter 4).

```cpp
// BFS on a grid from (sx, sy); '#' is a wall
vector<vector<int>> gridBfs(const vector<string>& a, int sx, int sy) {
    int n = a.size(), m = a[0].size();
    vector<vector<int>> d(n, vector<int>(m, -1));
    int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    queue<pair<int,int>> q;
    d[sx][sy] = 0; q.push({sx, sy});
    while (!q.empty()) {
        auto [x, y] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int nx = x + dx[k], ny = y + dy[k];
            if (nx < 0 || ny < 0 || nx >= n || ny >= m || a[nx][ny] == '#' || d[nx][ny] != -1) continue;
            d[nx][ny] = d[x][y] + 1;
            q.push({nx, ny});
        }
    }
    return d;
}
```

CSES "Counting Rooms" (count components of '.' cells) and "Labyrinth" (shortest path with the path printed as directions).

For large grids, recursive DFS can be very deep (a snake-shaped room of 10^6 cells). Prefer BFS, or an explicit stack.

## Multi-source BFS

Start BFS from **many** vertices at once (all with distance 0). It computes, for every vertex, the distance to the **nearest** source. CSES "Monsters": BFS from all monsters gives, for each cell, the earliest time a monster can be there; then BFS for the player using only cells it reaches strictly earlier.

## Bipartite graphs

A graph is bipartite if its vertices can be coloured with two colours so every edge joins different colours. Equivalently: it has no odd cycle. Check with BFS/DFS, colouring neighbours with the opposite colour:

```cpp
bool bipartite(const vector<vector<int>>& g, vector<int>& color) {
    int n = g.size();
    color.assign(n, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;
        queue<int> q; q.push(s); color[s] = 0;
        while (!q.empty()) {
            int v = q.front(); q.pop();
            for (int u : g[v]) {
                if (color[u] == -1) { color[u] = color[v] ^ 1; q.push(u); }
                else if (color[u] == color[v]) return false;
            }
        }
    }
    return true;
}
```

CSES "Building Teams". Many problems ("split into two groups so that every pair of rivals is separated") are bipartite checks in disguise. Trees are always bipartite (colour by depth parity).

## Cycles

**Undirected graph**: during DFS, an edge to an already-visited vertex that isn't the parent closes a cycle. To print it, keep parents and walk back. CSES "Round Trip".

**Directed graph**: an edge to a vertex that is **currently on the recursion stack** closes a cycle. Use three states: 0 = unvisited, 1 = on the stack, 2 = finished. CSES "Round Trip II".

```cpp
vector<int> state;          // 0, 1, 2
bool hasCycle(int v, const vector<vector<int>>& g) {
    state[v] = 1;
    for (int u : g[v]) {
        if (state[u] == 1) return true;                     // back edge
        if (state[u] == 0 && hasCycle(u, g)) return true;
    }
    state[v] = 2;
    return false;
}
```

## Modelling: seeing the graph

The hard part of graph problems is usually noticing that it's a graph problem:

- "Can you get from configuration A to configuration B with these moves?" States are vertices, moves are edges: BFS. CSES "Swap Game" BFSes over all 9! arrangements of a 3×3 grid.
- "These pairs must be equal / different": vertices are elements, edges are constraints. Components or bipartiteness.
- "Values that can be reached from x by operations": vertices are values.
- A permutation is a graph where i → p[i]; it splits into cycles. Many permutation problems are about these cycles.

## Practice

Week 17 (1300 to 1600): the CSES graph section from "Counting Rooms" to "Monsters", plus Codeforces DFS/BFS problems. Graphs keep coming back in weeks 18 to 21, 37 and 46.
