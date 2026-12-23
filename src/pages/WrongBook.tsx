import { useEffect, useState } from 'react'
import { go } from '../App'
import { Header } from '../components/ui'
import { db, type CardRow } from '../lib/db'
import { nextDayStart } from '../lib/dates'
import { questionById, type QItem } from '../lib/study'

interface Row { card: CardRow; q: QItem; misses: number }

export default function WrongBook() {
  const [rows, setRows] = useState<Row[] | null>(null)

  useEffect(() => {
    ;(async () => {
      const cards = await db.cards.where('kind').equals('q').toArray()
      const logs = await db.qlog.toArray()
      const misses = new Map<string, number>()
      for (const l of logs) if (!l.ok) misses.set(l.qid, (misses.get(l.qid) ?? 0) + 1)
      const out: Row[] = []
      for (const c of cards) {
        const q = await questionById(c.ref)
        if (q) out.push({ card: c, q, misses: misses.get(c.ref) ?? 0 })
      }
      out.sort((a, b) => a.card.due - b.card.due)
      setRows(out)
    })()
  }, [])

  if (!rows) return <div className="loading">載入中…</div>
  const end = nextDayStart()
  const due = rows.filter((r) => r.card.due < end).length

  return (
    <div>
      <Header title="錯題本" onBack />
      {rows.length === 0 ? (
        <p className="muted center">還沒有錯題。答錯的題目會自動收進來。</p>
      ) : (
        <>
          <div className="btn-row">
            <button className="btn" disabled={due === 0} onClick={() => go('/quiz/wrong')}>
              複習到期的 {due} 題
            </button>
            <button className="btn ghost" onClick={() => go('/quiz/wrong/all')}>全部再做一次</button>
          </div>
          <ul className="list">
            {rows.map((r) => (
              <li key={r.card.id}>
                <div className="q-mini">{r.q.q.replace('-------', '＿＿')}</div>
                <small className="muted">
                  {r.q.label} · 錯 {r.misses} 次 ·{' '}
                  {r.card.due < end ? '今天複習' : `${new Date(r.card.due).toLocaleDateString('zh-TW')} 複習`}
                </small>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
