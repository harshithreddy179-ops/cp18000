Every reusable snippet from this book, in one place. Each block compiles on its own after the template header. Copy what you need into your solution; don't paste the whole library into every file.

Conventions: `ll` is `long long`; vertices are 1-indexed unless noted; ranges say whether they're inclusive or half-open.

## Contest template

```cpp
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

#ifdef LOCAL
#define dbg(x) cerr << #x << " = " << (x) << '\n'
#else
#define dbg(x)
#endif

mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());

void solve() {
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t = 1;
    cin >> t;
    while (t--) solve();
}
```

## Hash for unordered_map (anti-hack)

```cpp
struct custom_hash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
        x = (x ^ (x >> 27)) * 0x94d049bb133111eb;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t FIXED_RANDOM = chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + FIXED_RANDOM);
    }
};
// unordered_map<ll, int, custom_hash> mp;
```

## Binary search on the answer

```cpp
// smallest x in [lo, hi] with ok(x) true (ok: false...false true...true); hi + 1 if none
ll firstTrue(ll lo, ll hi, const function<bool(ll)>& ok) {
    hi++;
    while (lo < hi) {
        ll mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
```

## Modular arithmetic and binomials

```cpp
const ll MOD = 1000000007;   // or 998244353

ll power(ll a, ll b, ll m = MOD) {
    ll r = 1; a %= m; if (a < 0) a += m;
    while (b > 0) { if (b & 1) r = r * a % m; a = a * a % m; b >>= 1; }
    return r;
}
ll inverse(ll a) { return power(a, MOD - 2); }

struct Binom {
    vector<ll> f, inv;
    Binom(int n) : f(n + 1), inv(n + 1) {
        f[0] = 1;
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % MOD;
        inv[n] = power(f[n], MOD - 2);
        for (int i = n; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
    }
    ll C(int n, int k) const { return (k < 0 || k > n) ? 0 : f[n] * inv[k] % MOD * inv[n - k] % MOD; }
};
```

## Number theory

```cpp
vector<int> smallestPrimeFactor(int N) {
    vector<int> spf(N + 1, 0);
    for (int i = 2; i <= N; i++)
        if (spf[i] == 0)
            for (int j = i; j <= N; j += i)
                if (spf[j] == 0) spf[j] = i;
    return spf;
}

vector<pair<ll,int>> factorizeTrial(ll n) {
    vector<pair<ll,int>> f;
    for (ll p = 2; p * p <= n; p++) {
        if (n % p) continue;
        int e = 0;
        while (n % p == 0) { n /= p; e++; }
        f.push_back({p, e});
    }
    if (n > 1) f.push_back({n, 1});
    return f;
}

ll extgcd(ll a, ll b, ll& x, ll& y) {
    if (b == 0) { x = 1; y = 0; return a; }
    ll x1, y1, g = extgcd(b, a % b, x1, y1);
    x = y1; y = x1 - (a / b) * y1;
    return g;
}
```

## DSU

```cpp
struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { while (x != p[x]) x = p[x] = p[p[x]]; return x; }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a; sz[a] += sz[b];
        return true;
    }
};
```

## Fenwick tree

```cpp
struct Fenwick {                                   // 1-indexed
    int n; vector<ll> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, ll v) { for (; i <= n; i += i & -i) t[i] += v; }
    ll sum(int i) const { ll s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    ll sum(int l, int r) const { return sum(r) - sum(l - 1); }
};
```

## Sparse table (static range min)

```cpp
struct SparseMin {                                 // 0-indexed, inclusive queries
    vector<vector<int>> st;
    SparseMin(const vector<int>& a) {
        int n = a.size(), K = __lg(max(n, 1)) + 1;
        st.assign(K, vector<int>(n));
        st[0] = a;
        for (int k = 1; k < K; k++)
            for (int i = 0; i + (1 << k) <= n; i++)
                st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    }
    int query(int l, int r) const { int k = __lg(r - l + 1); return min(st[k][l], st[k][r - (1 << k) + 1]); }
};
```

## Segment tree (point update, range query)

```cpp
struct SegTree {                                   // 0-indexed, half-open queries [l, r)
    int n; vector<ll> t;
    static ll comb(ll a, ll b) { return a + b; }   // change operation here
    static constexpr ll ID = 0;                     // and its identity
    SegTree(int n) : n(n), t(2 * n, ID) {}
    void set(int i, ll v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = comb(t[i], t[i ^ 1]); }
    ll query(int l, int r) const {
        ll L = ID, R = ID;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if (l & 1) L = comb(L, t[l++]);
            if (r & 1) R = comb(t[--r], R);
        }
        return comb(L, R);
    }
};
```

## Lazy segment tree (range add, range sum)

```cpp
struct LazySum {                                   // 0-indexed, inclusive ranges
    int n; vector<ll> s, lz;
    LazySum(int n) : n(n), s(4 * n, 0), lz(4 * n, 0) {}
    void app(int x, int lo, int hi, ll v) { s[x] += v * (hi - lo + 1); lz[x] += v; }
    void push(int x, int lo, int hi) {
        if (!lz[x]) return;
        int m = (lo + hi) / 2;
        app(2 * x, lo, m, lz[x]); app(2 * x + 1, m + 1, hi, lz[x]); lz[x] = 0;
    }
    void upd(int x, int lo, int hi, int l, int r, ll v) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) { app(x, lo, hi, v); return; }
        push(x, lo, hi);
        int m = (lo + hi) / 2;
        upd(2 * x, lo, m, l, r, v); upd(2 * x + 1, m + 1, hi, l, r, v);
        s[x] = s[2 * x] + s[2 * x + 1];
    }
    ll qry(int x, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return s[x];
        push(x, lo, hi);
        int m = (lo + hi) / 2;
        return qry(2 * x, lo, m, l, r) + qry(2 * x + 1, m + 1, hi, l, r);
    }
    void add(int l, int r, ll v) { upd(1, 0, n - 1, l, r, v); }
    ll sum(int l, int r) { return qry(1, 0, n - 1, l, r); }
};
```

## Graphs: BFS, Dijkstra, topological sort

```cpp
vector<int> bfsDist(int s, const vector<vector<int>>& g) {
    vector<int> d(g.size(), -1); queue<int> q; d[s] = 0; q.push(s);
    while (!q.empty()) { int v = q.front(); q.pop(); for (int u : g[v]) if (d[u] == -1) { d[u] = d[v] + 1; q.push(u); } }
    return d;
}

vector<ll> dijkstraDist(int s, const vector<vector<pair<int,ll>>>& g) {
    vector<ll> d(g.size(), LLONG_MAX / 4);
    priority_queue<pair<ll,int>, vector<pair<ll,int>>, greater<>> pq;
    d[s] = 0; pq.push({0, s});
    while (!pq.empty()) {
        auto [dv, v] = pq.top(); pq.pop();
        if (dv != d[v]) continue;
        for (auto [u, w] : g[v]) if (d[v] + w < d[u]) { d[u] = d[v] + w; pq.push({d[u], u}); }
    }
    return d;
}

vector<int> kahn(int n, const vector<vector<int>>& g) {   // vertices 1..n; empty if cycle
    vector<int> in(n + 1, 0), order;
    for (int v = 1; v <= n; v++) for (int u : g[v]) in[u]++;
    queue<int> q;
    for (int v = 1; v <= n; v++) if (!in[v]) q.push(v);
    while (!q.empty()) { int v = q.front(); q.pop(); order.push_back(v); for (int u : g[v]) if (!--in[u]) q.push(u); }
    return (int)order.size() == n ? order : vector<int>{};
}
```

## LCA with binary lifting

```cpp
struct LiftLCA {                                   // vertices 1..n
    int LOG; vector<vector<int>> up; vector<int> dep;
    LiftLCA(int n, const vector<vector<int>>& g, int root = 1) : dep(n + 1, 0) {
        LOG = 1; while ((1 << LOG) <= n) LOG++;
        up.assign(LOG, vector<int>(n + 1, root));
        vector<int> order = {root}; vector<bool> seen(n + 1, false); seen[root] = true;
        for (size_t i = 0; i < order.size(); i++) {
            int v = order[i];
            for (int u : g[v]) if (!seen[u]) { seen[u] = true; up[0][u] = v; dep[u] = dep[v] + 1; order.push_back(u); }
        }
        for (int j = 1; j < LOG; j++) for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    }
    int lift(int v, int k) const { for (int j = 0; j < LOG; j++) if (k >> j & 1) v = up[j][v]; return v; }
    int lca(int a, int b) const {
        if (dep[a] < dep[b]) swap(a, b);
        a = lift(a, dep[a] - dep[b]);
        if (a == b) return a;
        for (int j = LOG - 1; j >= 0; j--) if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
        return up[0][a];
    }
    int dist(int a, int b) const { return dep[a] + dep[b] - 2 * dep[lca(a, b)]; }
};
```

## Strings: hashing, prefix function, Z-function

```cpp
struct StrHash {                                   // mod 2^61-1, random base; get(l, r) is [l, r)
    static const uint64_t M = (1ULL << 61) - 1;
    static uint64_t mul(uint64_t a, uint64_t b) {
        __uint128_t c = (__uint128_t)a * b;
        uint64_t r = (uint64_t)(c & M) + (uint64_t)(c >> 61);
        return r >= M ? r - M : r;
    }
    static uint64_t B() { static uint64_t b = chrono::steady_clock::now().time_since_epoch().count() % (M - 1000) + 500; return b; }
    vector<uint64_t> h, p;
    StrHash(const string& s) : h(s.size() + 1, 0), p(s.size() + 1, 1) {
        for (size_t i = 0; i < s.size(); i++) { h[i + 1] = (mul(h[i], B()) + (unsigned char)s[i]) % M; p[i + 1] = mul(p[i], B()); }
    }
    uint64_t get(int l, int r) const { return (h[r] + M - mul(h[l], p[r - l])) % M; }
};

vector<int> prefixFn(const string& s) {
    vector<int> pi(s.size(), 0);
    for (size_t i = 1; i < s.size(); i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}

vector<int> zFn(const string& s) {
    int n = s.size(); vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    return z;
}
```

## XOR basis

```cpp
struct Basis {
    ll b[61] = {};
    bool insert(ll x) {
        for (int k = 60; k >= 0; k--) {
            if (!(x >> k & 1)) continue;
            if (!b[k]) { b[k] = x; return true; }
            x ^= b[k];
        }
        return false;
    }
    ll maxXor() const { ll r = 0; for (int k = 60; k >= 0; k--) r = max(r, r ^ b[k]); return r; }
};
```

## Matrix power

```cpp
using Matrix = vector<vector<ll>>;
Matrix matMul(const Matrix& A, const Matrix& B) {
    int n = A.size(), m = B[0].size(), k = B.size();
    Matrix C(n, vector<ll>(m, 0));
    for (int i = 0; i < n; i++)
        for (int t = 0; t < k; t++) if (A[i][t])
            for (int j = 0; j < m; j++) C[i][j] = (C[i][j] + A[i][t] * B[t][j]) % MOD;
    return C;
}
Matrix matPower(Matrix A, ll e) {
    int n = A.size(); Matrix R(n, vector<ll>(n, 0));
    for (int i = 0; i < n; i++) R[i][i] = 1;
    while (e > 0) { if (e & 1) R = matMul(R, A); A = matMul(A, A); e >>= 1; }
    return R;
}
```

## Stress-test script

```bash
#!/bin/bash
g++ -O2 -o sol sol.cpp && g++ -O2 -o brute brute.cpp && g++ -O2 -o gen gen.cpp || exit 1
for ((i = 1; ; i++)); do
    ./gen $i > in.txt
    ./sol < in.txt > o1.txt
    ./brute < in.txt > o2.txt
    if ! cmp -s o1.txt o2.txt; then echo "seed $i"; cat in.txt; echo "sol:"; cat o1.txt; echo "brute:"; cat o2.txt; break; fi
done
```

Every snippet here is explained in its chapter: binary search (9), modular arithmetic (14), number theory (13), DSU (28), Fenwick and sparse tables (19), segment trees (20), graphs (26, 27, 29), LCA (30), strings (32), XOR basis (12), stress testing (35).
