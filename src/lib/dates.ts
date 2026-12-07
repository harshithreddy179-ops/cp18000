const pad = (n: number) => String(n).padStart(2, '0')

export function iso(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayISO(): string {
  return iso(new Date())
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

function utcDay(s: string): number {
  const [y, m, d] = s.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}

/** whole days from a to b (b - a) */
export function diffDays(a: string, b: string): number {
  return utcDay(b) - utcDay(a)
}

export function addDays(s: string, n: number): string {
  const d = parseISO(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}

export function secToISO(sec: number): string {
  return iso(new Date(sec * 1000))
}

/** local midnight of an ISO date, as unix seconds */
export function isoToSec(s: string): number {
  return Math.floor(parseISO(s).getTime() / 1000)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function fmtDay(s: string, withWeekday = false): string {
  const d = parseISO(s)
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`
  return withWeekday ? `${WEEKDAYS[d.getDay()]} ${base}` : base
}

export function fmtDayYear(s: string): string {
  const d = parseISO(s)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtTime(sec: number): string {
  const d = new Date(sec * 1000)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fmtDuration(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  return m ? `${h}h ${m}m` : `${h}h`
}

export function relTime(sec: number, now = Date.now() / 1000): string {
  const d = sec - now
  const a = Math.abs(d)
  let s: string
  if (a < 90) s = 'a minute'
  else if (a < 3600) s = `${Math.round(a / 60)} min`
  else if (a < 86400 * 1.5) s = `${Math.round(a / 3600)} h`
  else s = `${Math.round(a / 86400)} days`
  return d >= 0 ? `in ${s}` : `${s} ago`
}

export function monthShort(s: string): string {
  return MONTHS[parseISO(s).getMonth()]
}
