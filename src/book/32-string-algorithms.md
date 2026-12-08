Chapter 10 handled strings with counting and care. This chapter adds the algorithms that compare and search strings in linear time: **hashing**, the **prefix function** (KMP), the **Z-function**, and **tries**. With these, "find all occurrences", "longest border", "is this a period", "compare two substrings in O(1)" all become routine.

## Polynomial hashing

Map a string to a number so that equal strings get equal numbers and (with high probability) different strings get different numbers. With prefix hashes, the hash of **any substring** is O(1), so substring comparison is O(1).

```cpp
struct Hasher {
    static const unsigned long long MOD = (1ULL << 61) - 1;
    static unsigned long long mulmod(unsigned long long a, unsigned long long b) {
        __uint128_t c = (__uint128_t)a * b;
        unsigned long long lo = (unsigned long long)(c & MOD), hi = (unsigned long long)(c >> 61);
        unsigned long long r = lo + hi;
        return r >= MOD ? r - MOD : r;
    }
    static unsigned long long base() {
        static const unsigned long long B =
            (unsigned long long)(chrono::steady_clock::now().time_since_epoch().count() % (MOD - 1000)) + 500;
        return B;
    }
    vector<unsigned long long> h, pw;
    Hasher(const string& s) : h(s.size() + 1, 0), pw(s.size() + 1, 1) {
        for (size_t i = 0; i < s.size(); i++) {
            h[i + 1] = (mulmod(h[i], base()) + (unsigned char)s[i]) % MOD;
            pw[i + 1] = mulmod(pw[i], base());
        }
    }
    unsigned long long get(int l, int r) const {   // hash of s[l..r), half-open
        unsigned long long sub = mulmod(h[l], pw[r - l]);
        return (h[r] + MOD - sub) % MOD;
    }
};
```

Why this version:

- **Modulus 2^61 − 1** makes accidental collisions practically impossible even across ~10^6 comparisons, unlike a single 32-bit modulus (the birthday paradox makes those collide at around 10^5 strings).
- **Random base**, chosen at runtime, so nobody can construct an anti-hash test against you. A fixed base with modulus 2^64 (unsigned overflow) is famously breakable on Codeforces.

What hashing gives you:

- compare s[a..a+len) with t[b..b+len) in O(1) (build one Hasher per string, same base);
- **longest common prefix** of two suffixes by binary search on length: O(log n);
- compare two substrings lexicographically: LCP, then the next character;
- palindrome checks with a hash of the reversed string;
- count distinct substrings of a given length: put the hashes in a set.

CSES "Finding Periods" (s has period p iff s[0..n−p) == s[p..n)), "Palindrome Queries" (hashes in a Fenwick tree to support updates).

## Prefix function (KMP)

π[i] = length of the longest proper prefix of s[0..i] that is also a suffix of it (a "border").

```cpp
vector<int> prefixFunction(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}
```

O(n) amortised (j increases at most n times in total, so it can't decrease more than that).

- **Pattern search**: compute π for `pattern + '#' + text`; every position in the text part with π == |pattern| is an occurrence. CSES "String Matching".
- **All borders** of s: π[n−1], π[π[n−1]−1], ... CSES "Finding Borders".
- **Smallest period** of s: n − π[n−1]. If it divides n, s is a repetition of that block.
- **KMP automaton** (where you go on each character from each state) powers DP over "strings that don't contain a pattern" (CSES "Required Substring").

## Z-function

z[i] = length of the longest common prefix of s and s[i..].

```cpp
vector<int> zFunction(const string& s) {
    int n = s.size();
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    return z;
}
```

[l, r) is the rightmost segment known to match a prefix; inside it, z values are copied from the prefix, so each character is compared O(1) times amortised.

Z and π solve mostly the same problems; use whichever you remember. Z is often more intuitive for "matches a prefix starting at i" questions (periods: p is a period iff z[p] == n − p).

## Tries

A tree where each edge is a character and each node is a prefix. Insert a set of words; then "is this a prefix of some word?", "how many words start with this?", and "which words match starting at position i?" are fast.

```cpp
struct Trie {
    vector<array<int, 26>> nxt;
    vector<int> endCount;
    Trie() : nxt(1), endCount(1, 0) { nxt[0].fill(-1); }
    void insert(const string& w) {
        int v = 0;
        for (char ch : w) {
            int c = ch - 'a';
            if (nxt[v][c] == -1) {
                nxt[v][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(-1);
                endCount.push_back(0);
            }
            v = nxt[v][c];
        }
        endCount[v]++;
    }
};
```

**Word Combinations** (CSES): count ways to split a string into dictionary words. dp[i] = ways to build s[i..]; from each i, walk the trie along s[i..] and add dp[j + 1] at every node that ends a word. O(n · max word length).

**Binary trie for XOR**: insert numbers bit by bit from the highest. To maximise x ^ y over inserted y, at each level go to the child with the **opposite** bit if it exists. Maximum XOR pair in O(n · 30); "maximum XOR subarray" is the same on prefix XORs (CSES "Maximum Xor Subarray").

```cpp
struct BinaryTrie {
    vector<array<int, 2>> ch = {{-1, -1}};
    void insert(int x) {
        int v = 0;
        for (int b = 29; b >= 0; b--) {
            int c = x >> b & 1;
            if (ch[v][c] == -1) { ch[v][c] = ch.size(); ch.push_back({-1, -1}); }
            v = ch[v][c];
        }
    }
    int maxXor(int x) const {                      // trie must be non-empty
        int v = 0, res = 0;
        for (int b = 29; b >= 0; b--) {
            int want = (x >> b & 1) ^ 1;
            if (ch[v][want] != -1) { res |= 1 << b; v = ch[v][want]; }
            else v = ch[v][want ^ 1];
        }
        return res;
    }
};
```

## Manacher, briefly

All maximal palindromes centred at every position in O(n). CSES "Longest Palindrome". Without it, hashing + binary search per centre gives O(n log n), which is usually fine. Know that Manacher exists and keep a tested copy in your template library if you like.

## Which tool?

| Task | Tool |
|---|---|
| find a pattern in a text | prefix function or Z |
| compare arbitrary substrings, many times | hashing |
| borders, periods | prefix function or Z |
| many patterns / dictionary | trie (Aho–Corasick above 1800) |
| max XOR | binary trie or XOR basis |
| palindromes everywhere | Manacher, or hashing + binary search |

## Practice

Week 30 (hashing, KMP, Z at 1500 to 1800) and week 44 (tries and hashing practice at 1700 to 2000). The CSES string section is ordered nicely for this chapter.
