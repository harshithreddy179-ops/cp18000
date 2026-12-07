import { addDays, diffDays, fmtDayYear, parseISO, todayISO } from '../../lib/dates'

const level = (n: number) => (n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4)

export default function Heatmap({ activity, from, days }: { activity: Record<string, number>; from: string; days: number }) {
  // Monday-first columns
  const wd = (parseISO(from).getDay() + 6) % 7
  const first = addDays(from, -wd)
  const total = Math.ceil((wd + days) / 7) * 7
  const today = todayISO()
  const cells = []
  for (let i = 0; i < total; i++) {
    const d = addDays(first, i)
    const inRange = diffDays(from, d) >= 0 && diffDays(from, d) < days
    const n = activity[d] ?? 0
    const future = diffDays(today, d) > 0
    cells.push(
      <i
        key={d}
        data-l={future ? 0 : level(n)}
        data-out={!inRange}
        title={inRange ? `${fmtDayYear(d)}: ${n} solved` : undefined}
        aria-label={inRange ? `${fmtDayYear(d)}: ${n} solved` : undefined}
        style={future && inRange ? { opacity: 0.45 } : undefined}
      />,
    )
  }
  return (
    <div>
      <div className="heat" role="img" aria-label="Problems solved per day">
        {cells}
      </div>
      <div className="heat-legend">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} style={{ background: `var(--heat-${l})` }} />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}
