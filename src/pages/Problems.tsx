import { useMemo, useState } from 'react'
import ProblemRow from '../components/ProblemRow'
import { ALL_TAGS, lcProblem, PHASES, problem } from '../data/plan'
import { isSolved, lcKey } from '../lib/progress'
import { usePlan } from './Today'

const PAGE = 50

export default function Problems() {
  const { st, rdays } = usePlan()
  const [src, setSrc] = useState('all')
  const [status, setStatus] = useState('all')
  const [phase, setPhase] = useState('all')
  const [tag, setTag] = useState('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)

  const rows = useMemo(() => {
    const phaseOfWeek = (w: number) => PHASES.find((p) => w >= p.weeks[0] && w <= p.weeks[1])!.id
    const out: { id: string; day: number; w: number; phase: number }[] = []
    for (const r of rdays) {
      const ph = phaseOfWeek(r.w)
      for (const c of r.cp) out.push({ id: c.id, day: r.d, w: r.w, phase: ph })
      out.push({ id: lcKey(r.lc), day: r.d, w: r.w, phase: ph })
    }
    return out
  }, [rdays])

  const filtered = rows.filter((r) => {
    const isLc = r.id.startsWith('LC:')
    const p = isLc ? undefined : problem(r.id)
    if (src !== 'all') {
      if (src === 'lc' ? !isLc : isLc || p?.s !== src) return false
    }
    if (status !== 'all' && (status === 'solved') !== isSolved(r.id, st)) return false
    if (phase !== 'all' && String(r.phase) !== phase) return false
    if (tag !== 'all') {
      if (isLc || !(p?.t ?? []).includes(tag)) return false
    }
    if (q.trim()) {
      const name = isLc ? lcProblem(r.id.slice(3))?.t ?? '' : p?.n ?? ''
      const hay = `${name} ${r.id}`.toLowerCase()
      if (!hay.includes(q.trim().toLowerCase())) return false
    }
    return true
  })
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const pg = Math.min(page, pages - 1)
  const shown = filtered.slice(pg * PAGE, pg * PAGE + PAGE)
  const solved = filtered.filter((r) => isSolved(r.id, st)).length

  const reset = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    fn(e.target.value)
    setPage(0)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>All problems</h1>
          <p className="lede">
            Every problem in the plan, filterable. {filtered.length} shown, {solved} solved.
          </p>
        </div>
      </div>
      <div className="filters" role="search">
        <input className="input" placeholder="Search name or ID" value={q} onChange={reset(setQ)} aria-label="Search problems" />
        <select className="select" value={src} onChange={reset(setSrc)} aria-label="Source">
          <option value="all">All sources</option>
          <option value="cf">Codeforces</option>
          <option value="cses">CSES</option>
          <option value="ac">AtCoder</option>
          <option value="lc">LeetCode</option>
        </select>
        <select className="select" value={status} onChange={reset(setStatus)} aria-label="Status">
          <option value="all">Solved and unsolved</option>
          <option value="unsolved">Unsolved</option>
          <option value="solved">Solved</option>
        </select>
        <select className="select" value={phase} onChange={reset(setPhase)} aria-label="Phase">
          <option value="all">All phases</option>
          {PHASES.map((p) => (
            <option key={p.id} value={p.id}>
              Phase {p.id}: {p.name}
            </option>
          ))}
        </select>
        <select className="select" value={tag} onChange={reset(setTag)} aria-label="Codeforces tag">
          <option value="all">Any tag</option>
          {ALL_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      {shown.length === 0 ? (
        <div className="panel empty">No problems match these filters.</div>
      ) : (
        <div className="plist">
          {shown.map((r) => (
            <ProblemRow key={`${r.day}-${r.id}`} id={r.id} compact dayLabel={`Day ${r.day}`} />
          ))}
        </div>
      )}
      <div className="pager">
        <span className="num">
          Page {pg + 1} of {pages}
        </span>
        <span style={{ display: 'flex', gap: 8 }}>
          <button className="btn small" disabled={pg === 0} onClick={() => setPage(pg - 1)}>
            Previous
          </button>
          <button className="btn small" disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)}>
            Next
          </button>
        </span>
      </div>
    </div>
  )
}
