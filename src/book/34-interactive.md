In an interactive problem you don't get the whole input at once. You ask the judge questions ("queries"), read the answers, and eventually print the answer, usually within a limited number of queries. The thinking is ordinary problem solving; the protocol is where people lose points.

## The protocol

1. **Flush after every output.** Your output is buffered; if you don't flush, the judge never sees your query and you get "Idleness limit exceeded".

```cpp
cout << "? " << x << endl;     // endl flushes. Here endl is correct.
// or: cout << "? " << x << '\n' << flush;
int resp;
cin >> resp;
```

`ios::sync_with_stdio(false)` is fine, but with `cin.tie(nullptr)` you must flush explicitly; `endl` does it.

2. **Read the judge's answer every time**, even if you think you know it.
3. **Check for −1**: many judges answer −1 when you made an invalid query or ran out of queries. Exit immediately when you read it; otherwise you might get a misleading verdict.
4. **Follow the exact format**: "? x" for a query, "! answer" for the final answer, as the statement says.
5. **Multi-test interactive problems**: after "! answer", read the next test's input as specified.

A small helper keeps it clean:

```cpp
int ask(int x) {
    cout << "? " << x << endl;
    int r;
    cin >> r;
    if (r == -1) exit(0);
    return r;
}
```

## Count your queries first

The query limit is the biggest hint in the statement.

| Limit | Probably |
|---|---|
| about log2(n) (e.g. 20 for 10^6, 30 for 10^9) | binary search |
| about 2·log2(n) | binary search with two queries per step, or two searches |
| n or n + c | one query per element, plus a little |
| n/2 + c | one query per **pair** of elements |
| a small constant (2, 3, 4) | a clever construction; think about what each answer rules out |

Before writing code, check that your strategy's worst case fits the limit **exactly**, including the final check.

## Binary search on the hidden thing

The most common pattern. CSES "Hidden Integer": find x in [1, n] by asking "is x > y?". Plain binary search: about log2(n) queries.

```cpp
// find x in [1, n] with queries "? y" answered "YES" if x > y
int findHidden(int n) {
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        cout << "? " << mid << endl;
        string r;
        cin >> r;
        if (r == "YES") lo = mid + 1; else hi = mid;
    }
    return lo;
}
```

Variants: binary search for a position where something changes (a peak, the first index with a property), binary search on prefixes ("ask about the sum of the first k elements").

## Other common strategies

- **Ask about pairs**: query (1, 2), (1, 3), ... to learn relationships with element 1, then deduce everything else. With a budget of about n, this is the default.
- **Eliminate candidates**: each query should cut the candidate set by a constant factor (ternary splits when the answer has three outcomes).
- **Find one special element first** (the maximum, a 0, a known value), then use it as a reference for all other queries.
- **Adaptive judges**: some judges choose the hidden answer depending on your queries (anything consistent so far). Your strategy must work for **every** consistent answer; worst-case thinking is required.

## Testing interactive solutions

You can't paste the input. Options:

- Play the judge by hand for small cases: run your program and type responses.
- Write a tiny local interactor that knows the hidden answer, or put a `LOCAL` mode in your solution that simulates the judge's answers from a hidden array.
- Count queries in your simulation and assert they stay within the limit.

## Common traps

- Forgetting to flush (Idleness limit exceeded).
- Off-by-one in the query budget (Wrong answer, too many queries).
- Not reading the judge's −1 and continuing (strange verdicts).
- Printing debug output to `cout`: the judge reads it as a query. Use `cerr`.

## Practice

Week 31 mixes interactive problems with constructive ones at 1500 to 1800 (CSES "Hidden Integer", "Hidden Permutation", plus Codeforces interactive problems). Interactive problems appear in many Div 2 rounds as C or D; after this week they shouldn't scare you.
