import { useState } from 'react'
import { RANKS } from '../../lib/ranks'
import { useWidth } from '../../lib/useWidth'

const H = 220
const M = { l: 36, r: 8, t: 10, b: 34 }

export default function Histogram({ counts }: { counts: Record<number, number> }) {
  const [hover, setHover] = useState<number | null>(null)
  const [box, W] = useWidth<HTMLDivElement>(480)
  const keys = Object.keys(counts).map(Number)
  const lo = Math.min(800, ...keys)
  const hi = Math.max(2000, ...keys)
  const bins: number[] = []
  for (let r = lo; r <= hi; r += 100) bins.push(r)
  const max = Math.max(1, ...bins.map((b) => counts[b] ?? 0))
  const step = Math.ceil(max / 4 / 5) * 5 || 1
  const yTicks: number[] = []
  for (let v = 0; v <= max; v += step) yTicks.push(v)
  const bw = (W - M.l - M.r) / bins.length
  const top = yTicks[yTicks.length - 1] < max ? max : yTicks[yTicks.length - 1]
  const yy = (v: number) => M.t + (1 - v / top) * (H - M.t - M.b)

  return (
    <div className="chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Solved problems by difficulty rating" onPointerLeave={() => setHover(null)}>
        <g className="grid">
          {yTicks.map((v) => (
            <line key={v} x1={M.l} x2={W - M.r} y1={yy(v)} y2={yy(v)} />
          ))}
        </g>
        <g className="axis">
          {yTicks.map((v) => (
            <text key={v} x={M.l - 6} y={yy(v) + 4} textAnchor="end">{v}</text>
          ))}
          {bins.map((b, i) =>
            b % (bw < 22 ? 400 : 200) === 0 ? (
              <text key={b} x={M.l + i * bw + bw / 2} y={H - 8} textAnchor="middle">{b}</text>
            ) : null,
          )}
        </g>
        {bins.map((b, i) => {
          const k = RANKS.find((r) => b >= r.min && b <= r.max)!
          return <rect key={`s${b}`} x={M.l + i * bw} y={H - M.b + 4} width={bw} height={4} fill={`var(--rank-${k.key})`} />
        })}
        {bins.map((b, i) => {
          const v = counts[b] ?? 0
          const h = yy(0) - yy(v)
          const x0 = M.l + i * bw + 1
          const w = bw - 2
          const r = Math.min(4, h, w / 2)
          const d = v
            ? `M${x0},${yy(0)}V${yy(v) + r}Q${x0},${yy(v)} ${x0 + r},${yy(v)}H${x0 + w - r}Q${x0 + w},${yy(v)} ${x0 + w},${yy(v) + r}V${yy(0)}Z`
            : ''
          return (
            <g key={b} onPointerEnter={() => setHover(i)}>
              <rect x={M.l + i * bw} y={M.t} width={bw} height={H - M.t - M.b} fill="transparent" />
              {v > 0 && <path d={d} fill="var(--rank-expert)" opacity={hover === null || hover === i ? 1 : 0.55} />}
            </g>
          )
        })}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: `${((M.l + hover * bw + bw / 2) / W) * 100}%`, top: `${(yy(counts[bins[hover]] ?? 0) / H) * 100}%`, transform: 'translate(-50%, calc(-100% - 10px))' }}>
          <b className="num">{counts[bins[hover]] ?? 0}</b> solved at <span className="num">{bins[hover]}</span>
        </div>
      )}
    </div>
  )
}
