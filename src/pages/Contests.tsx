import { useEffect, useState } from 'react'
import { fmtDay, fmtDayYear, fmtDuration, fmtTime, relTime, secToISO } from '../lib/dates'
import { loadStandings, loadUpcoming, useAppState, type StandingsProblem } from '../state/store'

function gcal(name: string, start: number, dur: number, id: number) {
  const f = (t: number) => new Date(t * 1000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: name,
    dates: `${f(start)}/${f(start + dur)}`,
    details: `https://codeforces.com/contests/${id}`,
  })
  return `https://calendar.google.com/calendar/render?${p}`
}

const RHYTHM = [
  { name: 'LeetCode Weekly Contest', when: 'Sundays, 8:00 AM IST', url: 'https://leetcode.com/contest/' },
  { name: 'LeetCode Biweekly Contest', when: 'Alternate Saturdays, 8:00 PM IST', url: 'https://leetcode.com/contest/' },
  { name: 'CodeChef Starters', when: 'Wednesdays, 8:00 PM IST', url: 'https://www.codechef.com/contests' },
  { name: 'AtCoder Beginner Contest', when: 'Most Saturdays, 5:30 PM IST', url: 'https://atcoder.jp/contests/' },
]

export default function Contests() {
  const st = useAppState()
  useEffect(() => {
    void loadUpcoming(false)
  }, [])
  const upcoming = (st.upcoming?.list ?? []).filter((c) => c.start > Date.now() / 1000 - 3 * 3600)
  const history = [...(st.cf?.history ?? [])].reverse()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Contests</h1>
          <p className="lede">
            Rating moves only in rated rounds. Aim for two Codeforces rounds a week, and upsolve every problem you could
            have solved before the next one.
          </p>
        </div>
        <button className="btn small" onClick={() => loadUpcoming(true)} disabled={st.sync.contests.state === 'running'}>
          Refresh
        </button>
      </div>

      <section aria-labelledby="up">
        <div className="section-head">
          <h2 id="up">Upcoming on Codeforces</h2>
        </div>
        {st.sync.contests.state === 'error' && <p className="note error">{st.sync.contests.message}</p>}
        {upcoming.length === 0 ? (
          <div className="panel empty">{st.sync.contests.state === 'running' ? 'Loading contests' : 'No upcoming rounds found.'}</div>
        ) : (
          <div className="plist">
            {upcoming.map((c) => (
              <div className="contest-row" key={c.id}>
                <div>
                  <a className="pname" href={`https://codeforces.com/contests/${c.id}`} target="_blank" rel="noreferrer">
                    {c.name}
                  </a>
                  <div className="when">
                    {fmtDay(secToISO(c.start), true)}, {fmtTime(c.start)} for {fmtDuration(c.dur)}, {relTime(c.start)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <a className="btn small" href={`https://codeforces.com/contestRegistration/${c.id}`} target="_blank" rel="noreferrer">
                    Register
                  </a>
                  <a className="btn small ghost" href={gcal(c.name, c.start, c.dur, c.id)} target="_blank" rel="noreferrer">
                    Add to calendar
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="rhythm">
        <div className="section-head">
          <h2 id="rhythm">Weekly rhythm on other sites</h2>
        </div>
        <div className="week-sched">
          {RHYTHM.map((r) => (
            <a key={r.name} className="side-card" href={r.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <h3>{r.name}</h3>
              <span className="muted" style={{ fontSize: 14 }}>{r.when}</span>
            </a>
          ))}
        </div>
        <p className="faint" style={{ fontSize: 13 }}>Times can shift; check the site before the round.</p>
      </section>

      <section className="section" aria-labelledby="upsolve">
        <div className="section-head">
          <h2 id="upsolve">Your rated rounds and upsolving</h2>
          <span className="muted num">{history.length} rounds</span>
        </div>
        <div className="legend" style={{ marginBottom: 12 }}>
          <span><span className="pidx" data-s="live">A</span> solved in the round</span>
          <span><span className="pidx" data-s="later">B</span> upsolved later</span>
          <span><span className="pidx" data-s="tried">C</span> tried, not solved</span>
          <span><span className="pidx">D</span> not attempted</span>
        </div>
        {!st.cf ? (
          <div className="panel empty">Sync with Codeforces to see your rounds.</div>
        ) : history.length === 0 ? (
          <div className="panel empty">No rated rounds yet. Your first one is the most important one: just do it.</div>
        ) : (
          <div className="plist">
            {history.map((h, i) => (
              <RoundRow key={h.id} id={h.id} name={h.name} t={h.t} delta={h.nu - h.old} nu={h.nu} rank={h.rank} autoLoad={i < 4} order={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function RoundRow(props: { id: number; name: string; t: number; delta: number; nu: number; rank: number; autoLoad: boolean; order: number }) {
  const st = useAppState()
  const [probs, setProbs] = useState<StandingsProblem[] | null>(st.standings[String(props.id)] ?? null)
  const [loading, setLoading] = useState(false)
  const solves = st.cf?.contests[String(props.id)]

  useEffect(() => {
    if (!props.autoLoad || probs) return
    let alive = true
    const t = setTimeout(async () => {
      setLoading(true)
      const p = await loadStandings(props.id)
      if (alive) {
        setProbs(p)
        setLoading(false)
      }
    }, 2500 + props.order * 2300)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [props.autoLoad, props.id, props.order, probs])

  const indices = probs?.map((p) => p.index) ?? Array.from(new Set([...(solves?.live ?? []), ...(solves?.later ?? []), ...(solves?.tried ?? [])])).sort()
  const left = probs ? probs.filter((p) => !solves?.live.includes(p.index) && !solves?.later.includes(p.index)) : []

  return (
    <div className="contest-row">
      <div>
        <a className="pname" href={`https://codeforces.com/contest/${props.id}`} target="_blank" rel="noreferrer">
          {props.name}
        </a>
        <div className="when">
          {fmtDayYear(secToISO(props.t))}, rank {props.rank}, rating {props.nu} ({props.delta >= 0 ? '+' : ''}
          {props.delta})
        </div>
        <div className="upsolve">
          {indices.map((ix) => {
            const s = solves?.live.includes(ix) ? 'live' : solves?.later.includes(ix) ? 'later' : solves?.tried.includes(ix) ? 'tried' : 'none'
            const p = probs?.find((x) => x.index === ix)
            return (
              <a
                key={ix}
                className="pidx"
                data-s={s}
                href={`https://codeforces.com/contest/${props.id}/problem/${ix}`}
                target="_blank"
                rel="noreferrer"
                title={`${ix}${p ? `. ${p.name}` : ''}${p?.rating ? ` (${p.rating})` : ''}`}
              >
                {ix}
              </a>
            )
          })}
        </div>
        {probs && left.length > 0 && (
          <div className="faint" style={{ fontSize: 13, marginTop: 6 }}>
            Next to upsolve: {left[0].index}. {left[0].name}
            {left[0].rating ? ` (${left[0].rating})` : ''}
          </div>
        )}
      </div>
      <div>
        {!probs && (
          <button
            className="btn small ghost"
            disabled={loading}
            onClick={async () => {
              setLoading(true)
              setProbs(await loadStandings(props.id))
              setLoading(false)
            }}
          >
            {loading ? 'Loading' : 'Show all problems'}
          </button>
        )}
      </div>
    </div>
  )
}
