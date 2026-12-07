export interface Rank {
  key: 'newbie' | 'pupil' | 'specialist' | 'expert' | 'cm' | 'master' | 'gm'
  name: string
  min: number
  max: number
}

export const RANKS: Rank[] = [
  { key: 'newbie', name: 'Newbie', min: 0, max: 1199 },
  { key: 'pupil', name: 'Pupil', min: 1200, max: 1399 },
  { key: 'specialist', name: 'Specialist', min: 1400, max: 1599 },
  { key: 'expert', name: 'Expert', min: 1600, max: 1899 },
  { key: 'cm', name: 'Candidate Master', min: 1900, max: 2099 },
  { key: 'master', name: 'Master', min: 2100, max: 2399 },
  { key: 'gm', name: 'Grandmaster', min: 2400, max: 4000 },
]

export function rankOf(r: number | null | undefined): Rank {
  const v = r ?? 0
  return RANKS.find((k) => v >= k.min && v <= k.max) ?? RANKS[RANKS.length - 1]
}

export function nextRank(r: number | null | undefined): Rank | null {
  const cur = rankOf(r)
  const i = RANKS.indexOf(cur)
  return i + 1 < RANKS.length ? RANKS[i + 1] : null
}

/** CSS colour variable for a rating */
export function rankVar(r: number | null | undefined): string {
  return `var(--rank-${rankOf(r).key})`
}
