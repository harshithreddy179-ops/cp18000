// Vercel function: Codeforces API proxy, used only if the browser cannot call
// codeforces.com/api directly. Only read-only public methods are allowed.
const ALLOWED = new Set([
  'user.info', 'user.rating', 'user.status',
  'contest.list', 'contest.standings', 'problemset.problems',
])

export default async function handler(req, res) {
  const method = String(req.query.method || '')
  if (!ALLOWED.has(method)) {
    res.status(400).json({ status: 'FAILED', comment: `Method ${method || '(none)'} is not allowed` })
    return
  }
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(req.query)) {
    if (k !== 'method') params.set(k, String(Array.isArray(v) ? v[0] : v))
  }
  try {
    const r = await fetch(`https://codeforces.com/api/${method}?${params}`, {
      headers: { 'user-agent': 'cp18000 progress tracker' },
    })
    const text = await r.text()
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.setHeader(
      'Cache-Control',
      method === 'problemset.problems' ? 's-maxage=86400' : 's-maxage=60, stale-while-revalidate=300',
    )
    res.status(r.status).send(text)
  } catch (e) {
    res.status(502).json({ status: 'FAILED', comment: 'Could not reach Codeforces' })
  }
}
