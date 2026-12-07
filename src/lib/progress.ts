import { DAYS, PHASES, PLAN, WEEKS, type Day, type SlotKind, type Week } from '../data/plan'
import type { State } from '../state/store'
import { addDays, diffDays, isoToSec, secToISO, todayISO } from './dates'

export interface RSlot {
  orig: string
  id: string
  slot: SlotKind
  from?: number
  swap: null | 'auto' | 'manual'
}

export interface RDay {
  d: number
  k: number
  w: number
  type: Day['type']
  date: string
  cp: RSlot[]
  lc: string
  lcOrig: string
  lcSwap: boolean
}

export const lcKey = (slug: string) => `LC:${slug}`

/** When was this problem solved (unix sec), from sync data or a manual mark. */
export function solvedSec(id: string, st: State): number | null {
  if (id.startsWith('LC:')) {
    const slug = id.slice(3)
    const auto = st.lc?.solved[slug]
    if (auto) return auto
  } else if (id.startsWith('CF')) {
    const auto = st.cf?.solved[id]
    if (auto) return auto
  }
  const m = st.marks[id]
  return m ? isoToSec(m) + 43200 : null
}

export function isSolved(id: string, st: State): boolean {
  return solvedSec(id, st) !== null
}

/** solved automatically (synced), not just ticked */
export function isAuto(id: string, st: State): boolean {
  if (id.startsWith('LC:')) return !!st.lc?.solved[id.slice(3)]
  if (id.startsWith('CF')) return !!st.cf?.solved[id]
  return false
}

/**
 * Map every planned slot to the problem you should actually do. A Codeforces
 * problem you had already solved before the plan started is swapped for an
 * unsolved alternate from the same week, so each day is fresh work.
 */
export function resolvePlan(st: State): RDay[] {
  const start = st.settings.startDate
  const startSec = isoToSec(start)
  const pre = (id: string) => {
    if (!id.startsWith('CF')) return false
    const t = st.cf?.solved[id]
    return t !== undefined && t < startSec
  }
  const lcPre = (slug: string) => {
    const t = st.lc?.solved[slug]
    return t !== undefined && t < startSec
  }
  const lcPool = PLAN.lcExtras.filter((s) => !st.lc?.solved[s])
  let lcNext = 0
  const out: RDay[] = []
  for (const w of WEEKS) {
    const daily = new Set(w.days.flatMap((d) => d.cp.map((c) => c.id)))
    const taken = new Set<string>()
    for (const d of w.days) for (const c of d.cp) if (st.swaps[c.id]) taken.add(st.swaps[c.id])
    for (const d of w.days) {
      const cp: RSlot[] = d.cp.map((c) => {
        const manual = st.swaps[c.id]
        if (manual) return { orig: c.id, id: manual, slot: c.slot, from: c.from, swap: 'manual' }
        if (pre(c.id)) {
          const rep =
            w.extras.find((e) => !taken.has(e) && !daily.has(e) && !isSolved(e, st)) ??
            w.extras.find((e) => !taken.has(e) && !daily.has(e) && !pre(e))
          if (rep) {
            taken.add(rep)
            return { orig: c.id, id: rep, slot: c.slot, from: c.from, swap: 'auto' }
          }
        }
        return { orig: c.id, id: c.id, slot: c.slot, from: c.from, swap: null }
      })
      let lc = d.lc
      let lcSwap = false
      if (lcPre(d.lc) && lcNext < lcPool.length) {
        lc = lcPool[lcNext++]
        lcSwap = true
      }
      out.push({ d: d.d, k: d.k, w: w.w, type: d.type, date: addDays(start, d.d - 1), cp, lc, lcOrig: d.lc, lcSwap })
    }
  }
  return out
}

/** Next alternate for a manual swap: an extra from the week nobody is using yet. */
export function nextAlternate(week: Week, rdays: RDay[], st: State, current: string): string | null {
  const inUse = new Set(rdays.filter((r) => r.w === week.w).flatMap((r) => r.cp.map((c) => c.id)))
  const daily = new Set(week.days.flatMap((d) => d.cp.map((c) => c.id)))
  const order = week.extras
  const startAt = Math.max(0, order.indexOf(current) + 1)
  const rotated = [...order.slice(startAt), ...order.slice(0, startAt)]
  return rotated.find((e) => !inUse.has(e) && !daily.has(e) && !isSolved(e, st)) ?? null
}

export function dayIndex(st: State, today = todayISO()): number {
  return diffDays(st.settings.startDate, today) + 1
}

export function daySolved(r: RDay, st: State): number {
  return r.cp.filter((c) => isSolved(c.id, st)).length + (isSolved(lcKey(r.lc), st) ? 1 : 0)
}

export function dayDone(r: RDay, st: State): boolean {
  return daySolved(r, st) === r.cp.length + 1
}

export interface Totals {
  cpDone: number
  cpTotal: number
  lcDone: number
  lcTotal: number
  daysDone: number
}

export function totals(rdays: RDay[], st: State, uptoDay = Infinity): Totals {
  let cpDone = 0
  let cpTotal = 0
  let lcDone = 0
  let lcTotal = 0
  let daysDone = 0
  for (const r of rdays) {
    if (r.d > uptoDay) break
    cpTotal += r.cp.length
    lcTotal += 1
    const c = r.cp.filter((x) => isSolved(x.id, st)).length
    const l = isSolved(lcKey(r.lc), st) ? 1 : 0
    cpDone += c
    lcDone += l
    if (c + l === r.cp.length + 1) daysDone++
  }
  return { cpDone, cpTotal, lcDone, lcTotal, daysDone }
}

export interface BacklogItem {
  day: RDay
  id: string
  kind: 'cp' | 'lc'
  slot?: SlotKind
}

export function backlog(rdays: RDay[], st: State, beforeDay: number): BacklogItem[] {
  const out: BacklogItem[] = []
  for (const r of rdays) {
    if (r.d >= beforeDay) break
    for (const c of r.cp) if (!isSolved(c.id, st)) out.push({ day: r, id: c.id, kind: 'cp', slot: c.slot })
    if (!isSolved(lcKey(r.lc), st)) out.push({ day: r, id: lcKey(r.lc), kind: 'lc' })
  }
  return out
}

/** Problems solved per calendar day (any Codeforces problem, LeetCode syncs, manual ticks). */
export function activity(st: State): Record<string, number> {
  const out: Record<string, number> = {}
  const add = (iso: string) => {
    out[iso] = (out[iso] ?? 0) + 1
  }
  if (st.cf) for (const t of Object.values(st.cf.solved)) add(secToISO(t))
  if (st.lc) for (const t of Object.values(st.lc.solved)) add(secToISO(t))
  for (const [id, iso] of Object.entries(st.marks)) {
    if (id.startsWith('CF') && st.cf?.solved[id]) continue
    if (id.startsWith('LC:') && st.lc?.solved[id.slice(3)]) continue
    add(iso)
  }
  return out
}

export function streak(act: Record<string, number>, today = todayISO()): { current: number; best: number } {
  let cur = 0
  let d = act[today] ? today : addDays(today, -1)
  while (act[d]) {
    cur++
    d = addDays(d, -1)
  }
  const days = Object.keys(act).sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const x of days) {
    run = prev && diffDays(prev, x) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = x
  }
  return { current: cur, best: Math.max(best, cur) }
}

export function weekOfIndex(dayIdx: number): number {
  const d = DAYS[Math.min(Math.max(dayIdx, 1), DAYS.length) - 1]
  return WEEKS.find((w) => w.days.includes(d))!.w
}

/** Planned rating trajectory: start rating at day 1, each phase goal at its last day. */
export function plannedCurve(startRating: number): { day: number; rating: number }[] {
  const pts = [{ day: 1, rating: startRating }]
  const ends: Record<number, number> = {}
  for (const w of WEEKS) ends[w.phase] = w.days[w.days.length - 1].d
  for (const p of PHASES) pts.push({ day: ends[p.id], rating: Math.max(p.goal, startRating) })
  return pts
}
