// Vercel function: public LeetCode stats + the last 20 accepted submissions.
// The tracker calls /api/lc?u=<username> and merges new accepted slugs into
// your progress, so sync at least every ~20 accepted problems.
export default async function handler(req, res) {
  const user = String(req.query.u || '').trim()
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(user)) {
    res.status(400).json({ error: 'Pass ?u=<leetcode username>' })
    return
  }
  const query = `query cp18($u: String!, $limit: Int!) {
    matchedUser(username: $u) {
      username
      profile { ranking }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
    }
    recentAcSubmissionList(username: $u, limit: $limit) { titleSlug timestamp }
  }`
  try {
    const r = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        referer: `https://leetcode.com/u/${user}/`,
        'user-agent': 'Mozilla/5.0 (cp18000 progress tracker)',
      },
      body: JSON.stringify({ query, variables: { u: user, limit: 20 } }),
    })
    if (!r.ok) {
      res.status(502).json({ error: `LeetCode answered ${r.status}` })
      return
    }
    const j = await r.json()
    const mu = j && j.data && j.data.matchedUser
    if (!mu) {
      res.status(404).json({ error: `No LeetCode user named ${user}` })
      return
    }
    const counts = {}
    for (const x of mu.submitStatsGlobal.acSubmissionNum) counts[x.difficulty] = x.count
    const recent = (j.data.recentAcSubmissionList || []).map((x) => ({
      slug: x.titleSlug,
      ts: Number(x.timestamp),
    }))
    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600')
    res.status(200).json({ user, counts, ranking: mu.profile ? mu.profile.ranking : null, recent })
  } catch (e) {
    res.status(502).json({ error: 'Could not reach LeetCode' })
  }
}
