import { useRef, useState } from 'react'
import { DEFAULTS } from '../config'
import { exportProgress, importProgress, resetProgress, syncAll, updateSettings, useAppState } from '../state/store'

export default function Settings() {
  const st = useAppState()
  const s = st.settings
  const [cf, setCf] = useState(s.cfHandle)
  const [lc, setLc] = useState(s.lcUser)
  const [start, setStart] = useState(s.startDate)
  const [msg, setMsg] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)

  function save(e: React.FormEvent) {
    e.preventDefault()
    updateSettings({ cfHandle: cf, lcUser: lc, startDate: start || DEFAULTS.startDate })
    setMsg('Saved. Syncing with the new details.')
    syncAll(true)
  }

  function download() {
    const blob = new Blob([exportProgress()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `cp18000-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="lede">Stored in this browser. Codeforces and LeetCode progress re-syncs on any device; ticks and swaps move with a backup file.</p>
        </div>
      </div>

      <form className="panel panel-pad stack" onSubmit={save}>
        <div className="field">
          <label htmlFor="cf">Codeforces handle</label>
          <input id="cf" className="input" value={cf} onChange={(e) => setCf(e.target.value)} autoComplete="off" spellCheck={false} />
        </div>
        <div className="field">
          <label htmlFor="lc">LeetCode username</label>
          <input id="lc" className="input" value={lc} onChange={(e) => setLc(e.target.value)} autoComplete="off" spellCheck={false} />
          <span className="hint">LeetCode only shares your last 20 accepted problems, so sync at least every 20 solves.</span>
        </div>
        <div className="field">
          <label htmlFor="start">Plan start date</label>
          <input id="start" type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
          <span className="hint">Day 1 of the plan. Moving it shifts every day; your solved problems stay solved.</span>
        </div>
        <div>
          <button className="btn primary" type="submit">
            Save and sync
          </button>
        </div>
        {msg && <p className="note" role="status" style={{ margin: 0 }}>{msg}</p>}
      </form>

      <section className="section panel panel-pad stack" aria-labelledby="display">
        <h2 id="display">Display</h2>
        <div className="seg" role="group" aria-label="Theme">
          {(['system', 'light', 'dark'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={s.theme === t} onClick={() => updateSettings({ theme: t })}>
              {t === 'system' ? 'Match device' : t === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={s.showTags} onChange={(e) => updateSettings({ showTags: e.target.checked })} />
          Show problem tags. Off by default: tags give away the idea, and finding it is the skill you are training.
        </label>
      </section>

      <section className="section panel panel-pad stack" aria-labelledby="backup">
        <h2 id="backup">Backup</h2>
        <p className="muted" style={{ margin: 0 }}>
          Download your ticks, swaps and read chapters, then load the file on another device.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={download}>
            Download backup
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            Load backup
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const err = importProgress(await f.text())
              setMsg(err ?? 'Backup loaded.')
              e.target.value = ''
            }}
          />
        </div>
      </section>

      <section className="section panel panel-pad stack" aria-labelledby="danger">
        <h2 id="danger">Start over</h2>
        <p className="muted" style={{ margin: 0 }}>
          Clears ticks, swaps, read chapters and synced data in this browser. Your Codeforces and LeetCode accounts are not
          touched.
        </p>
        <div>
          <button
            className="btn"
            onClick={() => {
              if (confirm('Clear all progress stored in this browser?')) {
                resetProgress()
                setMsg('Progress cleared.')
              }
            }}
          >
            Clear progress in this browser
          </button>
        </div>
      </section>
    </div>
  )
}
