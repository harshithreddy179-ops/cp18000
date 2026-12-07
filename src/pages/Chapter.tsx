import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CHAPTER_BY_ID, CHAPTERS, loadChapter } from '../book/chapters'
import { WEEKS } from '../data/plan'
import { readingMinutes, renderMarkdown } from '../lib/markdown'
import { setRead, useAppState } from '../state/store'
import { weeksForChapter } from './Book'

export default function Chapter() {
  const { id = '' } = useParams()
  const meta = CHAPTER_BY_ID.get(id)
  const st = useAppState()
  const nav = useNavigate()
  const [src, setSrc] = useState<string | null | undefined>(undefined)
  const [active, setActive] = useState<string>('')
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    setSrc(undefined)
    loadChapter(id).then((s) => alive && setSrc(s))
    return () => {
      alive = false
    }
  }, [id])

  const rendered = useMemo(() => (src ? renderMarkdown(src) : null), [src])

  useEffect(() => {
    const el = body.current
    if (!el || !rendered) return
    // copy buttons
    el.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy-btn')) return
      const b = document.createElement('button')
      b.className = 'copy-btn'
      b.type = 'button'
      b.textContent = 'Copy'
      b.addEventListener('click', () => {
        const code = pre.querySelector('code')?.textContent ?? ''
        navigator.clipboard?.writeText(code).then(
          () => {
            b.textContent = 'Copied'
            setTimeout(() => (b.textContent = 'Copy'), 1400)
          },
          () => (b.textContent = 'Select and copy'),
        )
      })
      pre.appendChild(b)
    })
    // scroll to hash target after render
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
    // active heading tracking
    const hs = Array.from(el.querySelectorAll('h2[id], h3[id]'))
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '0px 0px -70% 0px' },
    )
    hs.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [rendered])

  function onClick(e: React.MouseEvent) {
    const a = (e.target as HTMLElement).closest('a')
    if (!a) return
    const href = a.getAttribute('href') || ''
    if (href.startsWith('/') && !a.target) {
      e.preventDefault()
      nav(href)
    }
  }

  if (!meta) {
    return (
      <div className="page">
        <h1>No such chapter</h1>
        <p className="lede">
          <Link to="/book">Back to the handbook</Link>
        </p>
      </div>
    )
  }

  const i = CHAPTERS.indexOf(meta)
  const prev = CHAPTERS[i - 1]
  const next = CHAPTERS[i + 1]
  const weeks = weeksForChapter(id)
  const isRead = !!st.read[id]

  return (
    <div className="page">
      <div className="chapter-wrap">
        <article>
          <header className="chapter-head">
            <div className="n">Chapter {meta.n}</div>
            <h1 style={{ marginTop: 6 }}>{meta.title}</h1>
            <p className="lede">
              {meta.summary}
              {src ? ` About ${readingMinutes(src)} minutes.` : ''}
            </p>
            {weeks.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                {weeks.map((w) => (
                  <Link key={w} className="chip-link" to={`/plan#w${w}`}>
                    Practice: week {w}, {WEEKS[w - 1].title}
                  </Link>
                ))}
              </div>
            )}
          </header>
          {src === undefined && <p className="muted">Loading chapter</p>}
          {src === null && (
            <div className="note" style={{ maxWidth: 720 }}>
              This chapter is still being written. The plan’s problems for it are ready: open the weeks above and start
              with the Learn problems.
            </div>
          )}
          {rendered && <div className="prose" ref={body} onClick={onClick} dangerouslySetInnerHTML={{ __html: rendered.html }} />}
          <footer className="chapter-foot">
            <button className={`btn ${isRead ? '' : 'primary'}`} onClick={() => setRead(id, !isRead)} disabled={!src}>
              {isRead ? 'Marked as read. Undo' : 'Mark chapter as read'}
            </button>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {prev && (
                <Link className="btn ghost" to={`/book/${prev.id}`}>
                  Previous: {prev.n}. {prev.title}
                </Link>
              )}
              {next && (
                <Link className="btn" to={`/book/${next.id}`}>
                  Next: {next.n}. {next.title}
                </Link>
              )}
            </div>
          </footer>
        </article>
        {rendered && rendered.headings.length > 0 && (
          <nav className="chapter-toc" aria-label="In this chapter">
            <div className="faint" style={{ marginBottom: 8, fontWeight: 600 }}>In this chapter</div>
            {rendered.headings.map((h) => (
              <a key={h.id} href={`#${h.id}`} className={`d${h.depth}${active === h.id ? ' on' : ''}`}>
                {h.text}
              </a>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}
