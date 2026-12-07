Use these checklists at each phase boundary. They're what you should be able to do **comfortably** (not just recognise) at each level. If a line makes you hesitate, that's your next review-day topic.

## At 1200 (end of phase 1)

- [ ] Write the template from memory; fast I/O; multi-test structure.
- [ ] Never lose an AC to `int` overflow or uncleared state.
- [ ] Sort with a custom comparator; use `lower_bound` / `upper_bound`; `set`, `map`, `multiset` basics.
- [ ] Parity, divisibility, floor/ceil, sum formulas; spot "answer depends on n mod 2" by testing small cases.
- [ ] Prefix sums (1D and 2D), difference arrays, counting subarrays with a map.
- [ ] Two pointers and sliding windows.
- [ ] Binary search on the answer with a check function.
- [ ] Solve Div 2 A in under 10 minutes and B in under 25, in most rounds.

## At 1400 (end of phase 2)

- [ ] Strings: counting, palindromes, subsequence checks, lexicographic greedy.
- [ ] Constructive problems: find impossible cases, build from small n, verify with a checker.
- [ ] Bits: XOR properties, per-bit counting, greedy from the top bit, masks for subsets.
- [ ] GCD/LCM, sieve, factorisation, divisors; modular arithmetic, fast power, inverses, nCr mod p.
- [ ] Monotonic stack, sliding window minimum, heaps for greedy, multiset tricks.
- [ ] Backtracking with pruning; brute force on small n as intended solution.
- [ ] DP: define the state in words; knapsack (0/1 vs unbounded), LIS in O(n log n), LCS / edit distance, grid DP, interval DP.
- [ ] Div 2 C in most rounds; stress testing on any unexplained WA.

## At 1600 (end of phase 3)

- [ ] BFS/DFS, components, bipartite check, cycle detection (directed and undirected), grids as graphs, multi-source BFS.
- [ ] Dijkstra (with `long long`, stale-entry skip), 0-1 BFS, Bellman–Ford, Floyd–Warshall; state-graph modelling.
- [ ] DSU with union by size and path compression; Kruskal; offline DSU tricks.
- [ ] Topological sort; DP over a DAG.
- [ ] Trees: subtree sizes, depths, diameter, basic tree DP.
- [ ] Exchange-argument greedy; harder binary search; inclusion–exclusion; Catalan; contribution counting.
- [ ] Fenwick tree with coordinate compression; segment tree (point update, range query, descent).
- [ ] Hashing, prefix function or Z-function.
- [ ] Interactive problems: flushing, query budgets.
- [ ] Game theory: win/lose DP, Nim, Grundy numbers.
- [ ] Div 2 C fast (under 30 minutes) and D sometimes.

## At 1800 (end of the year)

- [ ] Euler tour, binary lifting, LCA, path queries, difference on trees.
- [ ] Digit DP; bitmask DP; tree DP with rerooting; DP sped up by prefix sums or a Fenwick tree.
- [ ] Probability and expected value, mod p.
- [ ] Lazy segment tree; sweep line.
- [ ] SCC, condensation DP, 2-SAT; functional graphs with binary lifting.
- [ ] Matrix exponentiation; SOS DP; XOR basis; binary trie.
- [ ] Small-to-large merging; offline query ordering.
- [ ] Solve A–C in about an hour in most Div 2 rounds and D regularly; never lose rating to a careless WA on A or B.

## Personal mistake log

Keep a list of every WA and TLE reason in contests. After ten rounds, put your top three here and read them before every round. Typical ones:

1. Overflow in an intermediate value.
2. Read the statement wrong ("subsequence" vs "subarray", "at least" vs "exactly").
3. Edge case n = 1 or all equal.
4. Returned early in a multi-test problem before reading all input.
5. Greedy without checking it against a brute force.

## Resources worth your time

- **[CSES Problem Set](https://cses.fi/problemset/)**: the standard problems for every technique, and its free book, the *Competitive Programmer's Handbook* by Antti Laaksonen.
- **[USACO Guide](https://usaco.guide)**: topic-by-topic explanations with curated problems (this plan uses its problem lists).
- **[CP-Algorithms](https://cp-algorithms.com)**: precise write-ups and code for nearly every algorithm.
- **[AtCoder Educational DP Contest](https://atcoder.jp/contests/dp)**: 26 DP problems, each teaching one idea.
- **[Codeforces EDU](https://codeforces.com/edu/courses)**: courses with practice on binary search, two pointers, segment trees, DSU and more.
- **[AtCoder](https://atcoder.jp)** Beginner Contests: clean problems and good editorials; excellent upsolving material.
- **Editorials and comments** on Codeforces: after upsolving, read alternative solutions in the comments; you'll learn tricks the editorial didn't mention.

## After 1800

The next step (1900, Candidate Master) needs: faster D, regular E in Div 2, and topics like centroid decomposition, heavy-light decomposition, convex hull trick, harder combinatorics, FFT basics. The method doesn't change: topic weeks, rated rounds twice a week, upsolve everything just above your level, keep the notebook. The USACO Guide's Platinum and Advanced sections are a good map for that year.
