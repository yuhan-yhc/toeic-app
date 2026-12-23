/** A study day runs 04:00 → 04:00 local time, so a late-night session counts for that evening. */
const DAY_START_HOUR = 4

export function dayKey(d: Date = new Date()): string {
  const t = new Date(d.getTime() - DAY_START_HOUR * 3600_000)
  const m = String(t.getMonth() + 1).padStart(2, '0')
  const day = String(t.getDate()).padStart(2, '0')
  return `${t.getFullYear()}-${m}-${day}`
}

/** Timestamp of the next 04:00 after `d`. Cards due before this are "due today". */
export function nextDayStart(d: Date = new Date()): number {
  const t = new Date(d)
  t.setHours(DAY_START_HOUR, 0, 0, 0)
  if (t.getTime() <= d.getTime()) t.setDate(t.getDate() + 1)
  return t.getTime()
}

export function prevDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const t = new Date(y, m - 1, d - 1, 12)
  return dayKey(new Date(t.getTime() + DAY_START_HOUR * 3600_000))
}

/** Consecutive study days ending today (or yesterday if today has no activity yet). */
export function streak(activeDays: Set<string>, today: string): number {
  let k = activeDays.has(today) ? today : prevDayKey(today)
  let n = 0
  while (activeDays.has(k)) {
    n++
    k = prevDayKey(k)
  }
  return n
}

export function formatInterval(ms: number): string {
  const min = ms / 60_000
  if (min < 60) return `${Math.max(1, Math.round(min))} 分`
  const h = min / 60
  if (h < 24) return `${Math.round(h)} 小時`
  const days = h / 24
  if (days < 30) return `${Math.round(days)} 天`
  if (days < 365) return `${Math.round(days / 30)} 個月`
  return `${(days / 365).toFixed(1)} 年`
}
