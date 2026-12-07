"Implementation" problems have an obvious idea and a lot of details. They punish sloppiness: one wrong index and you get WA on test 7. The good news is that careful implementation is a habit you can build, and once built it makes every other topic faster.

## Plan before typing

For anything longer than ten lines, spend one minute writing the steps as comments first:

```cpp
// 1. read grid
// 2. for every cell, count neighbours that are '#'
// 3. cell becomes '#' if count >= 2, else '.'
// 4. repeat k times, print
```

Then fill each comment with code. You'll make fewer mistakes than when you design and type at the same time.

## Multi-test input

```cpp
void solve() {
    int n; cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    if (n == 1) { cout << "YES\n"; return; }   // fine: input already read
    // ...
}
```

The two classic multi-test bugs:

1. **Returning before reading all input.** If you `return` after reading half of the test's numbers, the rest are read as the next test. Read everything first, then decide.
2. **State that leaks between tests.** A global counter, a global array, a `static` variable that isn't reset. Keep data inside `solve()` and this can't happen.

## Grids

```cpp
int n, m;
cin >> n >> m;
vector<string> g(n);
for (auto& row : g) cin >> row;

const int dx[4] = {-1, 1, 0, 0};
const int dy[4] = {0, 0, -1, 1};

auto inside = [&](int x, int y) { return 0 <= x && x < n && 0 <= y && y < m; };

for (int x = 0; x < n; x++)
    for (int y = 0; y < m; y++)
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (!inside(nx, ny)) continue;
            // use g[nx][ny]
        }
```

- `g[x][y]`: x is the row, y is the column. Pick one convention and never mix.
- 8 directions: add the four diagonals `{-1,-1}, {-1,1}, {1,-1}, {1,1}`.
- Turning a cell into one number when you need it as a graph node: `id = x * m + y`, and back: `x = id / m, y = id % m`.

## Simulation

When the statement describes a process, first ask whether simulating it directly is fast enough. If the process takes at most n steps of O(1) or O(n) work and n is small, just simulate. If the process can run 10^18 steps, it must repeat or have a formula; simulate a few steps by hand to find the cycle or pattern.

Write simulations with a clear loop invariant: "at the start of each iteration, `pos` is the current position and `t` is the time used." Most simulation bugs are off-by-one errors at the start or end.

## Indices and off-by-one

- Decide 0-indexed or 1-indexed **per array** and stick to it. Prefix sums are usually cleanest 1-indexed: `pre[0] = 0, pre[i] = pre[i-1] + a[i]`.
- For a range `[l, r]` (both inclusive) the length is `r - l + 1`. For `[l, r)` it's `r - l`. Half-open ranges cause fewer bugs; C++ iterators use them.
- When a loop accesses `a[i + 1]`, the loop must stop at `n - 2`.

## Read the output format

Before you submit:

- `YES`/`NO` vs `Yes`/`No`. Codeforces usually accepts any case when the statement says so, but not every judge does.
- Print `-1` when the statement asks for it, not `0`.
- If there are multiple answers and "print any", any correct one is fine. Don't waste time matching the sample's answer.
- Spaces between numbers, newline at the end of each test case.

## Strings and characters

```cpp
char c = s[i];
bool lower = 'a' <= c && c <= 'z';
int idx = c - 'a';                 // 0..25
int cnt[26] = {};                  // letter counts
for (char ch : s) cnt[ch - 'a']++;
char up = toupper(c);
```

Counting letters with a fixed array of 26 is faster and simpler than a `map<char,int>`.

## Edge cases to test every time

| Case | Why it breaks code |
|---|---|
| n = 1 | loops that assume a neighbour exists |
| all elements equal | ties in sorting, "strictly greater" conditions |
| already sorted / reverse sorted | greedy assumptions |
| maximum values (10^9, 2·10^5 elements) | overflow, time limit |
| zeros and negatives | division, modulo, "positive" assumptions |
| answer is 0 or impossible | special printing |

Make it a reflex: after the samples pass, run your own n = 1 test and one all-equal test. It takes 30 seconds.

## Clean code is fast code

- **Name things.** `cntEven` beats `c2`. You'll read your own code ten times while debugging.
- **Small functions.** `bool check(int k)` is easier to test than a 40-line `main`.
- **Don't copy-paste blocks** with small changes (e.g. four directions written out by hand). Use loops and arrays, or one mistake gets copied four times.
- **Delete dead code** before submitting so you aren't confused by it.

## When you get Wrong Answer

1. Re-read the statement, especially the output format and constraints.
2. Check overflow and resets (chapter 1 checklist).
3. Test the edge cases above.
4. Write a brute force and stress test (chapter 35). This finds the bug in minutes when staring doesn't.

Codeforces shows you the failing test only for the first few tests. "Wrong answer on test 2" usually means a multi-test bug: test 2 is often a big file with many small test cases.

## Practice

Week 1's Core and Stretch problems are implementation-heavy on purpose. Track how many submissions each one takes. The goal for the end of phase 1: **first-submission accepted on most Div 2 A and B problems.**
