Game problems describe two players alternating moves with perfect play and ask who wins. At 1800 you need three things: the win/lose state recursion, a few classic symmetry and parity arguments, and Sprague–Grundy for sums of games.

## Winning and losing positions

For a finite game where the player who can't move loses:

- A position is **losing (L)** if every move leads to a winning position.
- A position is **winning (W)** if some move leads to a losing position.
- A position with no moves is L.

That's a DP over positions:

```cpp
// subtraction game: from n stones, remove 1, 3 or 4. Who wins from n?
vector<bool> win(n + 1, false);
int moves[] = {1, 3, 4};
for (int i = 1; i <= n; i++)
    for (int m : moves)
        if (m <= i && !win[i - m]) { win[i] = true; break; }
```

**When n is huge, compute win[] for small n and look for a period.** Almost every subtraction game is periodic. CSES "Stick Game" is the DP itself.

## Classic arguments

### Symmetry (mirror strategy)

If the second player can always answer with a "mirror" move that restores a symmetric position, the second player wins (the first player eventually runs out of moves). If the first player can make the position symmetric with the first move, the first player wins. Coin-placement games on symmetric boards, splitting piles evenly, and many array games use this.

### Parity of the number of moves

If every game lasts exactly the same number of moves regardless of play, the winner is decided by parity alone. Check whether the total number of moves is fixed (each move removes exactly one element, the game ends when ...). If so, no strategy matters.

### Strategy stealing

If the first player could "pass" in some way and still be in the same situation, the first player can't lose. Rarely needed, but it explains some "first player always wins" answers.

### Think about the end

Losing positions near the end of the game (one element left, all piles empty) usually reveal the invariant. Work backwards from them.

## Nim

n piles; a move removes any positive number of stones from one pile; the player who can't move loses. The first player wins **iff the XOR of all pile sizes is non-zero.**

Why: from XOR 0, every move makes it non-zero; from non-zero XOR, there is always a move that makes it 0 (take the highest set bit of the total XOR, find a pile with that bit, reduce it to pile ^ total). The final position (all zeros) has XOR 0, so XOR 0 is losing. CSES "Nim Game I".

**Misère Nim** (the player who takes the last stone loses): same answer unless every pile has size 1, in which case the parity of the number of piles decides. CSES "Nim Game II" is a different variant: you may take at most 3 stones, so each pile is reduced mod 4 before the XOR (that's Sprague–Grundy, next).

## Sprague–Grundy

Every position of an impartial game (both players have the same moves) has a **Grundy number**:

g(position) = mex { g(next) : next is reachable in one move }

where mex is the smallest non-negative integer not in the set. A position is losing iff its Grundy number is 0.

The powerful part: when a game is a **sum of independent games** (the player moves in exactly one of them each turn), the Grundy number of the sum is the **XOR** of the parts. Nim is the special case where a pile of size n has Grundy number n.

```cpp
// Grundy numbers for a pile game where you may remove 1..3 stones
vector<int> g(n + 1, 0);
for (int i = 1; i <= n; i++) {
    set<int> s;
    for (int m = 1; m <= 3 && m <= i; m++) s.insert(g[i - m]);
    int mex = 0;
    while (s.count(mex)) mex++;
    g[i] = mex;
}
// g[i] = i % 4. Total game: XOR of g[pile]; first player wins iff non-zero.
```

Steps for a problem:

1. Split the game into independent components.
2. Compute the Grundy number of each component (by DP for small sizes; find a pattern for large ones).
3. XOR them. Non-zero means the first player wins.

CSES "Stair Game" is Nim in disguise: the balls on every second stair form the real game, and you need to work out which stairs (moving balls between the others can always be undone by the opponent). "Grundy's Game" (split a pile into two unequal piles) needs Grundy numbers computed by brute force for small piles; no losing pile sizes are known above about 1200, which is what makes large inputs answerable. Week 32.

## Partisan games

When players have different moves (one can only take red, the other only blue), Sprague–Grundy doesn't apply. These are usually solved by a direct argument: count each player's available "spare moves" and compare, or simulate greedily since each player has an obvious best move.

## Typical Codeforces game problems

Most are not textbook Nim. They're ad-hoc: "Alice and Bob take turns removing from either end of an array" or "each move halves a number". Solve them like this:

1. Brute-force the win/lose table for small inputs with a recursive search and memoisation.
2. Print the table and look for the pattern (depends on n mod 2? on the minimum element? on whether the count of 1s is odd?).
3. Prove the pattern with symmetry, parity or an invariant.
4. Code the O(1) or O(n) rule.

Step 1 is the important one: a 15-line brute force turns a scary game into a pattern-finding exercise.

## Practice

Week 32 (games, 1300 to 1800), and game DP in week 25 (AtCoder DP "Stones", CSES "Removal Game", which is a minimax interval DP rather than win/lose).
