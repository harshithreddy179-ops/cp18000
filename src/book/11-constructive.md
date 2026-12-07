"Construct an array/permutation/string such that ..., or report that it's impossible." These problems feel different from everything else because there's no algorithm to apply. Yet they're among the most common Div 2 B, C and D problems, so getting comfortable with them is worth a lot of rating.

## The method

1. **Find the impossible cases first.** Usually there's a small obstruction: a parity condition, a sum condition, small n (n = 2 or 3 often has no answer). Find the condition with small examples and invariants (chapter 3).
2. **Solve small n by hand.** Write answers for n = 1, 2, 3, 4, 5, 6. Not one answer each: try to find **the most regular** answer each time.
3. **Look for the pattern** across your small answers. Often it's simple: increasing, decreasing, alternating, evens then odds, powers of two, a cyclic shift.
4. **Generalise and prove** (or at least check) that the pattern satisfies the condition for every n.
5. **Write a checker** and run your construction for n = 1..200 before you submit. Constructive problems are where a 10-line validator saves you the most.

```cpp
// example checker: no two adjacent elements differ by exactly 1
bool ok(const vector<int>& p) {
    for (size_t i = 0; i + 1 < p.size(); i++)
        if (abs(p[i] - p[i + 1]) == 1) return false;
    return true;
}
```

## Patterns that come up again and again

### Sorted, reverse-sorted, and interleaved

The first things to try: 1, 2, ..., n; n, ..., 1; and the zigzag 1, n, 2, n−1, 3, ... Interleaving small and large values puts big differences between neighbours, which kills many "no two adjacent ..." conditions.

### Evens then odds

CSES "Permutations": arrange 1..n so that no adjacent pair differs by 1. Put all even numbers first, then all odd numbers: 2 4 6 ... 1 3 5 ... Inside each group neighbours differ by 2; at the junction the last even and the first odd (1) differ by more than 1 when n ≥ 4. n = 2 and n = 3 are impossible; n = 1 is just "1". The small cases are the whole difficulty.

### Cyclic shifts

A permutation with p_i ≠ i for every i (a derangement): shift by one, 2, 3, ..., n, 1. Shifts also give "every row/column of a grid contains each value once" (row i is the base row shifted by i).

### Powers of two

Distinct powers of two have distinct subset sums, and each is larger than the sum of all smaller ones. Use them when you need "all subset sums different" or "one element dominates the rest". Binary representations also give constructions for "make the number n from these operations in at most log n steps".

### Build it from both ends

Fill positions from the outside in, or values from the largest down. The largest value is the most constrained, so placing it first and then solving the rest (often the same problem with n − 1) is a natural induction. If the construction for n follows from the one for n − 2 by adding something at both ends, you get a pattern for free.

### Work with the answer's structure

Ask what any valid answer must look like. "The maximum must be at an end." "Every second element must be larger than its neighbours." Once you know the shape, filling it in is easy.

### Greedy construction with a check

Build from left to right, at each step placing the smallest value that keeps the remaining problem solvable. This works when you can check solvability quickly. CSES "String Reorder" works this way.

### Gray code

The n-bit Gray code (consecutive codes differ in one bit) has a one-line construction: the i-th code is `i ^ (i >> 1)`. CSES "Gray Code".

```cpp
for (int i = 0; i < (1 << n); i++) {
    int g = i ^ (i >> 1);
    for (int b = n - 1; b >= 0; b--) cout << ((g >> b) & 1);
    cout << '\n';
}
```

## Proving a construction is optimal

For "minimum number of operations" constructive problems, you need two halves (chapter 5):

- **Lower bound:** why can't it be done in fewer? (Each operation fixes at most one bad pair; the parity changes only once per operation; ...)
- **Construction:** an explicit sequence of exactly that many operations.

If you only have the construction, you might be wrong about the minimum. If you only have the bound, you can't print the operations.

## Typical traps

- Forgetting the impossible case and printing a wrong construction instead of −1 / NO.
- A pattern that works for n ≤ 6 but breaks at n = 7 because of a parity change. Run the checker to large n.
- Printing in the wrong format: many constructive problems want the operations themselves, 1-indexed.
- Trying to match the sample output exactly. "Print any" means any valid answer.

## Interactive problems

A close cousin: you construct queries instead of an answer. Chapter 34 covers the protocol and strategies; the thinking (small cases, invariants, budgets) is the same.

## Practice

Week 8 (1100 to 1400), week 31 (harder, with interactive problems) and week 45 (the Div 2 C/D level). The CSES construction problems "Inverse Inversions" and "Monotone Subsequences" are good exercises in "start from the extreme element".
