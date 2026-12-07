export default function TagBars({ items }: { items: { tag: string; n: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.n))
  return (
    <div role="list" aria-label="Solved problems by tag">
      {items.map((it) => (
        <div className="hbar" role="listitem" key={it.tag} title={`${it.tag}: ${it.n}`}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.tag}</span>
          <span className="track">
            <i style={{ width: `${(it.n / max) * 100}%` }} />
          </span>
          <span className="v">{it.n}</span>
        </div>
      ))}
    </div>
  )
}
