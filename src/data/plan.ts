import raw from './plan.json'

export type SlotKind = 'learn' | 'warm' | 'core' | 'stretch' | 'mixed' | 'review' | 'drill'
export interface CpRef { id: string; slot: SlotKind; from?: number }
export interface Day {
  d: number
  k: number
  type: 'topic' | 'review' | 'checkpoint' | 'drill'
  cp: CpRef[]
  lc: string
}
export interface Week {
  w: number
  phase: number
  title: string
  focus: string
  kind: 'topic' | 'checkpoint' | 'drill'
  chapters: string[]
  band: [number, number]
  tags: string[]
  lc: string[]
  days: Day[]
  extras: string[]
}
export interface Phase { id: number; name: string; weeks: [number, number]; goal: number; summary: string }
export interface Problem { s: 'cf' | 'cses' | 'ac'; n: string; r?: number; t?: string[]; u: string }
export interface LcProblem { t: string; d: 'Easy' | 'Medium' | 'Hard'; p: string; nc: boolean; b75: boolean }
export interface Plan {
  meta: { seed: number; days: number; sources: string[] }
  phases: Phase[]
  weeks: Week[]
  problems: Record<string, Problem>
  leetcode: Record<string, LcProblem>
  lcExtras: string[]
}

export const PLAN = raw as unknown as Plan
export const WEEKS = PLAN.weeks
export const PHASES = PLAN.phases
export const DAYS: Day[] = WEEKS.flatMap((w) => w.days)
export const TOTAL_DAYS = DAYS.length

const dayToWeek = new Map<number, Week>()
for (const w of WEEKS) for (const d of w.days) dayToWeek.set(d.d, w)

export function weekOfDay(d: number): Week {
  return dayToWeek.get(Math.min(Math.max(d, 1), TOTAL_DAYS))!
}

export function phaseOf(w: Week): Phase {
  return PHASES.find((p) => p.id === w.phase)!
}

export function problem(id: string): Problem | undefined {
  return PLAN.problems[id]
}

export function lcProblem(slug: string): LcProblem | undefined {
  return PLAN.leetcode[slug]
}

export function lcUrl(slug: string): string {
  return `https://leetcode.com/problems/${slug}/`
}

export const SLOT_LABEL: Record<SlotKind, string> = {
  learn: 'Learn',
  warm: 'Warm-up',
  core: 'Core',
  stretch: 'Stretch',
  mixed: 'Mixed',
  review: 'Review',
  drill: 'Drill',
}

export const SLOT_HINT: Record<SlotKind, string> = {
  learn: 'A classic that teaches this week’s technique. Read the chapter first.',
  warm: 'On-topic and a little below your level: aim for 20 minutes.',
  core: 'On-topic at your training level: give it 45 honest minutes.',
  stretch: 'On-topic and hard for you right now. Struggle, then read the editorial.',
  mixed: 'Off-topic Div 2 style thinking problem. No hints from the week’s topic.',
  review: 'A topic from an earlier week, so it doesn’t fade.',
  drill: 'Contest-style practice. Time yourself.',
}

export const SOURCE_LABEL: Record<Problem['s'] | 'lc', string> = {
  cf: 'Codeforces',
  cses: 'CSES',
  ac: 'AtCoder',
  lc: 'LeetCode',
}

/** "CF2036C" -> "2036C" */
export function shortId(id: string): string {
  if (id.startsWith('CF')) return id.slice(2)
  if (id.startsWith('CSES')) return id.slice(4)
  if (id.startsWith('AC')) return id.slice(2).replace('_', ' ').toUpperCase()
  if (id.startsWith('LC:')) return PLAN.leetcode[id.slice(3)]?.t ?? id.slice(3)
  return id
}

/** min and max Codeforces rating among a week's daily problems */
export function weekRatingRange(w: Week): [number, number] {
  const rs = w.days.flatMap((d) => d.cp.map((c) => PLAN.problems[c.id]?.r).filter((r): r is number => !!r))
  return rs.length ? [Math.min(...rs), Math.max(...rs)] : w.band
}

export const ALL_TAGS: string[] = Array.from(
  new Set(Object.values(PLAN.problems).flatMap((p) => p.t ?? [])),
).sort()
