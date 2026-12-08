import { useState } from 'react'
import ProblemRow from '../components/ProblemRow'
import { lcProblem, problem } from '../data/plan'
import { fmtDayYear, todayISO } from '../lib/dates'
import { scheduleResolve, useAppState } from '../state/store'

export default function Notebook() {
  const st = useAppState()
  const [q, setQ] = useState('')
  const today = todayISO()
  const nameOf = (id: string) => (id.startsWith('LC:') ? lcProblem(id.slice(3))?.t ?? id : problem(id)?.n ?? id)

  const due = Object.entries(st.resolve)
    .filter(([, d]) => d <= today)
    .sort((a, b) => a[1].localeCompare(b[1]))
  const later = Object.entries(st.resolve)
    .filter(([, d]) => d > today)
    .sort((a, b) => a[1].localeCompare(b[1]))
  const notes = Object.entries(st.notes)
    .filter(([id, n]) => !q.trim() || `${nameOf(id)} ${id} ${n.text}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b[1].at.localeCompare(a[1].at))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Notebook</h1>
          <p className="lede">
            Your one-line key ideas and your re-solve list. Read the notes before a contest; re-solve every problem you
            needed help with, from scratch, a week later. Add both with the pencil and repeat buttons on any problem.
          </p>
        </div>
      </div>

      <section aria-labelledby="due">
        <div className="section-head">
          <h2 id="due">Re-solve now</h2>
          <span className="muted num">{due.length}</span>
        </div>
        {due.length === 0 ? (
          <div className="panel empty">Nothing due. When a problem needs help, press its repeat button to re-solve it in 7 days.</div>
        ) : (
          <div className="plist">
            {due.map(([id]) => (
              <div key={id} style={{ position: 'relative' }}>
                <ProblemRow id={id} compact />
                <div style={{ padding: '0 16px 12px 58px' }}>
                  <button className="btn small" onClick={() => scheduleResolve(id, null)}>
                    Re-solved it
                  </button>{' '}
                  <button className="btn small ghost" onClick={() => scheduleResolve(id, 7)}>
                    Still shaky: again in 7 days
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {later.length > 0 && (
          <p className="muted" style={{ fontSize: 14 }}>
            {later.length} more scheduled, next on {fmtDayYear(later[0][1])}.
          </p>
        )}
      </section>

      <section className="section" aria-labelledby="notes">
        <div className="section-head">
          <h2 id="notes">Key ideas</h2>
          <span className="muted num">{Object.keys(st.notes).length} notes</span>
        </div>
        <div className="filters">
          <input className="input" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
        </div>
        {notes.length === 0 ? (
          <div className="panel empty">
            {Object.keys(st.notes).length ? 'No notes match.' : 'No notes yet. After each problem, write the key idea in one line with the pencil button.'}
          </div>
        ) : (
          <div className="plist">
            {notes.map(([id, n]) => (
              <ProblemRow key={id} id={id} compact dayLabel={fmtDayYear(n.at)} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
