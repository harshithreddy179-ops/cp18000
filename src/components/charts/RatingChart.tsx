import { useMemo, useRef, useState } from 'react'
import { useWidth } from '../../lib/useWidth'
import type { CfContest } from '../../state/store'
import { RANKS } from '../../lib/ranks'
import { addDays, fmtDayYear, isoToSec, secToISO, todayISO } from '../../lib/dates'

interface Props {
  history: CfContest[]
  startDate: string
  plan: { day: number; rating: number }[]
  goal: number
}

const M = { l: 44, r: 12, t: 14, b: 28 }

export default function RatingChart({ history, startDate, plan, goal }: Props) {
  const ref = useRef<SVGSVGElement>(null)
  const [box, W] = useWidth<HTMLDivElement>(800)
  const H = Math.round(Math.min(340, Math.max(240, W * 0.42)))
  const [hover, setHover] = useState<number | null>(null)

  const planPts = useMemo(
    () => plan.map((p) => ({ t: isoToSec(addDays(startDate, p.day - 1)), r: p.rating })),
    [plan, startDate],
  )
  const end = planPts[planPts.length - 1].t
  const t0 = Math.min(history.length ? history[0].t : planPts[0].t, planPts[0].t) - 86400 * 7
  const t1 = Math.max(end, history.length ? history[history.length - 1].t : 0) + 86400 * 7
  const allR = [...history.map((h) => h.nu), ...planPts.map((p) => p.r), goal]
  const r0 = Math.floor((Math.min(...allR, 1000) - 100) / 100) * 100
  const r1 = Math.ceil((Math.max(...allR, 2000) + 50) / 100) * 100

  const x = (t: number) => M.l + ((t - t0) / (t1 - t0)) * (W - M.l - M.r)
  const y = (r: number) => M.t + (1 - (r - r0) / (r1 - r0)) * (H - M.t - M.b)

  const ticksR: number[] = []
  for (let r = Math.ceil(r0 / 200) * 200; r <= r1; r += 200) ticksR.push(r)
  const ticksT: number[] = []
  {
    const d = new Date(t0 * 1000)
    d.setDate(1)
    d.setMonth(d.getMonth() + 1)
    while (d.getTime() / 1000 < t1) {
      ticksT.push(Math.floor(d.getTime() / 1000))
      d.setMonth(d.getMonth() + 2)
    }
  }
  const monthLabel = (t: number) => {
    const d = new Date(t * 1000)
    return d.toLocaleString('en', { month: 'short' }) + (d.getMonth() === 0 ? ` ${d.getFullYear()}` : '')
  }

  const line = history.map((h, i) => `${i ? 'L' : 'M'}${x(h.t).toFixed(1)},${y(h.nu).toFixed(1)}`).join('')
  const planLine = planPts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.r).toFixed(1)}`).join('')
  const now = isoToSec(todayISO())

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!history.length || !ref.current) return
    const b = ref.current.getBoundingClientRect()
    const px = ((e.clientX - b.left) / b.width) * W
    let best = 0
    let bd = Infinity
    history.forEach((h, i) => {
      const d = Math.abs(x(h.t) - px)
      if (d < bd) {
        bd = d
        best = i
      }
    })
    setHover(bd < 60 ? best : null)
  }

  const h = hover !== null ? history[hover] : null

  return (
    <div className="chart" ref={box}>
      <div className="legend" style={{ marginBottom: 8 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
          <svg width="22" height="10" aria-hidden><line x1="1" y1="5" x2="21" y2="5" stroke="var(--ink)" strokeWidth="2" /><circle cx="11" cy="5" r="3.5" fill="var(--ink)" /></svg>
          Your rating
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
          <svg width="22" height="10" aria-hidden><line x1="1" y1="5" x2="21" y2="5" stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="4 3" /></svg>
          Plan
        </span>
      </div>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Rating history with ${history.length} rated contests and the planned path to ${goal}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {RANKS.filter((k) => k.max >= r0 && k.min < r1).map((k) => {
          const a = Math.max(k.min, r0)
          const b = Math.min(k.max + 1, r1)
          const hgt = y(a) - y(b)
          return (
            <g key={k.key}>
              <rect x={M.l} width={W - M.l - M.r} y={y(b)} height={hgt} fill={`var(--rank-${k.key})`} opacity={0.11} />
              {hgt >= 16 && W >= 520 && (
                <text x={W - M.r - 6} y={y(a) - 5} fontSize="11" textAnchor="end" fill="var(--ink-3)">
                  {k.key === 'cm' ? 'Candidate Master' : k.name}
                </text>
              )}
            </g>
          )
        })}
        <g className="axis">
          {ticksR.map((r) => (
            <text key={r} x={M.l - 8} y={y(r) + 4} textAnchor="end">{r}</text>
          ))}
          {ticksT.map((t) => (
            <text key={t} x={x(t)} y={H - 8} textAnchor="middle">{monthLabel(t)}</text>
          ))}
        </g>
        <line x1={M.l} x2={W - M.r} y1={y(goal)} y2={y(goal)} stroke="var(--rank-expert)" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={M.l + 6} y={y(goal) - 6} fontSize="12" fontWeight="700" fill="var(--rank-expert)">Goal {goal}</text>
        {now > t0 && now < t1 && (
          <g>
            <line x1={x(now)} x2={x(now)} y1={M.t} y2={H - M.b} stroke="var(--ink-3)" strokeWidth="1" strokeDasharray="2 3" />
            <text x={x(now) + 4} y={M.t + 10} fontSize="11" fill="var(--ink-2)">Today</text>
          </g>
        )}
        <path d={planLine} fill="none" stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="5 4" />
        {planPts.slice(1).map((p) => (
          <circle key={p.t} cx={x(p.t)} cy={y(p.r)} r="4" fill="var(--surface)" stroke="var(--ink-3)" strokeWidth="2" />
        ))}
        {history.length > 0 && <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />}
        {history.map((c, i) => (
          <circle key={c.id} cx={x(c.t)} cy={y(c.nu)} r={hover === i ? 6 : 4} fill="var(--ink)" stroke="var(--surface)" strokeWidth="2" />
        ))}
        {h && <line x1={x(h.t)} x2={x(h.t)} y1={M.t} y2={H - M.b} stroke="var(--ink-2)" strokeWidth="1" />}
      </svg>
      {h && (
        <div
          className="tip"
          style={{
            left: `${(x(h.t) / W) * 100}%`,
            top: `${(y(h.nu) / H) * 100}%`,
            transform: `translate(${x(h.t) > W * 0.6 ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
          }}
        >
          <div className="muted" style={{ fontSize: 12 }}>{fmtDayYear(secToISO(h.t))}</div>
          <div style={{ fontWeight: 650, margin: '2px 0 4px' }}>{h.name}</div>
          <div>
            <b className="num">{h.nu}</b>{' '}
            <span className="num muted">({h.nu - h.old >= 0 ? '+' : ''}{h.nu - h.old}), rank {h.rank}</span>
          </div>
        </div>
      )}
    </div>
  )
}
