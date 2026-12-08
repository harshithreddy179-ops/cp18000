import { Link } from 'react-router-dom'
import { CHAPTERS, hasChapterText, PARTS } from '../book/chapters'
import { WEEKS } from '../data/plan'
import { useAppState } from '../state/store'

export function weeksForChapter(id: string): number[] {
  return WEEKS.filter((w) => w.chapters.includes(id)).map((w) => w.w)
}

export default function Book() {
  const st = useAppState()
  const read = CHAPTERS.filter((c) => st.read[c.id]).length
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>The handbook</h1>
          <p className="lede">
            Everything from C++ basics to the 1800-level toolkit, in the order you meet it in the plan. Each week tells you
            which chapters to read. {read} of {CHAPTERS.length} read.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link className="btn primary" to="/book/00-start-here">
            Start reading
          </Link>
          <a className="btn" href="/handbook.pdf" download="1800-handbook.pdf">
            Download PDF (159 pages)
          </a>
        </div>
      </div>
      {PARTS.map((part) => (
        <section className="toc-part" key={part} aria-label={part}>
          <h2>{part}</h2>
          {CHAPTERS.filter((c) => c.part === part).map((c) => {
            const ws = weeksForChapter(c.id)
            const ready = hasChapterText(c.id)
            return (
              <Link key={c.id} to={`/book/${c.id}`} className="toc-item" data-read={!!st.read[c.id]}>
                <span className="toc-n num">{c.n}</span>
                <span>
                  <span className="toc-title">{c.title}</span>
                  <span className="toc-sum">{c.summary}</span>
                </span>
                <span className="toc-meta">
                  {!ready ? 'coming soon' : st.read[c.id] ? 'read' : ws.length ? `week ${ws.slice(0, 3).join(', ')}` : ''}
                </span>
              </Link>
            )
          })}
        </section>
      ))}
    </div>
  )
}
