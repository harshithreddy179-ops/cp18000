import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { DEFAULTS } from '../config'
import { relTime } from '../lib/dates'
import { nextRank } from '../lib/ranks'
import { syncAll, useAppState } from '../state/store'
import { IconBook, IconFlag, IconGear, IconList, IconMore, IconNote, IconPlan, IconStats, IconSync, IconToday } from './Icons'

const NAV = [
  { to: '/', label: 'Today', icon: IconToday, end: true },
  { to: '/plan', label: 'Plan', icon: IconPlan },
  { to: '/book', label: 'Handbook', icon: IconBook },
  { to: '/problems', label: 'Problems', icon: IconList },
  { to: '/contests', label: 'Contests', icon: IconFlag },
  { to: '/stats', label: 'Stats', icon: IconStats },
  { to: '/notebook', label: 'Notebook', icon: IconNote },
  { to: '/settings', label: 'Settings', icon: IconGear },
]

const TABS = [
  { to: '/', label: 'Today', icon: IconToday, end: true },
  { to: '/plan', label: 'Plan', icon: IconPlan },
  { to: '/book', label: 'Book', icon: IconBook },
  { to: '/contests', label: 'Contests', icon: IconFlag },
  { to: '/more', label: 'More', icon: IconMore },
]

function SyncLine() {
  const st = useAppState()
  const s = st.sync.cf.state === 'running' || st.sync.lc.state === 'running' ? 'running' : st.sync.cf.state === 'error' ? 'error' : st.cf ? 'ok' : 'idle'
  const label =
    s === 'running'
      ? st.sync.cf.message || 'Syncing'
      : s === 'error'
        ? 'Codeforces sync failed'
        : st.cf
          ? `Synced ${relTime(st.cf.fetchedAt / 1000)}`
          : 'Not synced yet'
  return (
    <div className="sync-line">
      <span className="sync-dot" data-s={s} />
      <span>{label}</span>
    </div>
  )
}

export default function Layout() {
  const st = useAppState()
  const loc = useLocation()
  const rating = st.cf?.rating ?? DEFAULTS.startRating
  const chase = nextRank(rating)

  useEffect(() => {
    syncAll(false)
    const t = setInterval(() => syncAll(false), 10 * 60e3)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', `var(--rank-${chase ? chase.key : 'expert'})`)
  }, [chase])

  useEffect(() => {
    if (!loc.hash) window.scrollTo(0, 0)
  }, [loc.pathname, loc.hash])

  const running = st.sync.cf.state === 'running' || st.sync.lc.state === 'running'

  return (
    <div className="app">
      <aside className="side">
        <NavLink to="/" className="wordmark" aria-label="1800, home">
          <b>1800</b>
          <span>{st.settings.cfHandle || 'your'}’s CP year</span>
        </NavLink>
        <nav className="nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <SyncLine />
          <button className="btn small" onClick={() => syncAll(true)} disabled={running}>
            <IconSync /> {running ? 'Syncing' : 'Sync now'}
          </button>
        </div>
      </aside>

      <header className="topbar">
        <NavLink to="/" className="wordmark" aria-label="1800, home">
          <b>1800</b>
        </NavLink>
        <button className="btn small ghost" onClick={() => syncAll(true)} disabled={running} aria-label="Sync now">
          <IconSync /> {running ? 'Syncing' : 'Sync'}
        </button>
      </header>

      <main className="main" id="main">
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Main">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
