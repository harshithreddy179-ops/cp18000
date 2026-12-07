"Wrong answer on test 5", and the samples pass. You stare at the code for twenty minutes and see nothing. The professional's answer: stop staring and **let the computer find the failing test.** Stress testing does that in minutes, and it's one of the highest-value skills in this book.

## The idea

You need three programs:

1. **sol**: your fast solution (the one that fails).
2. **brute**: a slow, obviously correct solution (try all subsets, all pairs, simulate everything).
3. **gen**: a generator that prints a random **small** test.

Then loop: generate a test, run both, compare outputs. When they differ, you have a small failing test you can debug by hand.

## The generator

Small is the key. Bugs show up on tiny inputs (n ≤ 6, values ≤ 10) and tiny inputs are easy to trace.

```cpp
// gen.cpp: prints one random test, seeded by the command-line argument
#include <bits/stdc++.h>
using namespace std;

int main(int argc, char* argv[]) {
    mt19937 rng(atoi(argv[1]));
    auto rnd = [&](int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); };
    int t = 1;
    cout << t << '\n';
    int n = rnd(1, 6);
    cout << n << '\n';
    for (int i = 0; i < n; i++) cout << rnd(1, 10) << " \n"[i == n - 1];
}
```

Seeding from the argument makes every test reproducible: if seed 137 fails, `./gen 137` prints it again.

Useful generators to keep around:

- random permutation: `iota` then `shuffle(p.begin(), p.end(), rng)`;
- random tree: for i = 2..n, parent of i is `rnd(1, i - 1)`;
- random string over a small alphabet ("ab" finds more bugs than all 26 letters);
- random graph: n nodes, m random edges, avoiding self-loops if needed.

## The brute force

Write the dumbest thing that's obviously correct. If the problem is "minimum operations", BFS over all states. If it's "count subarrays with a property", check every subarray. Don't optimise anything; correctness is the only goal. It only needs to handle the generator's small sizes.

## The loop

A shell script (Linux, macOS, or Git Bash/WSL on Windows):

```bash
#!/bin/bash
# stress.sh: compile once, then compare on random tests until they differ
g++ -std=c++20 -O2 -o sol sol.cpp
g++ -std=c++20 -O2 -o brute brute.cpp
g++ -std=c++20 -O2 -o gen gen.cpp
for ((i = 1; ; i++)); do
    ./gen $i > in.txt
    ./sol < in.txt > out1.txt
    ./brute < in.txt > out2.txt
    if ! cmp -s out1.txt out2.txt; then
        echo "Mismatch on seed $i"
        cat in.txt
        echo "sol:"; cat out1.txt
        echo "brute:"; cat out2.txt
        break
    fi
    if ((i % 100 == 0)); then echo "$i tests OK"; fi
done
```

Run it with `bash stress.sh`. Most bugs appear within the first few hundred tests.

When answers aren't unique ("print any valid answer"), replace `cmp` with a **checker** program that reads the input and your output and verifies validity.

## Debugging the failing test

Now you have, say, n = 4 and values [3, 1, 3, 2]. Work it by hand, add prints to `sol`, and compare intermediate values with what they should be. With a 4-element input, the bug is usually visible within minutes.

If the stress test passes thousands of tests but the judge still fails, the bug is probably in a part your generator never exercises:

- large values (overflow): add a generator mode with values near 10^9;
- many test cases (state leaking between tests): generate t = 5 small tests in one file;
- time limit: generate the maximum size once and time it;
- special structures: all equal, sorted, n = 1.

## Time limit testing

Generate the largest allowed input and time your solution:

```bash
./gen_max > big.txt
time ./sol < big.txt > /dev/null
```

Test the worst case, not a random one: a path graph for DFS depth, all equal values for hash collisions or degenerate sorting, the maximum n with the maximum values.

## Crash debugging

- Compile with `-fsanitize=address,undefined -g` (chapter 1). Out-of-bounds accesses and overflow then stop with a line number instead of corrupting memory silently.
- `-D_GLIBCXX_DEBUG` makes `vector[]` bounds-checked and detects invalid iterator use.
- A crash only on the judge's large tests is often stack overflow from deep recursion, or an array sized for the sample instead of the constraints.

## In a contest

Writing gen + brute + script takes 5 to 10 minutes once you've done it a few times. Keep the script and a generic generator ready in your contest folder. When you're stuck on WA with more than 30 minutes left, it's usually the best use of 10 minutes.

## Practice

Set this up in week 16 (checkpoint week) and use it on every wrong answer you can't explain in five minutes. By the end of the year, "gen, brute, stress" should be a reflex.
