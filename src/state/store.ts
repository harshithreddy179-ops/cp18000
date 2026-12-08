import { useSyncExternalStore } from 'react'
import { DEFAULTS } from '../config'
import { addDays, todayISO } from '../lib/dates'

export interface Settings {
  cfHandle: string
  lcUser: string
  startDate: string
  theme: 'system' | 'light' | 'dark'
  showTags: boolean
}

export interface CfContest {
  id: number
  name: string
  t: number // rating update time (unix sec)
  old: number
  nu: number
  rank: number
}

export interface ContestSolves {
  live: string[] // indices accepted during the round
  later: string[] // accepted afterwards (upsolved)
  tried: string[] // attempted, never accepted
}

export interface CfData {
  handle: string
  fetchedAt: number
  rating: number | null
  maxRating: number | null
  solved: Record<string, number> // CF2036C -> first accepted (unix sec)
  meta: Record<string, [number, string[]]> // solved problem -> [rating (0 = unrated), tags]
  attempted: Record<string, number> // tried, never accepted -> last try
  history: CfContest[]
  contests: Record<string, ContestSolves>
  submissions: number
}

export interface LcData {
  user: string
  fetchedAt: number
  counts: Record<string, number>
  solved: Record<string, number> // slug -> accepted (unix sec), accumulated across syncs
}

export interface UpcomingContest {
  id: number
  name: string
  start: number
  dur: number
}

export interface StandingsProblem {
  index: string
  name: string
  rating?: number
}

export interface SyncStatus {
  state: 'idle' | 'running' | 'ok' | 'error'
  message?: string
}

export interface State {
  settings: Settings
  marks: Record<string, string> // problem id or "LC:slug" -> ISO date marked solved by hand
  swaps: Record<string, string> // planned problem id -> replacement id
  read: Record<string, string> // chapter id -> ISO date read
  notes: Record<string, { text: string; at: string }> // problem id -> your one-line key idea
  resolve: Record<string, string> // problem id -> ISO date when it's due for a re-solve
  cf: CfData | null
  lc: LcData | null
  upcoming: { fetchedAt: number; list: UpcomingContest[] } | null
  standings: Record<string, StandingsProblem[]>
  sync: { cf: SyncStatus; lc: SyncStatus; contests: SyncStatus }
}

const KEY = {
  settings: 'cp18.settings',
  marks: 'cp18.marks',
  swaps: 'cp18.swaps',
  read: 'cp18.read',
  notes: 'cp18.notes',
  resolve: 'cp18.resolve',
  cf: 'cp18.cf',
  lc: 'cp18.lc',
  upcoming: 'cp18.upcoming',
  standings: 'cp18.standings',
} as const

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

function save(k: string, v: unknown) {
  try {
    if (v === null || v === undefined) localStorage.removeItem(k)
    else localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* storage full or blocked: progress stays in memory for this visit */
  }
}

const defaultSettings: Settings = {
  cfHandle: DEFAULTS.cfHandle,
  lcUser: DEFAULTS.lcUser,
  startDate: DEFAULTS.startDate,
  theme: 'system',
  showTags: false,
}

let state: State = {
  settings: { ...defaultSettings, ...load<Partial<Settings>>(KEY.settings, {}) },
  marks: load(KEY.marks, {}),
  swaps: load(KEY.swaps, {}),
  read: load(KEY.read, {}),
  notes: load(KEY.notes, {}),
  resolve: load(KEY.resolve, {}),
  cf: load<CfData | null>(KEY.cf, null),
  lc: load<LcData | null>(KEY.lc, null),
  upcoming: load(KEY.upcoming, null),
  standings: load(KEY.standings, {}),
  sync: { cf: { state: 'idle' }, lc: { state: 'idle' }, contests: { state: 'idle' } },
}

const listeners = new Set<() => void>()

function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  for (const k of Object.keys(patch) as (keyof State)[]) {
    if (k in KEY) save(KEY[k as keyof typeof KEY], state[k])
  }
  listeners.forEach((l) => l())
}

function setSync(which: keyof State['sync'], s: SyncStatus) {
  state = { ...state, sync: { ...state.sync, [which]: s } }
  listeners.forEach((l) => l())
}

export function getState(): State {
  return state
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useAppState(): State {
  return useSyncExternalStore(subscribe, getState, getState)
}

// ------------------------------------------------------------------ actions

export function updateSettings(patch: Partial<Settings>) {
  const prev = state.settings
  const next = { ...prev, ...patch }
  const resetCf = patch.cfHandle !== undefined && patch.cfHandle.trim() !== prev.cfHandle
  const resetLc = patch.lcUser !== undefined && patch.lcUser.trim() !== prev.lcUser
  next.cfHandle = next.cfHandle.trim()
  next.lcUser = next.lcUser.trim()
  set({
    settings: next,
    ...(resetCf ? { cf: null } : {}),
    ...(resetLc ? { lc: null } : {}),
  })
  try {
    localStorage.setItem('cp18.theme', next.theme)
  } catch {
    /* ignore */
  }
  applyTheme(next.theme)
}

export function applyTheme(theme: Settings['theme']) {
  const el = document.documentElement
  if (theme === 'system') el.removeAttribute('data-theme')
  else el.setAttribute('data-theme', theme)
}

export function toggleMark(id: string) {
  const marks = { ...state.marks }
  if (marks[id]) delete marks[id]
  else marks[id] = todayISO()
  set({ marks })
}

export function setSwap(orig: string, replacement: string | null) {
  const swaps = { ...state.swaps }
  if (replacement) swaps[orig] = replacement
  else delete swaps[orig]
  set({ swaps })
}

export function setRead(chapter: string, read: boolean) {
  const r = { ...state.read }
  if (read) r[chapter] = todayISO()
  else delete r[chapter]
  set({ read: r })
}

export function setNote(id: string, text: string) {
  const notes = { ...state.notes }
  const t = text.trim()
  if (t) notes[id] = { text: t, at: notes[id]?.at ?? todayISO() }
  else delete notes[id]
  set({ notes })
}

/** Schedule a re-solve in `days` days, or clear it when days is null. */
export function scheduleResolve(id: string, days: number | null) {
  const resolve = { ...state.resolve }
  if (days === null) delete resolve[id]
  else resolve[id] = addDays(todayISO(), days)
  set({ resolve })
}

// ------------------------------------------------------------------ Codeforces

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function cfApi(method: string, params: Record<string, string | number>): Promise<any> {
  const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()
  const urls = [`https://codeforces.com/api/${method}?${q}`, `/api/cf?method=${method}&${q}`]
  let lastErr: unknown = null
  for (const url of urls) {
    try {
      const r = await fetch(url)
      const j = await r.json()
      if (j.status === 'OK') return j.result
      lastErr = new Error(j.comment || `Codeforces answered ${r.status}`)
      if (j.comment && /not found/i.test(j.comment)) break
    } catch (e) {
      lastErr = e
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Could not reach Codeforces')
}

export async function syncCF(force = false) {
  const handle = state.settings.cfHandle
  if (!handle) return
  if (state.sync.cf.state === 'running') return
  if (!force && state.cf && state.cf.handle === handle && Date.now() - state.cf.fetchedAt < 10 * 60e3) return
  setSync('cf', { state: 'running', message: 'Reading your submissions' })
  try {
    const subs = await cfApi('user.status', { handle })
    await sleep(2100)
    setSync('cf', { state: 'running', message: 'Reading your rating history' })
    const hist = await cfApi('user.rating', { handle })

    const solved: Record<string, number> = {}
    const meta: Record<string, [number, string[]]> = {}
    const attempted: Record<string, number> = {}
    const history: CfContest[] = hist.map(
      (h: { contestId: number; contestName: string; ratingUpdateTimeSeconds: number; oldRating: number; newRating: number; rank: number }) => ({
        id: h.contestId,
        name: h.contestName,
        t: h.ratingUpdateTimeSeconds,
        old: h.oldRating,
        nu: h.newRating,
        rank: h.rank,
      }),
    )
    const rated = new Set(history.map((h) => h.id))
    const contests: Record<string, ContestSolves> = {}
    for (const s of subs) {
      const p = s.problem
      if (!p || p.contestId == null || p.contestId >= 100000) continue
      const key = `CF${p.contestId}${p.index}`
      if (s.verdict === 'OK') {
        if (!(key in solved) || s.creationTimeSeconds < solved[key]) solved[key] = s.creationTimeSeconds
        meta[key] = [p.rating ?? 0, p.tags ?? []]
      } else {
        attempted[key] = Math.max(attempted[key] ?? 0, s.creationTimeSeconds)
      }
      if (rated.has(p.contestId)) {
        const c = (contests[p.contestId] ??= { live: [], later: [], tried: [] })
        const live = s.author?.participantType === 'CONTESTANT'
        if (s.verdict === 'OK') {
          if (live) {
            if (!c.live.includes(p.index)) c.live.push(p.index)
          } else if (!c.later.includes(p.index)) c.later.push(p.index)
        } else if (!c.tried.includes(p.index)) c.tried.push(p.index)
      }
    }
    for (const k of Object.keys(solved)) delete attempted[k]
    for (const c of Object.values(contests)) {
      c.later = c.later.filter((i) => !c.live.includes(i))
      c.tried = c.tried.filter((i) => !c.live.includes(i) && !c.later.includes(i))
    }
    const last = history.length ? history[history.length - 1].nu : null
    const max = history.length ? Math.max(...history.map((h) => h.nu)) : null
    set({
      cf: {
        handle,
        fetchedAt: Date.now(),
        rating: last,
        maxRating: max,
        solved,
        meta,
        attempted,
        history,
        contests,
        submissions: subs.length,
      },
    })
    setSync('cf', { state: 'ok' })
  } catch (e) {
    setSync('cf', { state: 'error', message: e instanceof Error ? e.message : 'Sync failed' })
  }
}

export async function loadUpcoming(force = false) {
  if (state.sync.contests.state === 'running') return
  if (!force && state.upcoming && Date.now() - state.upcoming.fetchedAt < 60 * 60e3) return
  setSync('contests', { state: 'running' })
  try {
    const list = await cfApi('contest.list', { gym: 'false' })
    const now = Date.now() / 1000
    const upcoming: UpcomingContest[] = list
      .filter((c: { phase: string; startTimeSeconds?: number }) => c.phase === 'BEFORE' && c.startTimeSeconds && c.startTimeSeconds > now - 3600)
      .map((c: { id: number; name: string; startTimeSeconds: number; durationSeconds: number }) => ({
        id: c.id,
        name: c.name,
        start: c.startTimeSeconds,
        dur: c.durationSeconds,
      }))
      .sort((a: UpcomingContest, b: UpcomingContest) => a.start - b.start)
      .slice(0, 12)
    set({ upcoming: { fetchedAt: Date.now(), list: upcoming } })
    setSync('contests', { state: 'ok' })
  } catch (e) {
    setSync('contests', { state: 'error', message: e instanceof Error ? e.message : 'Could not load contests' })
  }
}

export async function loadStandings(contestId: number): Promise<StandingsProblem[] | null> {
  const k = String(contestId)
  if (state.standings[k]) return state.standings[k]
  try {
    const res = await cfApi('contest.standings', { contestId, from: 1, count: 1 })
    const list: StandingsProblem[] = res.problems.map((p: { index: string; name: string; rating?: number }) => ({
      index: p.index,
      name: p.name,
      rating: p.rating,
    }))
    set({ standings: { ...state.standings, [k]: list } })
    return list
  } catch {
    return null
  }
}

// ------------------------------------------------------------------ LeetCode

export async function syncLC(force = false) {
  const user = state.settings.lcUser
  if (!user) return
  if (state.sync.lc.state === 'running') return
  if (!force && state.lc && state.lc.user === user && Date.now() - state.lc.fetchedAt < 10 * 60e3) return
  setSync('lc', { state: 'running' })
  try {
    const r = await fetch(`/api/lc?u=${encodeURIComponent(user)}`)
    const ct = r.headers.get('content-type') || ''
    if (!ct.includes('json')) throw new Error('LeetCode sync runs on the deployed site only')
    const j = await r.json()
    if (!r.ok) throw new Error(j.error || `LeetCode sync failed (${r.status})`)
    const prev = state.lc && state.lc.user === user ? state.lc.solved : {}
    const solved = { ...prev }
    for (const x of j.recent as { slug: string; ts: number }[]) {
      if (!(x.slug in solved) || x.ts < solved[x.slug]) solved[x.slug] = x.ts
    }
    set({ lc: { user, fetchedAt: Date.now(), counts: j.counts || {}, solved } })
    setSync('lc', { state: 'ok' })
  } catch (e) {
    setSync('lc', { state: 'error', message: e instanceof Error ? e.message : 'LeetCode sync failed' })
  }
}

export function syncAll(force = false) {
  void syncCF(force)
  void syncLC(force)
  void loadUpcoming(force)
}

// ------------------------------------------------------------------ backup

export function exportProgress(): string {
  return JSON.stringify(
    {
      app: 'cp18000',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      marks: state.marks,
      swaps: state.swaps,
      read: state.read,
      notes: state.notes,
      resolve: state.resolve,
      lcSolved: state.lc?.solved ?? {},
    },
    null,
    1,
  )
}

export function importProgress(text: string): string | null {
  try {
    const j = JSON.parse(text)
    if (j.app !== 'cp18000') return 'That file is not a cp18000 backup.'
    const lc = state.lc
    set({
      settings: { ...state.settings, ...(j.settings || {}) },
      marks: { ...state.marks, ...(j.marks || {}) },
      swaps: { ...state.swaps, ...(j.swaps || {}) },
      read: { ...state.read, ...(j.read || {}) },
      notes: { ...state.notes, ...(j.notes || {}) },
      resolve: { ...state.resolve, ...(j.resolve || {}) },
      lc: lc ? { ...lc, solved: { ...(j.lcSolved || {}), ...lc.solved } } : lc,
    })
    applyTheme(state.settings.theme)
    return null
  } catch {
    return 'Could not read that file. Pick the .json file you exported.'
  }
}

export function resetProgress() {
  set({ marks: {}, swaps: {}, read: {}, notes: {}, resolve: {}, cf: null, lc: null, standings: {} })
}

