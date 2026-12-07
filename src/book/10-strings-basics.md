Most string problems in Div 2 A to C need no string algorithm at all. They need counting, careful indexing, and a few standard observations. The heavy machinery (hashing, KMP, Z-function) is chapter 32.

## Characters are small integers

```cpp
int idx = c - 'a';           // 'a'..'z' -> 0..25
char ch = 'a' + idx;         // and back
bool digit = isdigit(c);     // also: isalpha, islower, isupper
int d = c - '0';             // '7' -> 7
```

A count array of 26 is the workhorse:

```cpp
array<int, 26> cnt{};
for (char c : s) cnt[c - 'a']++;
```

Two strings are anagrams exactly when their count arrays are equal.

## Palindromes

Check:

```cpp
bool isPal(const string& s) {
    for (int i = 0, j = (int)s.size() - 1; i < j; i++, j--)
        if (s[i] != s[j]) return false;
    return true;
}
```

Facts that come up constantly:

- A string can be rearranged into a palindrome **iff at most one character has an odd count** (CSES "Palindrome Reorder").
- The minimum number of changes to make s a palindrome is the number of mismatched pairs (s[i], s[n−1−i]).
- A string of length 1 is a palindrome. A string with all characters equal is a palindrome. Problems often have answers like "if s isn't a palindrome the answer is 1, otherwise check whether all characters are equal".

## Subsequences vs substrings

A **substring** is contiguous; a **subsequence** keeps the order but may skip characters. Re-read which one the statement means.

- Subsequence check: greedy two pointers (chapter 8).
- "Smallest number of characters to delete so that X": often the complement of "longest subsequence such that X".
- There are O(n^2) substrings. Copying each one with `substr` makes it O(n^3). Compare in place, or use hashing (chapter 32).

## Lexicographic order

`s < t` compares character by character; a prefix is smaller than the longer string. To build the **lexicographically smallest** result, decide characters from left to right, and at each position choose the smallest character that still allows a valid completion. Most "smallest string" greedy problems are exactly this, with the difficulty in the "still allows" check.

```cpp
// smallest string after removing exactly k characters (classic monotonic stack)
string removeK(const string& s, int k) {
    string st;
    for (char c : s) {
        while (k > 0 && !st.empty() && st.back() > c) { st.pop_back(); k--; }
        st.push_back(c);
    }
    st.resize(st.size() - k);   // remove leftovers from the end
    return st;
}
```

## Runs of equal characters

Many binary-string problems are about **blocks** of equal characters. Compress the string first:

```cpp
vector<pair<char,int>> runs;          // (character, length)
for (char c : s) {
    if (!runs.empty() && runs.back().first == c) runs.back().second++;
    else runs.push_back({c, 1});
}
```

"Number of positions where s[i] != s[i+1]" equals the number of runs minus one. Operations like "flip a substring" or "remove two adjacent different characters" often only care about the run structure or the counts of 0s and 1s.

## Bracket sequences

A bracket sequence is balanced iff the running balance (+1 for `(`, −1 for `)`) never goes negative and ends at 0.

```cpp
bool balanced(const string& s) {
    int bal = 0;
    for (char c : s) {
        bal += (c == '(') ? 1 : -1;
        if (bal < 0) return false;
    }
    return bal == 0;
}
```

The minimum number of insertions to balance a sequence: count how many times the balance would go negative (each needs a `(`), plus the final balance (each needs a `)`). With several bracket types, use a stack.

## Comparing pieces of a string

- `s.compare(pos, len, t) == 0` compares a substring of s with t without copying.
- To check if s is periodic with period p: `s[i] == s[i + p]` for all valid i.
- s is a rotation of t iff |s| = |t| and s is a substring of t + t.

## Reading strings

- `cin >> s` reads one whitespace-separated word.
- For a whole line with spaces, `getline(cin, s)`, and call `cin.ignore()` first if you used `cin >>` on the previous line.
- Characters in a grid: read each row as a string (chapter 4).

## Typical Div 2 string observations

- Only counts of letters matter (anagram-type problems): sort or count.
- The answer depends only on the first and last characters.
- One operation can fix everything, so the answer is 0, 1 or 2: check each.
- Think about pairs (s[i], s[n−1−i]) for anything palindromic.
- Binary strings: count 0s and 1s, count runs, look at transitions.

## Practice

Week 7 is strings. CSES "Creating Strings" (all distinct permutations: `sort` then `next_permutation`) and "String Reorder" (lexicographically smallest arrangement with no two adjacent equal characters: the "still allows a valid completion" greedy) are the classics. Week 30 continues with the real string algorithms.
