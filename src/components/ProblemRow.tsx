import type { ReactNode } from 'react'
import { lcProblem, lcUrl, problem, SLOT_HINT, SLOT_LABEL, SOURCE_LABEL, shortId, type SlotKind } from '../data/plan'
import { rankVar } from '../lib/ranks'
import { isAuto, isSolved } from '../lib/progress'
import { toggleMark, useAppState } from '../state/store'
import { IconCheck, IconSwap } from './Icons'

interface Props {
  id: string // plan problem id, or "LC:slug"
  slot?: SlotKind
  swap?: null | 'auto' | 'manual'
  orig?: string
  fromWeek?: number
  compact?: boolean
  onSwap?: () => void
  onUndoSwap?: () => void
  dayLabel?: string
}

export default function ProblemRow({ id, slot, swap, orig, fromWeek, compact, onSwap, onUndoSwap, dayLabel }: Props) {
  const st = useAppState()
  const isLc = id.startsWith('LC:')
  const solved = isSolved(id, st)
  const auto = isAuto(id, st)

  let name = id
  let url = '#'
  let source = ''
  let ratingEl: ReactNode = null
  let tags: string[] = []
  if (isLc) {
    const slug = id.slice(3)
    const q = lcProblem(slug)
    name = q?.t ?? slug
    url = lcUrl(slug)
    source = SOURCE_LABEL.lc
    if (q) ratingEl = <span className={`rating diff-${q.d}`}>{q.d}</span>
    if (q) tags = [q.p]
  } else {
    const p = problem(id)
    if (p) {
      name = p.n
      url = p.u
      source = SOURCE_LABEL[p.s]
      if (p.r) ratingEl = <span className="rating num" style={{ ['--dot' as string]: rankVar(p.r) }}>{p.r}</span>
      tags = p.t ?? []
    }
  }

  const sourceLabel = isLc ? source : `${source} ${shortId(id)}`
  const checkTitle = auto
    ? `Solved on ${isLc ? 'LeetCode' : 'Codeforces'} (synced)`
    : solved
      ? 'Marked solved. Click to undo.'
      : 'Mark solved'

  return (
    <div className={`prow${compact ? ' compact' : ''}${solved ? ' done' : ''}`}>
      <button
        className="check"
        role="checkbox"
        aria-checked={solved}
        data-auto={auto}
        title={checkTitle}
        aria-label={`${checkTitle}: ${name}`}
        onClick={() => {
          if (!auto) toggleMark(id)
        }}
      >
        <IconCheck />
      </button>
      <div className="pmain">
        <a className="pname" href={url} target="_blank" rel="noreferrer">
          {name}
        </a>
        <div className="pmeta">
          {dayLabel && <span className="slot">{dayLabel}</span>}
          {slot && (
            <span className="slot" title={SLOT_HINT[slot]}>
              {SLOT_LABEL[slot]}
              {slot === 'review' && fromWeek ? `, from week ${fromWeek}` : ''}
            </span>
          )}
          <span className="src">{sourceLabel}</span>
          {ratingEl}
          {st.settings.showTags && tags.map((t) => <span className="tag" key={t}>{t}</span>)}
          {swap === 'auto' && orig && (
            <span className="swapped" title={`You solved ${shortId(orig)} before the plan started`}>
              replaces {shortId(orig)} (already solved)
            </span>
          )}
          {swap === 'manual' && orig && <span className="swapped">swapped from {shortId(orig)}</span>}
        </div>
      </div>
      <div className="pactions">
        {swap === 'manual' && onUndoSwap && (
          <button className="btn small ghost" onClick={onUndoSwap} title="Go back to the original problem">
            Undo swap
          </button>
        )}
        {onSwap && !solved && !isLc && (
          <button className="btn small ghost" onClick={onSwap} title="Replace with another problem from this week's pool" aria-label={`Swap ${name}`}>
            <IconSwap />
          </button>
        )}
      </div>
    </div>
  )
}

