import { useEffect, useState } from 'react'
import { go } from '../App'
import { Header, Progress } from '../components/ui'
import { PART5_STEPS, TOPICS, TOPIC_BY_ID, type NoteSection } from '../content/grammar'
import { db } from '../lib/db'
import { areaOf, dueQuestionCards, topicStats, type TopicStat } from '../lib/study'

function Notes({ s }: { s: NoteSection }) {
  return (
    <section className="notes">
      <h3>{s.h}</h3>
      <ul>
        {s.items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
      {s.ex && (
        <div className="note-ex">
          {s.ex.map(([en, zh], i) => (
            <div key={i}>
              <span className="en">{en}</span>
              <span className="muted">{zh}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default function GrammarHome() {
  const [stats, setStats] = useState<Map<string, TopicStat> | null>(null)
  const [wrong, setWrong] = useState({ due: 0, all: 0 })
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    ;(async () => {
      setStats(await topicStats())
      const [due, cards] = await Promise.all([dueQuestionCards(), db.cards.where('kind').equals('q').toArray()])
      const all = cards.filter((c) => areaOf(c.ref) === 'grammar').length
      setWrong({ due: due.length, all })
    })()
  }, [])

  return (
    <div>
      <Header title="文法" />
      <div className="card">
        <button className="row link-row" onClick={() => setShowSteps((v) => !v)}>
          <b>📌 {PART5_STEPS.h}</b>
          <span>{showSteps ? '收起' : '展開'}</span>
        </button>
        {showSteps && <Notes s={PART5_STEPS} />}
      </div>

      <div className="card task" onClick={() => go('/wrong')}>
        <div className="task-head">
          <span className="task-icon">📕</span>
          <div className="grow">
            <div className="task-title">錯題本</div>
            <div className="muted">
              {wrong.all} 題 · 今天該複習 {wrong.due} 題
            </div>
          </div>
          <span className="chev">›</span>
        </div>
      </div>

      <div className="card task" onClick={() => go('/bank')}>
        <div className="task-head">
          <span className="task-icon">📝</span>
          <div className="grow">
            <div className="task-title">題庫（匯入的題目）</div>
            <div className="muted">把官方試題書等自己的題目貼進來練習</div>
          </div>
          <span className="chev">›</span>
        </div>
      </div>

      <h2 className="section-title">主題（建議照順序）</h2>
      {TOPICS.map((t, i) => {
        const s = stats?.get(t.id)
        const rate = s && s.attempts ? Math.round((s.correct / s.attempts) * 100) : null
        return (
          <div key={t.id} className="card task" onClick={() => go(`/grammar/${t.id}`)}>
            <div className="task-head">
              <span className="task-num">{i + 1}</span>
              <div className="grow">
                <div className="task-title">{t.title}</div>
                <div className="muted">{t.short}</div>
                <div className="muted small">
                  做過 {s?.seen ?? 0}/{t.questions.length} 題{rate !== null && ` · 正確率 ${rate}%`}
                </div>
              </div>
              <span className="chev">›</span>
            </div>
            <Progress value={s?.seen ?? 0} max={t.questions.length} />
          </div>
        )
      })}
    </div>
  )
}

export function TopicPage({ id }: { id: string }) {
  const t = TOPIC_BY_ID.get(id)
  if (!t) return <Header title="找不到主題" onBack />
  return (
    <div>
      <Header title={t.title} onBack />
      <div className="card">
        {t.notes.map((s, i) => (
          <Notes key={i} s={s} />
        ))}
      </div>
      <button className="btn big wide" onClick={() => go(`/quiz/topic/${t.id}`)}>
        開始練習（{t.questions.length} 題）
      </button>
    </div>
  )
}
