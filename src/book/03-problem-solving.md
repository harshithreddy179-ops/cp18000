Algorithms are tools. The skill that actually separates 1200 from 1800 is finding the **observation** that makes a problem simple. That skill can be trained with a method, the same way you train an algorithm.

## The loop

Run through this every time, on paper or in your head:

1. **Read the statement twice.** The second time, underline the exact question and every constraint. Half of all wrong answers come from misreading: "subsequence" vs "subarray", "at most" vs "exactly", 0-indexed vs 1-indexed.
2. **Restate it in one sentence,** with all the story removed. "Given an array, find the minimum number of operations to make all elements equal, where an operation is..."
3. **Read the constraints** and write down the target complexity (chapter 2).
4. **Do the samples by hand.** Not by reading the answer: compute it. You'll often notice the key idea while doing it.
5. **Make small cases of your own** and solve them by hand or with a brute force. n = 1, n = 2, n = 3. All equal. Sorted. Reverse sorted.
6. **Look for structure.** What does an optimal answer look like? What stays the same after an operation? (Techniques below.)
7. **Guess, then try to break the guess.** A greedy idea that survives five tricky hand-made cases is probably right. One that breaks on the third is not, and now you know why.
8. **Convince yourself,** ideally prove it (exchange argument, contradiction, invariant).
9. **Only now write code.**

Steps 4 to 7 are where you spend most of the time on a hard problem, and that's correct. Coding a wrong idea is the slowest thing you can do.

## Ways to find the observation

### Look at the answer's structure

Ask: "In an optimal solution, what must be true?" For example: the chosen elements can be assumed sorted; the operation never needs to be applied twice to the same position; the answer is always 0, 1 or 2. Many Div 2 B problems are exactly "prove the answer is small, then check each case".

### Find an invariant

An invariant is something an operation never changes: the parity of the sum, the sum modulo k, the multiset of values, the number of inversions modulo 2. If the start and the target differ in an invariant, the answer is "impossible". If the invariant is the only obstruction, you've solved the problem.

### Consider the extreme element

The largest element, the smallest, the first, the last: they're constrained the most. "The maximum must be moved at least once", "the first element can never change", "whoever takes the largest pile...". Extremal thinking ends many proofs and starts many greedy solutions.

### Fix one thing

Too many choices at once? Fix one and see if the rest becomes easy. Fix the left end of the subarray. Fix the value of the minimum. Fix the number of operations k and check if it's achievable (that's binary search on the answer, chapter 9).

### Count contributions

When the question is "sum over all subarrays / pairs / subsets of something", flip it: for each element, how many times does it contribute? With 0-indexing, a[i] lies in (i+1)·(n-i) subarrays: i+1 choices for the left end and n-i for the right end. The double sum becomes a single loop.

### Change the representation

Differences between adjacent elements (operations on ranges become operations on two points). Prefix sums (subarray sums become differences of two numbers). A graph (elements are nodes, relationships are edges). Intervals on a line. Binary representation (chapter 12). The same problem can be hard in one form and trivial in another.

### Work backwards

If operations are hard to plan forwards, run them from the end. Undoing the last operation is often a much more constrained move.

### Solve a simpler version

Drop a constraint: what if all values were distinct? What if n was tiny? What if there was only one query? Solve that, then add the constraint back.

## When you're stuck

- **Write a brute force and print answers for n = 1..10.** Stare at the table. Patterns (powers of two, Fibonacci, "n odd vs even") jump out of tables much faster than out of thought. The [OEIS](https://oeis.org) identifies integer sequences.
- **Re-read the statement.** Seriously. You probably missed a condition that makes it easier.
- **Explain the problem to an imaginary friend.** Saying it out loud forces precision.
- **Check the time box.** If it's over, use the stuck protocol from chapter 0.

## Convincing yourself it's correct

You don't need formal proofs in a contest, but you need more than "it passed the samples".

- **Exchange argument.** Take any optimal solution that differs from your greedy one. Show that swapping two choices to match your greedy doesn't make it worse. Then your greedy is optimal too. (Chapter 6 has worked examples.)
- **Contradiction.** Suppose the answer were smaller than what you output. Show this breaks some invariant or bound.
- **Lower bound + construction.** Show the answer can't be less than X (a bound), and show a way to achieve exactly X. Then X is the answer. This is the shape of most constructive and "minimum operations" problems.
- **Stress test.** If you can't prove it, compare against a brute force on thousands of random small inputs (chapter 35). In a contest, this is often the fastest "proof".

## A worked example of the loop

*Problem (made up for illustration).* You have an array of n non-negative integers. In one operation you choose two adjacent elements and move any amount from one to the other, as long as both stay non-negative. Can you make all elements equal?

1. Restate: we can move value between neighbours, total is fixed. Make everything equal.
2. Invariant: the total sum S never changes. If all n elements are equal, each is S/n. So **S must be divisible by n**.
3. Is that enough? Sweep left to right: if a[i] has more than S/n, push the extra to a[i+1]; if it has less, pull what's missing from the right, carrying it step by step through the neighbours. The suffix always holds enough, because the total is right. So yes.
4. Answer: "YES" if S mod n = 0, else "NO". One line of code.

That's what most Div 2 A/B problems look like after the observation, and why the observation is the whole problem.

## Habits that build the skill

- **Keep a notebook of observations.** One line per problem you needed help on. Re-read it weekly. You'll start recognising the same five or six ideas everywhere.
- **Upsolve.** The problems just above your level teach the most.
- **Don't rush to code.** At 1200, people lose more time to bad ideas than to slow typing. A two-minute check of an idea on a hand-made case saves twenty minutes of debugging.

## Practice

Every "Mixed" slot in the plan is training for this chapter. The week's topic is no hint there; you have to find the idea from scratch, as in a contest.
