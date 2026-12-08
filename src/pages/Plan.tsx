import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { IconChevron } from '../components/Icons'
import ProblemRow from '../components/ProblemRow'
import { CHAPTER_BY_ID } from '../book/chapters'
import { PHASES, TOTAL_DAYS, WEEKS, weekRatingRange, type Week } from '../data/plan'
import { fmtDay } from '../lib/dates'
import { dayIndex, isSolved, lcKey, nextAlternate, totals, type RDay } from '../lib/progress'
import { rankVar } from '../lib/ranks'
import { setSwap } from '../state/store'
import { usePlan } from './Today'

export default function Plan() {
  const { st, rdays } = usePlan()
  const loc = useLocation()
  const idx = dayIndex(st)
  const curWeek = rdays[Math.min(Math.max(idx, 1), TOTAL_DAYS) - 1].w
  const [open, setOpen] = useState<Set<number>>(() => new Set([curWeek]))
  const [hideSolved, setHideSolved] = useState(false)

  useEffect(() => {
    const m = /^#w(\d+)$/.exec(loc.hash)
    if (m) {
      const w = Number(m[1])
      setOpen((o) => new Set(o).add(w))
      requestAnimationFrame(() => document.getElementById(`w${w}`)?.scrollIntoView({ block: 'start' }))
    }
  }, [loc.hash])

  const byWeek = useMemo(() => {
    const m = new Map<number, RDay[]>()
    for (const r of rdays) m.set(r.w, [...(m.get(r.w) ?? []), r])
    return m
  }, [rdays])

  const all = totals(rdays, st)

  function toggle(w: number) {
    setOpen((o) => {
      const n = new Set(o)
      if (n.has(w)) n.delete(w)
      else n.add(w)
      return n
    })
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>The plan</h1>
          <p className="lede">
            52 weeks, 365 days. Every day: three competitive programming problems and one LeetCode problem.
            {' '}{all.cpDone + all.lcDone} of {all.cpTotal + all.lcTotal} done.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <label className="toggle">
            <input type="checkbox" checked={hideSolved} onChange={(e) => setHideSolved(e.target.checked)} />
            Hide solved problems
          </label>
          <a className="btn small" href={`#w${curWeek}`}>
            Go to week {curWeek}
          </a>
        </div>
      </div>

      {PHASES.map((p) => {
        const weeks = WEEKS.filter((w) => w.phase === p.id)
        return (
          <section className="phase" key={p.id} style={{ ['--phase-color' as string]: rankVar(p.goal) }} aria-labelledby={`phase-${p.id}`}>
            <div className="phase-head">
              <div>
                <h2 id={`phase-${p.id}`}>
                  Phase {p.id}: {p.name}
                </h2>
                <p>{p.summary}</p>
              </div>
              <div className="phase-goal">
                <b>{p.goal}</b>
                by week {p.weeks[1]}
              </div>
            </div>
            {weeks.map((w) => (
              <WeekRow
                key={w.w}
                week={w}
                days={byWeek.get(w.w) ?? []}
                open={open.has(w.w)}
                current={w.w === curWeek}
                onToggle={() => toggle(w.w)}
                hideSolved={hideSolved}
              />
            ))}
          </section>
        )
      })}
    </div>
  )
}

function WeekRow({
  week,
  days,
  open,
  current,
  onToggle,
  hideSolved,
}: {
  week: Week
  days: RDay[]
  open: boolean
  current: boolean
  onToggle: () => void
  hideSolved: boolean
}) {
  const { st, rdays } = usePlan()
  const [msg, setMsg] = useState<string | null>(null)
  const done = days.reduce((a, d) => a + d.cp.filter((c) => isSolved(c.id, st)).length + (isSolved(lcKey(d.lc), st) ? 1 : 0), 0)
  const total = days.length * 4
  const first = days[0]?.date
  const last = days[days.length - 1]?.date

  return (
    <div className={`week${current ? ' current' : ''}`} id={`w${week.w}`} data-open={open}>
      <button className="week-head" onClick={onToggle} aria-expanded={open} aria-controls={`wb${week.w}`}>
        <span className="week-no">W{week.w}</span>
        <span>
          <span className="week-title">{week.title}</span>
          <span className="week-sub">
            {first && last ? `${fmtDay(first)} to ${fmtDay(last)}` : ''}
            {current ? ', this week' : ''}
          </span>
        </span>
        <span className="week-prog">
          <span>
            {done} of {total}
          </span>
          <span className="bar">
            <i style={{ width: `${(done / total) * 100}%` }} />
          </span>
        </span>
        <IconChevron className="chev" />
      </button>
      {open && (
        <div className="week-body" id={`wb${week.w}`}>
          <p className="week-focus">{week.focus}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {week.chapters.map((id) => {
              const c = CHAPTER_BY_ID.get(id)
              return (
                <Link key={id} to={`/book/${id}`} className="chip-link" data-read={!!st.read[id]}>
                  {c ? `${c.n}. ${c.title}` : id}
                </Link>
              )
            })}
            <span className="muted" style={{ fontSize: 13 }}>
              Codeforces problems rated {weekRatingRange(week)[0]} to {weekRatingRange(week)[1]}
            </span>
          </div>
          {msg && <p className="note">{msg}</p>}
          {days.map((d) => {
            const cps = d.cp.filter((c) => !hideSolved || !isSolved(c.id, st))
            const showLc = !hideSolved || !isSolved(lcKey(d.lc), st)
            if (!cps.length && !showLc) return null
            return (
              <div className="day-block" key={d.d}>
                <h3>
                  Day {d.d}
                  <small>
                    {fmtDay(d.date, true)}
                    {d.type === 'review' ? ', review day' : d.type === 'checkpoint' ? ', checkpoint' : ''}
                    {d.d === dayIndex(st) ? ', today' : ''}
                  </small>
                </h3>
                <div className="plist">
                  {cps.map((c) => (
                    <ProblemRow
                      key={c.orig}
                      id={c.id}
                      slot={c.slot}
                      swap={c.swap}
                      orig={c.orig}
                      fromWeek={c.from}
                      compact
                      onSwap={() => {
                        const rep = nextAlternate(week, rdays, st, c.id)
                        if (rep) {
                          setSwap(c.orig, rep)
                          setMsg(null)
                        } else setMsg('No unsolved alternates left in this week’s pool.')
                      }}
                      onUndoSwap={() => setSwap(c.orig, null)}
                    />
                  ))}
                  {showLc && <ProblemRow id={lcKey(d.lc)} compact swap={d.lcSwap ? 'auto' : null} orig={lcKey(d.lcOrig)} />}
                </div>
              </div>
            )
          })}
          <Extras week={week} />
        </div>
      )}
    </div>
  )
}

function Extras({ week }: { week: Week }) {
  const { st, rdays } = usePlan()
  const [show, setShow] = useState(false)
  const inUse = new Set(rdays.filter((r) => r.w === week.w).flatMap((r) => r.cp.map((c) => c.id)))
  const extras = week.extras.filter((e) => !inUse.has(e))
  if (!extras.length) return null
  const solved = extras.filter((e) => isSolved(e, st)).length
  return (
    <div className="day-block">
      <h3>
        Extra practice
        <small>
          {extras.length} more on this week’s topic{solved ? `, ${solved} solved` : ''}. Also the pool for swaps.
        </small>
      </h3>
      {show ? (
        <div className="plist">
          {extras.map((e) => (
            <ProblemRow key={e} id={e} compact />
          ))}
        </div>
      ) : (
        <button className="btn small" onClick={() => setShow(true)}>
          Show {extras.length} extra problems
        </button>
      )}
    </div>
  )
}
