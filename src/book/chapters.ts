export interface ChapterMeta {
  id: string
  n: number
  title: string
  part: string
  summary: string
}

export const PARTS = [
  'Start',
  'Foundations',
  'Core techniques',
  'Math',
  'Data structures',
  'Search and DP',
  'Graphs and trees',
  'Strings',
  'Contest craft',
]

export const CHAPTERS: ChapterMeta[] = [
  { id: '00-start-here', n: 0, part: 'Start', title: 'Start here: how this year works', summary: 'The plan, the daily routine, how to practice, upsolve and get unstuck.' },
  { id: '01-cpp-for-cp', n: 1, part: 'Foundations', title: 'C++ for competitive programming', summary: 'Your template, fast I/O, types and overflow, the STL you will use every day.' },
  { id: '02-complexity', n: 2, part: 'Foundations', title: 'Complexity and constraints', summary: 'Read the constraints and know the intended complexity before you think.' },
  { id: '03-problem-solving', n: 3, part: 'Foundations', title: 'How to solve a problem you have never seen', summary: 'A repeatable method: small cases, invariants, simplification, proofs.' },
  { id: '04-implementation', n: 4, part: 'Foundations', title: 'Implementation without bugs', summary: 'Multi-test input, grids, simulation, edge cases and habits that prevent WA.' },
  { id: '05-math-basics', n: 5, part: 'Core techniques', title: 'Math foundations', summary: 'Parity, divisibility, floor and ceil, sums, modulo, pigeonhole.' },
  { id: '06-greedy-sorting', n: 6, part: 'Core techniques', title: 'Sorting and greedy', summary: 'Comparators, exchange arguments, intervals and scheduling.' },
  { id: '07-prefix-sums', n: 7, part: 'Core techniques', title: 'Prefix sums and difference arrays', summary: '1D and 2D prefix sums, range updates, counting subarrays with a map.' },
  { id: '08-two-pointers', n: 8, part: 'Core techniques', title: 'Two pointers and sliding window', summary: 'Monotone windows, counting subarrays, pointers from both ends.' },
  { id: '09-binary-search', n: 9, part: 'Core techniques', title: 'Binary search', summary: 'On sorted arrays and on the answer, with a template that never loops forever.' },
  { id: '10-strings-basics', n: 10, part: 'Core techniques', title: 'Strings I', summary: 'Counting, palindromes, subsequences and the string toolkit in C++.' },
  { id: '11-constructive', n: 11, part: 'Core techniques', title: 'Constructive algorithms', summary: 'How to find and prove a construction instead of searching for one.' },
  { id: '12-bits', n: 12, part: 'Core techniques', title: 'Bit manipulation', summary: 'XOR, AND, OR identities, masks, per-bit thinking, SOS and XOR basis.' },
  { id: '13-number-theory', n: 13, part: 'Math', title: 'Number theory', summary: 'GCD, primes, sieves, factorization, divisors, Euler’s totient.' },
  { id: '14-modular-arithmetic', n: 14, part: 'Math', title: 'Modular arithmetic', summary: 'Mod p arithmetic, fast power, inverses, factorials, matrix power.' },
  { id: '15-combinatorics', n: 15, part: 'Math', title: 'Combinatorics', summary: 'nCr, stars and bars, inclusion-exclusion, Catalan, contribution counting.' },
  { id: '16-probability', n: 16, part: 'Math', title: 'Probability and expected value', summary: 'Linearity of expectation, expected-value DP, answers mod p.' },
  { id: '17-games', n: 17, part: 'Math', title: 'Game theory', summary: 'Winning and losing states, Nim, Sprague-Grundy, symmetry.' },
  { id: '18-stl-data-structures', n: 18, part: 'Data structures', title: 'Stacks, queues, sets and heaps', summary: 'Monotonic stack and deque, multiset tricks, priority queues, PBDS.' },
  { id: '19-fenwick-sparse-table', n: 19, part: 'Data structures', title: 'Fenwick trees and sparse tables', summary: 'Prefix queries with updates, inversions, compression, O(1) RMQ.' },
  { id: '20-segment-tree', n: 20, part: 'Data structures', title: 'Segment trees', summary: 'Point and range updates, lazy propagation, descending the tree.' },
  { id: '21-offline-techniques', n: 21, part: 'Data structures', title: 'Offline tricks and small-to-large', summary: 'Sorting queries, sweep lines, small-to-large merging, sqrt ideas.' },
  { id: '22-recursion-backtracking', n: 22, part: 'Search and DP', title: 'Recursion, backtracking, meet in the middle', summary: 'Generating subsets and permutations, pruning, splitting the search.' },
  { id: '23-dp-intro', n: 23, part: 'Search and DP', title: 'Dynamic programming I: thinking in states', summary: 'States, transitions, base cases, and how to find them.' },
  { id: '24-dp-classic', n: 24, part: 'Search and DP', title: 'Dynamic programming II: the classics', summary: 'Knapsack, LIS, LCS, edit distance, grids, intervals.' },
  { id: '25-dp-advanced', n: 25, part: 'Search and DP', title: 'Dynamic programming III: bitmask, digit, tree DP', summary: 'Subset DP, digit DP, tree DP and rerooting, faster transitions.' },
  { id: '26-graphs-basics', n: 26, part: 'Graphs and trees', title: 'Graphs I: BFS, DFS and friends', summary: 'Representation, traversal, components, grids, bipartite, cycles.' },
  { id: '27-shortest-paths', n: 27, part: 'Graphs and trees', title: 'Shortest paths', summary: 'BFS, 0-1 BFS, Dijkstra, Bellman-Ford, Floyd-Warshall, modelling.' },
  { id: '28-dsu-mst', n: 28, part: 'Graphs and trees', title: 'DSU and minimum spanning trees', summary: 'Union-find, Kruskal, Prim, and problems that are secretly DSU.' },
  { id: '29-dag-scc', n: 29, part: 'Graphs and trees', title: 'DAGs, topological order, SCC, 2-SAT', summary: 'Kahn, DP on DAGs, strongly connected components, functional graphs.' },
  { id: '30-trees', n: 30, part: 'Graphs and trees', title: 'Trees: from subtree sizes to LCA', summary: 'Rooting, DFS order, diameter, binary lifting, LCA, small-to-large.' },
  { id: '31-graphs-advanced', n: 31, part: 'Graphs and trees', title: 'Bridges, articulation points, Euler tours', summary: 'Low-link, 2-edge-connectivity, Eulerian paths, bipartite matching.' },
  { id: '32-string-algorithms', n: 32, part: 'Strings', title: 'String algorithms', summary: 'Hashing, prefix function, Z-function, tries, Manacher.' },
  { id: '33-contest-strategy', n: 33, part: 'Contest craft', title: 'Contest strategy and rating', summary: 'Before, during and after a round. Upsolving. How rating really moves.' },
  { id: '34-interactive', n: 34, part: 'Contest craft', title: 'Interactive problems', summary: 'Flushing, query budgets, and binary-search style strategies.' },
  { id: '35-stress-testing', n: 35, part: 'Contest craft', title: 'Debugging and stress testing', summary: 'Find the failing test yourself: generator, brute force, compare.' },
  { id: '36-leetcode-patterns', n: 36, part: 'Contest craft', title: 'LeetCode and interview patterns', summary: 'How the LeetCode track maps to CP, and how to use it for placements.' },
  { id: '37-templates', n: 37, part: 'Contest craft', title: 'Template library', summary: 'Every snippet from this book in one place, tested and ready to paste.' },
  { id: '38-checklists', n: 38, part: 'Contest craft', title: 'Rating checklists and resources', summary: 'What you must know at 1200, 1400, 1600 and 1800, and where to learn more.' },
]

export const CHAPTER_BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]))

const loaders = import.meta.glob('./*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>

export function hasChapterText(id: string): boolean {
  return `./${id}.md` in loaders
}

export async function loadChapter(id: string): Promise<string | null> {
  const fn = loaders[`./${id}.md`]
  return fn ? fn() : null
}
