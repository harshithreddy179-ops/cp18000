import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProblemRow from '../components/ProblemRow'
import RatingLadder from '../components/RatingLadder'
import { DEFAULTS } from '../config'
import { CHAPTER_BY_ID } from '../book/chapters'
import { phaseOf, TOTAL_DAYS, WEEKS, weekRatingRange, type Week } from '../data/plan'
import { fmtDay, fmtDayYear, fmtTime, relTime, secToISO, todayISO } from '../lib/dates'
import {
  activity,
  backlog,
  dayDone,
  dayIndex,
  daySolved,
  lcKey,
  nextAlternate,
  plannedCurve,
  resolvePlan,
  streak,
  totals,
  type RDay,
  type RSlot,
} from '../lib/progress'
import { setSwap, useAppState } from '../state/store'

export function usePlan() {
  const st = useAppState()
  const rdays = useMemo(() => resolvePlan(st), [st.cf, st.lc, st.marks, st.swaps, st.settings.startDate]) // eslint-disable-line react-hooks/exhaustive-deps
  return { st, rdays }
}

export default function Today() {
  const { st, rdays } = usePlan()
  const [swapMsg, setSwapMsg] = useState<string | null>(null)
  const idx = dayIndex(st)
  const cur = Math.min(Math.max(idx, 1), TOTAL_DAYS)
  const rd = rdays[cur - 1]
  const week = WEEKS[rd.w - 1]
  const phase = phaseOf(week)
  const solvedToday = daySolved(rd, st)
  const upto = totals(rdays, st, Math.min(Math.max(idx, 0), TOTAL_DAYS))
  const all = totals(rdays, st)
  const bl = backlog(rdays, st, cur)
  const act = useMemo(() => activity(st), [st])
  const sk = streak(act)
  const rating = st.cf?.rating ?? (st.cf ? null : DEFAULTS.startRating)
  const weekDays = rdays.filter((r) => r.w === week.w)
  const todayIso = todayISO()
  const resolveDue = Object.entries(st.resolve)
    .filter(([, d]) => d <= todayIso)
    .map(([id]) => id)
  const [rlo, rhi] = weekRatingRange(week)
  const expected = (() => {
    const pts = plannedCurve(DEFAULTS.startRating)
    const d = Math.min(Math.max(idx, 1), TOTAL_DAYS)
    for (let i = 1; i < pts.length; i++)
      if (d <= pts[i].day) {
        const a = pts[i - 1]
        const b = pts[i]
        return Math.round(a.rating + ((b.rating - a.rating) * (d - a.day)) / Math.max(1, b.day - a.day))
      }
    return DEFAULTS.goalRating
  })()

  function doSwap(w: Week, c: RSlot) {
    const rep = nextAlternate(w, rdays, st, c.id)
    if (rep) {
      setSwap(c.orig, rep)
      setSwapMsg(null)
    } else setSwapMsg('No unsolved alternates left in this week’s pool.')
  }

  return (
    <div className="page">
      <div className="today-grid">
        <div>
          <div className="day-kicker">
            <span className="wk">Week {week.w} of 52</span>
            <span>{fmtDay(rd.date, true)}</span>
            <span>{phase.name}</span>
          </div>
          <h1 className="display">
            {idx < 1 ? 'Day 1' : idx > TOTAL_DAYS ? 'Year complete' : `Day ${cur}`}
            <span style={{ display: 'block', fontSize: '0.52em', fontStretch: '100%', fontWeight: 700, marginTop: 10, letterSpacing: '-0.01em' }}>
              {week.title}
            </span>
          </h1>
          {idx < 1 && (
            <p className="lede">
              The plan starts on {fmtDayYear(st.settings.startDate)}. This is your first day. Change the start date in{' '}
              <Link to="/settings">Settings</Link>.
            </p>
          )}
          {idx > TOTAL_DAYS && (
            <p className="lede">All 365 days are behind you. Keep doing contests, and pick extras from the weak tags in Stats.</p>
          )}
          <p className="lede">{week.focus}</p>

          <RatingLadder rating={rating} goal={DEFAULTS.goalRating} max={st.cf?.maxRating} />
          <p className="faint" style={{ margin: '4px 0 0', fontSize: 13 }}>
            The plan expects about {expected} around now and {phase.goal} by the end of week {phase.weeks[1]}.
          </p>

          <section className="section" aria-labelledby="today-problems">
            <div className="section-head">
              <h2 id="today-problems">Today’s problems</h2>
              <span className="muted num">{solvedToday} of 4 done</span>
            </div>
            <div className="plist">
              {rd.cp.map((c) => (
                <ProblemRow
                  key={c.orig}
                  id={c.id}
                  slot={c.slot}
                  swap={c.swap}
                  orig={c.orig}
                  fromWeek={c.from}
                  onSwap={() => doSwap(week, c)}
                  onUndoSwap={() => setSwap(c.orig, null)}
                />
              ))}
              <ProblemRow id={lcKey(rd.lc)} swap={rd.lcSwap ? 'auto' : null} orig={lcKey(rd.lcOrig)} />
            </div>
            {swapMsg && <p className="note" style={{ marginTop: 10 }}>{swapMsg}</p>}
            <p className="faint" style={{ fontSize: 13, margin: '10px 2px 0' }}>
              Codeforces and LeetCode problems tick themselves when you sync. Tick CSES and AtCoder problems yourself.
              Hover a label (Learn, Core, Stretch) to see how long to spend.
            </p>
          </section>

          <section className="section" aria-labelledby="read-week">
            <div className="section-head">
              <h2 id="read-week">Read this week</h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {week.chapters.map((id) => {
                const c = CHAPTER_BY_ID.get(id)
                return (
                  <Link key={id} to={`/book/${id}`} className="chip-link" data-read={!!st.read[id]}>
                    {c ? `${c.n}. ${c.title}` : id}
                  </Link>
                )
              })}
            </div>
          </section>

          {resolveDue.length > 0 && (
            <section className="section" aria-labelledby="resolve">
              <div className="section-head">
                <h2 id="resolve">Re-solve today</h2>
                <Link to="/notebook" className="muted" style={{ fontSize: 14 }}>
                  {resolveDue.length} due, open notebook
                </Link>
              </div>
              <div className="plist">
                {resolveDue.slice(0, 4).map((id) => (
                  <ProblemRow key={id} id={id} compact />
                ))}
              </div>
            </section>
          )}

          {bl.length > 0 && (
            <section className="section" aria-labelledby="backlog">
              <div className="section-head">
                <h2 id="backlog">Backlog</h2>
                <span className="muted num">{bl.length} unsolved from earlier days</span>
              </div>
              <div className="plist">
                {bl.slice(0, 6).map((b) => (
                  <ProblemRow key={`${b.day.d}-${b.id}`} id={b.id} slot={b.slot} compact dayLabel={`Day ${b.day.d}`} />
                ))}
              </div>
              {bl.length > 6 && (
                <p style={{ margin: '10px 2px 0' }}>
                  <Link to={`/plan#w${bl[0].day.w}`}>See all {bl.length} in the plan</Link>
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="stack" aria-label="Progress">
          <div className="side-card kv">
            <div>
              <b className="num">{sk.current}</b>
              <span>
                day streak{sk.best > sk.current ? `, best ${sk.best}` : ''}
              </span>
            </div>
            <div>
              <b className="num">{all.cpDone + all.lcDone}</b>
              <span>of {all.cpTotal + all.lcTotal} plan problems solved</span>
            </div>
            <div>
              <b className="num">{upto.daysDone}</b>
              <span>
                of {Math.max(Math.min(idx, TOTAL_DAYS), 0)} {Math.min(idx, TOTAL_DAYS) === 1 ? 'day' : 'days'} fully done
              </span>
            </div>
          </div>

          <div className="side-card">
            <h3>This week</h3>
            <WeekStrip days={weekDays} cur={cur} />
            <p className="muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
              Codeforces problems rated {rlo} to {rhi}. <Link to={`/plan#w${week.w}`}>Open week {week.w}</Link>
            </p>
          </div>

          <NextContests />

          <div className="side-card">
            <h3>Phase {phase.id}: {phase.name}</h3>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>{phase.summary}</p>
            <p style={{ margin: '10px 0 0', fontSize: 14 }}>
              Target by week {phase.weeks[1]}: <b className="num">{phase.goal}</b>
            </p>
          </div>

          {(st.sync.cf.state === 'error' || st.sync.lc.state === 'error') && (
            <div className="note error" role="status">
              {st.sync.cf.state === 'error' && <div>Codeforces: {st.sync.cf.message}</div>}
              {st.sync.lc.state === 'error' && <div>LeetCode: {st.sync.lc.message}</div>}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

function WeekStrip({ days, cur }: { days: RDay[]; cur: number }) {
  const st = useAppState()
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${days.length}, 1fr)`, gap: 6 }}>
      {days.map((d) => {
        const n = daySolved(d, st)
        const done = dayDone(d, st)
        return (
          <div key={d.d} title={`Day ${d.d}, ${fmtDay(d.date, true)}: ${n} of 4`} style={{ textAlign: 'center', fontSize: 12 }}>
            <div
              style={{
                height: 34,
                borderRadius: 7,
                background: done ? 'var(--ink)' : 'var(--surface-2)',
                color: done ? 'var(--surface)' : 'var(--ink-2)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                outline: d.d === cur ? '2px solid var(--accent)' : 'none',
                outlineOffset: 2,
              }}
              className="num"
            >
              {n}
            </div>
            <div className="faint" style={{ marginTop: 4 }}>{fmtDay(d.date, true).slice(0, 2)}</div>
          </div>
        )
      })}
    </div>
  )
}

function NextContests() {
  const st = useAppState()
  const list = (st.upcoming?.list ?? []).filter((c) => c.start > Date.now() / 1000 - 3 * 3600).slice(0, 3)
  return (
    <div className="side-card">
      <h3>Next Codeforces rounds</h3>
      {list.length === 0 ? (
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {st.sync.contests.state === 'running' ? 'Loading contests' : 'No upcoming rounds loaded yet.'}
        </p>
      ) : (
        <ul className="clist">
          {list.map((c) => (
            <li key={c.id}>
              <a href={`https://codeforces.com/contests/${c.id}`} target="_blank" rel="noreferrer">
                {c.name}
              </a>
              <small>
                {fmtDay(secToISO(c.start), true)} at {fmtTime(c.start)}, {relTime(c.start)}
              </small>
            </li>
          ))}
        </ul>
      )}
      <p style={{ margin: '12px 0 0', fontSize: 14 }}>
        <Link to="/contests">All contests and upsolving</Link>
      </p>
    </div>
  )
}
