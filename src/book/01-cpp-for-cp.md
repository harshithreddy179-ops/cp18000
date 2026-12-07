C++ is the language of competitive programming because it is fast and its standard library (the STL) already contains most data structures you need. This chapter is the subset of C++ you will use every day, plus the traps that cost people rating.

## Set up once

**On Codeforces**, submit with the newest 64-bit GNU G++ (C++20 or later). 64-bit matters: `long long` arithmetic is faster and you get more memory headroom.

**Locally**, compile with warnings and sanitizers while practising:

```bash
g++ -std=c++20 -O2 -Wall -Wextra -Wshadow -o a a.cpp
# while debugging a wrong answer or crash:
g++ -std=c++20 -g -Wall -Wextra -Wshadow -fsanitize=address,undefined -D_GLIBCXX_DEBUG -o a a.cpp
```

- `-Wshadow` warns when an inner variable hides an outer one, a classic source of bugs.
- `-fsanitize=address,undefined` stops at out-of-bounds access and signed overflow instead of silently printing garbage.
- `-D_GLIBCXX_DEBUG` makes `vector::operator[]` check bounds.

In VS Code, the **Competitive Programming Helper (CPH)** extension, together with the Competitive Companion browser extension, downloads the samples of a problem and runs them with one click. Use it; running samples by hand is slow.

## The template

```cpp
#include <bits/stdc++.h>
using namespace std;

using ll = long long;

void solve() {
    int n;
    cin >> n;
    vector<ll> a(n);
    for (auto &x : a) cin >> x;
    ll sum = 0;
    for (ll x : a) sum += x;
    cout << sum << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t = 1;
    cin >> t;  // delete this line if the problem has a single test
    while (t--) solve();
}
```

Why each line is there:

- `bits/stdc++.h` includes the whole standard library. It is not standard C++, but every judge you will use supports it.
- `ios::sync_with_stdio(false); cin.tie(nullptr);` makes `cin`/`cout` as fast as `scanf`/`printf`. Without it, reading 10^6 numbers can take over a second.
- `'\n'` instead of `endl`. `endl` flushes the output every time, which is slow with many lines. (Interactive problems are the exception: there you must flush. See chapter 34.)
- `solve()` per test case. Most problems have multiple tests; putting the logic in a function means local variables reset by themselves.

Keep your template short. A 200-line template full of macros slows you down when reading your own code, and macros like `#define int long long` hide bugs.

## Integer types and overflow

| Type | Range | Use for |
|---|---|---|
| `int` | about ±2.1·10^9 | indices, counts, values up to 10^9 |
| `long long` | about ±9.2·10^18 | sums, products, anything that might exceed 2·10^9 |
| `unsigned long long` | 0 to 1.8·10^19 | hashing; avoid otherwise, subtraction wraps around |
| `__int128` | about ±1.7·10^38 | rare: multiplying two 64-bit values exactly |

The rule: **if a value can exceed 2·10^9, it must be `long long`, and so must every intermediate value.**

```cpp
int a = 1000000000, b = 1000000000;
long long bad = a * b;          // overflow happens in int, BEFORE the assignment
long long good = 1LL * a * b;   // promote first
```

Sums are the usual victim: n = 2·10^5 values up to 10^9 sum to 2·10^14. Accumulate in `long long`, and remember that `accumulate(a.begin(), a.end(), 0)` sums in `int` because the initial value `0` is an `int`. Write `0LL`.

Signed overflow in C++ is undefined behaviour, not a wraparound. The sanitizer build catches it.

## Division and modulo with negative numbers

C++ rounds integer division toward zero, so `-7 / 2 == -3` and `-7 % 2 == -1`. When you need floor division or a non-negative remainder:

```cpp
ll floor_div(ll a, ll b) { return a / b - ((a % b != 0) && ((a < 0) != (b < 0))); }
ll ceil_div(ll a, ll b) { return a / b + ((a % b != 0) && ((a < 0) == (b < 0))); }
ll mod(ll a, ll m) { return ((a % m) + m) % m; }
```

For non-negative numbers, ceiling division is simply `(a + b - 1) / b`.

## Floating point

Avoid `double` when the answer can be computed with integers. When you must use it:

- use `long double` for extra precision;
- never compare with `==`; compare with a tolerance, `fabs(x - y) < 1e-9`;
- print with enough digits: `cout << fixed << setprecision(10) << x;`
- `sqrt` of a large integer can be off by one. For integer square roots, correct it:

```cpp
ll isqrt(ll x) {
    ll r = sqrtl(x);
    while (r * r > x) r--;
    while ((r + 1) * (r + 1) <= x) r++;
    return r;
}
```

## vector

Your default container. Contiguous memory, fast, resizable.

```cpp
vector<int> a(n);            // n zeros
vector<int> b(n, -1);        // n copies of -1
vector<vector<int>> g(n);    // n empty lists (adjacency list)
vector<vector<ll>> dp(n + 1, vector<ll>(m + 1, 0));  // 2D table

a.push_back(5);
a.pop_back();
a.back();                    // last element
a.size();                    // unsigned! a.size() - 1 is huge when a is empty
sort(a.begin(), a.end());
reverse(a.begin(), a.end());
```

`a.size()` returns an unsigned type. `for (int i = 0; i < a.size() - 1; i++)` loops (almost) forever on an empty vector. Cast: `(int)a.size() - 1`.

Prefer local vectors sized per test case over huge global arrays. Global arrays must be cleared between test cases, and forgetting is a guaranteed wrong answer on test 2.

## pair, tuple and structured bindings

```cpp
vector<pair<int, int>> v;          // e.g. (value, index)
v.push_back({x, i});
sort(v.begin(), v.end());          // sorts by first, then by second
for (auto [val, idx] : v) { /* ... */ }

tuple<int, int, int> t = {1, 2, 3};
auto [p, q, r] = t;
```

## Sorting with your own order

```cpp
// by second component descending, then first ascending
sort(v.begin(), v.end(), [](const pair<int,int>& x, const pair<int,int>& y) {
    if (x.second != y.second) return x.second > y.second;
    return x.first < y.first;
});
```

A comparator must be a **strict** ordering: it must return `false` for equal elements. Writing `<=` instead of `<` is undefined behaviour and can crash `sort`.

## The algorithms you will use constantly

```cpp
// a must be sorted for these
auto it = lower_bound(a.begin(), a.end(), x);   // first element >= x
auto jt = upper_bound(a.begin(), a.end(), x);   // first element > x
int idx = it - a.begin();                        // index, a.size() if none
int cnt = jt - it;                               // how many equal to x
bool has = binary_search(a.begin(), a.end(), x);

// remove duplicates from a sorted vector
a.erase(unique(a.begin(), a.end()), a.end());

int mx = *max_element(a.begin(), a.end());
long long s = accumulate(a.begin(), a.end(), 0LL);
iota(p.begin(), p.end(), 0);                     // 0, 1, 2, ...
int c = count(a.begin(), a.end(), x);
fill(a.begin(), a.end(), 0);

// all permutations of a sorted vector
do { /* use p */ } while (next_permutation(p.begin(), p.end()));
```

## set, multiset, map

Balanced binary search trees: every operation is O(log n), and elements are kept in sorted order.

```cpp
set<int> s;
s.insert(5); s.erase(5); s.count(5);       // count is 0 or 1
auto it = s.lower_bound(x);                 // use the MEMBER function on sets
if (it != s.end()) { int y = *it; }
int smallest = *s.begin();
int largest = *s.rbegin();

multiset<int> ms;
ms.insert(3); ms.insert(3);
ms.erase(ms.find(3));   // erases ONE copy
ms.erase(3);            // erases ALL copies (often a bug)

map<string, int> cnt;
cnt["abc"]++;           // missing keys start at 0
for (auto& [key, val] : cnt) { /* sorted by key */ }
if (cnt.count("xyz")) { /* check without inserting */ }
```

`lower_bound(s.begin(), s.end(), x)` on a set compiles but is **O(n)**, because set iterators can't jump. Always write `s.lower_bound(x)`.

Reading `cnt[key]` inserts the key if it's missing. Use `count` or `find` when you only want to check.

## unordered_map and anti-hash tests

`unordered_map` is a hash table: O(1) on average. But on Codeforces people craft tests that make the default hash collide, turning every operation into O(n) and your solution into TLE during the hacking phase or system tests. If you use it on an open-hacking round, use a randomized hash:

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
unordered_map<long long, int, custom_hash> freq;
```

Often the simplest safe choice is to sort and use binary search, or a plain `map`. A log factor rarely matters; a hacked solution always does.

## stack, queue, deque, priority_queue

```cpp
stack<int> st;   st.push(1); st.top(); st.pop();
queue<int> q;    q.push(1);  q.front(); q.pop();
deque<int> dq;   dq.push_front(1); dq.push_back(2); dq.pop_front(); dq.back();

priority_queue<int> mx;                              // largest on top
priority_queue<int, vector<int>, greater<int>> mn;   // smallest on top
mn.push(5); mn.top(); mn.pop();
```

Calling `top()`, `front()` or `pop()` on an empty container is undefined behaviour. Check `empty()` first.

## Strings

```cpp
string s;
cin >> s;                       // reads one word
getline(cin, line);             // reads a whole line (after cin >>, call cin.ignore() first)
s.size(); s[0]; s.back();
s += 'x'; s += "yz";            // O(length added), fine
string t = s.substr(2, 3);      // from index 2, length 3: O(length)
sort(s.begin(), s.end());
reverse(s.begin(), s.end());
int v = stoi("123"); long long w = stoll("12345678901");
string u = to_string(42);
int digit = s[i] - '0';         // char digit to int
char c = 'a' + k;               // k-th letter
```

Building a string with `s = s + c` in a loop copies the whole string every time and is O(n^2). Use `s += c`.

## Bit builtins

```cpp
__builtin_popcount(x);      // number of 1 bits in an unsigned int
__builtin_popcountll(x);    // for 64-bit values
__builtin_ctz(x);           // trailing zeros (x != 0)
__builtin_clz(x);           // leading zeros (x != 0)
__lg(x);                    // index of the highest set bit, floor(log2 x)
1LL << 40;                  // 1 << 40 overflows int: use 1LL
```

Chapter 12 covers bit tricks properly.

## Lambdas, including recursive ones

```cpp
auto sq = [](ll x) { return x * x; };

// recursive DFS as a lambda: pass itself as a parameter
vector<vector<int>> g(n);
vector<int> sz(n);
auto dfs = [&](auto&& self, int v, int p) -> void {
    sz[v] = 1;
    for (int u : g[v]) if (u != p) { self(self, u, v); sz[v] += sz[u]; }
};
dfs(dfs, 0, -1);
```

`[&]` captures local variables by reference, so the lambda can use `g` and `sz`.

## Recursion depth

Codeforces gives you a stack as large as the memory limit, so deep recursion (10^5 to 10^6 levels) usually works there. Other judges, and your own machine, may have a small default stack (often 8 MB). If a DFS crashes locally on a long path graph, raise the limit with `ulimit -s unlimited` in your terminal, or write the DFS iteratively.

## Reading input correctly

- Read **all** of a test case's input before you `return` early from `solve()`. If you return as soon as you know the answer is "NO", the unread numbers get read as the next test case.
- When the statement says the sum of n over all test cases is at most 2·10^5, it means your per-test work must be proportional to that test's n. Don't allocate or clear a 2·10^5 array per test: with 10^4 tests that's 2·10^9 operations.

## Debugging output

Print debug information to `cerr`, which judges ignore, and guard it so it vanishes in submissions:

```cpp
#ifdef LOCAL
#define dbg(x) cerr << #x << " = " << (x) << '\n'
#else
#define dbg(x)
#endif
```

Compile locally with `-DLOCAL`. When a solution fails, the fastest path is usually a stress test (chapter 35), not staring at the code.

## The overflow and reset checklist

Before submitting, check:

1. Every sum, product and difference that can exceed 2·10^9 is `long long`, including intermediates.
2. Arrays sized for the maximum input, plus one if you index from 1.
3. Global state is reset between test cases (or there is none).
4. All input of a test case is read before any early return.
5. Output format: `YES`/`NO` capitalisation, spaces, one answer per line.
6. You ran the samples and at least one edge case (n = 1, all elements equal, maximum values).

## Practice

Week 1 exists to make all of this automatic. CSES "Weird Algorithm" already needs `long long` (the sequence leaves the `int` range), "Missing Number" needs a `long long` sum, and "Increasing Array" needs a `long long` answer. If you got a wrong answer on any of them, this chapter tells you why.
