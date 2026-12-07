import { RANKS, rankOf, nextRank } from '../lib/ranks'

const LO = 1000
const HI = 2000
const pct = (r: number) => `${((Math.min(Math.max(r, LO), HI) - LO) / (HI - LO)) * 100}%`

export default function RatingLadder({ rating, goal, max }: { rating: number | null; goal: number; max?: number | null }) {
  const cur = rating ?? LO
  const rank = rankOf(rating)
  const next = nextRank(rating)
  const segs = RANKS.filter((r) => r.max >= LO && r.min <= HI)
  return (
    <div className="ladder" role="img" aria-label={`Rating ${rating ?? 'unrated'}, ${rank.name}. Goal ${goal}.`}>
      <div className="ladder-marks">
        <div className="ladder-pin" style={{ left: pct(cur) }}>
          <span className="muted">You</span>
          <b>{rating ?? '—'}</b>
        </div>
        <div className="ladder-pin goal" style={{ left: pct(goal) }}>
          <span className="muted">Goal</span>
          <b>{goal}</b>
        </div>
      </div>
      <div className="ladder-track">
        {segs.map((r) => {
          const a = Math.max(r.min, LO)
          const b = Math.min(r.max + 1, HI)
          return (
            <span
              key={r.key}
              title={`${r.name} ${r.min}–${r.max}`}
              style={{
                width: `${((b - a) / (HI - LO)) * 100}%`,
                background: `var(--rank-${r.key})`,
                opacity: cur >= a ? 1 : 0.28,
              }}
            />
          )
        })}
      </div>
      <div className="ladder-labels">
        {segs.map((r) => {
          const a = Math.max(r.min, LO)
          const b = Math.min(r.max + 1, HI)
          return (
            <span key={r.key} style={{ left: pct((a + b) / 2) }}>
              {r.key === 'cm' ? 'CM' : r.name}
            </span>
          )
        })}
      </div>
      <p className="muted" style={{ margin: '10px 0 0', fontSize: 14 }}>
        {rank.name}
        {max && max > cur ? `, peak ${max}` : ''}.{' '}
        {next ? (
          <>
            <b style={{ color: 'var(--ink)' }}>{next.min - cur}</b> to {next.name}, {Math.max(goal - cur, 0)} to the goal.
          </>
        ) : null}
      </p>
    </div>
  )
}
