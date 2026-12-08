import { useMemo } from 'react'
import Heatmap from '../components/charts/Heatmap'
import Histogram from '../components/charts/Histogram'
import RatingChart from '../components/charts/RatingChart'
import TagBars from '../components/charts/TagBars'
import { DEFAULTS } from '../config'
import { CHAPTERS } from '../book/chapters'
import { TOTAL_DAYS } from '../data/plan'
import { activity, plannedCurve, streak, totals } from '../lib/progress'
import { rankOf } from '../lib/ranks'
import { usePlan } from './Today'

const CORE_TAGS = [
  'greedy', 'math', 'implementation', 'constructive algorithms', 'brute force', 'dp', 'sortings',
  'binary search', 'number theory', 'strings', 'data structures', 'two pointers', 'bitmasks',
  'graphs', 'dfs and similar', 'trees', 'combinatorics', 'dsu', 'shortest paths', 'games',
]

export default function Stats() {
  const { st, rdays } = usePlan()
  const act = useMemo(() => activity(st), [st])
  const sk = streak(act)
  const all = totals(rdays, st)
  const cf = st.cf
  const startRating = DEFAULTS.startRating

  const byRating = useMemo(() => {
    const m: Record<number, number> = {}
    if (cf) for (const [r] of Object.values(cf.meta)) if (r) m[r] = (m[r] ?? 0) + 1
    return m
  }, [cf])

  const tags = useMemo(() => {
    const m: Record<string, number> = {}
    if (cf) for (const [, t] of Object.values(cf.meta)) for (const x of t) m[x] = (m[x] ?? 0) + 1
    return m
  }, [cf])

  const topTags = Object.entries(tags)
    .filter(([t]) => t !== '*special')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16)
    .map(([tag, n]) => ({ tag, n }))
  const weak = CORE_TAGS.map((t) => ({ tag: t, n: tags[t] ?? 0 }))
    .sort((a, b) => a.n - b.n)
    .slice(0, 5)

  const solvedTotal = cf ? Object.keys(cf.solved).length : 0
  const avg = (() => {
    const rs = cf ? Object.values(cf.meta).map(([r]) => r).filter(Boolean) : []
    const recent = cf
      ? Object.entries(cf.solved)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 30)
          .map(([k]) => cf.meta[k]?.[0])
          .filter(Boolean)
      : []
    return {
      all: rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length) : null,
      recent: recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : null,
    }
  })()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Stats</h1>
          <p className="lede">
            Your Codeforces numbers against the plan. The dashed line is where the plan expects you to be; the solid line is
            where you are.
          </p>
        </div>
      </div>

      <div className="stat-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <div className="stat">
          <b>{cf?.rating ?? '—'}</b>
          <span>
            <span className="rating" style={{ ['--dot' as string]: `var(--rank-${rankOf(cf?.rating ?? startRating).key})`, fontWeight: 500, color: 'inherit' }}>
              {rankOf(cf?.rating ?? startRating).name}
            </span>
            {cf?.maxRating ? `, peak ${cf.maxRating}` : ''}
          </span>
        </div>
        <div className="stat">
          <b>{cf?.history.length ?? 0}</b>
          <span>rated rounds</span>
        </div>
        <div className="stat">
          <b>{solvedTotal}</b>
          <span>Codeforces problems solved</span>
        </div>
        <div className="stat">
          <b>{avg.recent ?? '—'}</b>
          <span>average rating of your last 30 solves</span>
        </div>
        <div className="stat">
          <b>{sk.current}</b>
          <span>day streak, best {sk.best}</span>
        </div>
      </div>

      <section className="section panel panel-pad" aria-labelledby="rating">
        <div className="section-head">
          <h2 id="rating">Rating against the plan</h2>
        </div>
        <RatingChart history={cf?.history ?? []} startDate={st.settings.startDate} plan={plannedCurve(startRating)} goal={DEFAULTS.goalRating} />
      </section>

      <section className="section panel panel-pad" aria-labelledby="act">
        <div className="section-head">
          <h2 id="act">Plan year activity</h2>
          <span className="muted num" style={{ fontSize: 14 }}>
            {all.cpDone} of {all.cpTotal} CP, {all.lcDone} of {all.lcTotal} LeetCode, {CHAPTERS.filter((c) => st.read[c.id]).length} of {CHAPTERS.length} chapters
          </span>
        </div>
        <Heatmap activity={act} from={st.settings.startDate} days={TOTAL_DAYS} />
      </section>

      <div className="two-col section">
        <section className="panel panel-pad" aria-labelledby="hist">
          <div className="section-head">
            <h2 id="hist">Solved by difficulty</h2>
          </div>
          {cf ? <Histogram counts={byRating} /> : <p className="muted">Sync with Codeforces to see this.</p>}
          {avg.all && (
            <p className="muted" style={{ fontSize: 13, margin: '8px 0 0' }}>
              Average rating of everything you solved: {avg.all}. Keep most practice 100 to 300 above your rating.
            </p>
          )}
        </section>
        <section className="panel panel-pad" aria-labelledby="tags">
          <div className="section-head">
            <h2 id="tags">Solved by tag</h2>
          </div>
          {cf ? <TagBars items={topTags} /> : <p className="muted">Sync with Codeforces to see this.</p>}
          {cf && (
            <p className="muted" style={{ fontSize: 13, margin: '12px 0 0' }}>
              Least practised core tags: {weak.map((w) => `${w.tag} (${w.n})`).join(', ')}. Pick extras from these on review
              days.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
