import { useEffect, useState } from 'react'
import { go } from '../App'
import { Header } from '../components/ui'
import { db, type CardRow } from '../lib/db'
import { nextDayStart } from '../lib/dates'
import { questionById, type QItem } from '../lib/study'
import { PART34, PASSAGES, part2Queue, setProgress } from '../lib/practice'

interface SetRow { id: string; title: string; href: string; part: number; due: number; missed: number }

interface Row { card: CardRow; q: QItem; misses: number }

export default function WrongBook() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [p2Due, setP2Due] = useState(0)
  const [sets, setSets] = useState<SetRow[]>([])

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
      setP2Due((await part2Queue(999, 'wrong')).length)
      const prog = await setProgress([...PART34, ...PASSAGES])
      const list: SetRow[] = []
      for (const s of PART34) {
        const p = prog.get(s.id)!
        if (p.missed) list.push({ id: s.id, title: s.title, href: `/listen/set/${s.id}`, part: s.part, due: p.due, missed: p.missed })
      }
      for (const s of PASSAGES) {
        const p = prog.get(s.id)!
        if (p.missed) list.push({ id: s.id, title: s.title, href: `/read/${s.id}`, part: s.part, due: p.due, missed: p.missed })
      }
      list.sort((a, b) => b.due - a.due)
      setSets(list)
    })()
  }, [])

  if (!rows) return <div className="loading">載入中…</div>
  const end = nextDayStart()
  const due = rows.filter((r) => r.card.due < end).length

  return (
    <div>
      <Header title="錯題本" onBack />
      {(p2Due > 0 || sets.length > 0) && (
        <>
          <h2 className="section-title">聽力與閱讀</h2>
          {p2Due > 0 && (
            <div className="card task" onClick={() => go('/listen/wrong')}>
              <div className="task-head">
                <span className="task-icon">💬</span>
                <div className="grow">
                  <div className="task-title">第二大題 應答</div>
                  <div className="muted">今天該複習 {p2Due} 題</div>
                </div>
                <span className="chev">›</span>
              </div>
            </div>
          )}
          {sets.map((s) => (
            <div key={s.id} className="card task" onClick={() => go(s.href)}>
              <div className="task-head">
                <span className="task-icon">{s.part <= 4 ? '🎧' : '📄'}</span>
                <div className="grow">
                  <div className="task-title">{s.title}</div>
                  <div className="muted small">
                    第 {s.part} 大題 · 錯 {s.missed} 題{s.due > 0 ? ' · 今天該重做' : ''}
                  </div>
                </div>
                <span className="chev">›</span>
              </div>
            </div>
          ))}
          <h2 className="section-title">文法</h2>
        </>
      )}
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
