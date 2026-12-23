import { useEffect, useRef, useState } from 'react'
import { back, go } from '../App'
import { QuestionView } from '../components/QuestionView'
import { Progress } from '../components/ui'
import { useApp } from '../App'
import {
  dailyQuestions,
  PART5_PACE,
  recordAnswer,
  seenQuestionIds,
  setQuestions,
  todayStatus,
  topicQuestions,
  wrongQuestions,
  type QItem,
} from '../lib/study'

/** source: daily | topic/<id> | wrong | wrong/all | set/<id> */
export default function QuizSession({ source }: { source: string }) {
  const { settings } = useApp()
  const [items, setItems] = useState<QItem[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  // per-question timing: when the question was shown, and the total ms spent answering
  const shownAt = useRef(Date.now())
  const [spent, setSpent] = useState(0)
  const [lastSecs, setLastSecs] = useState<number | null>(null)
  const [, setTick] = useState(0) // re-renders the live timer

  useEffect(() => {
    ;(async () => {
      const [kind, arg] = source.split('/')
      let list: QItem[] = []
      if (kind === 'daily') list = await dailyQuestions((await todayStatus(settings)).plan.remainingQuestions)
      else if (kind === 'topic') list = topicQuestions(arg, await seenQuestionIds())
      else if (kind === 'wrong') list = await wrongQuestions(arg !== 'all')
      else if (kind === 'set') list = await setQuestions(arg)
      setItems(list)
    })()
  }, [source])

  const cur = items?.[idx]

  useEffect(() => {
    shownAt.current = Date.now()
  }, [idx, items])

  useEffect(() => {
    if (!settings.quizTimer || !cur || chosen !== null) return
    const t = setInterval(() => setTick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [settings.quizTimer, cur, chosen])

  const choose = async (i: number) => {
    if (!cur || chosen !== null) return
    setChosen(i)
    const ms = Date.now() - shownAt.current
    setSpent((s) => s + ms)
    setLastSecs(Math.round(ms / 1000))
    const ok = await recordAnswer(cur, i)
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
  }
  const next = () => {
    setChosen(null)
    setIdx((i) => i + 1)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (chosen === null && ['1', '2', '3', '4', 'a', 'b', 'c', 'd'].includes(e.key.toLowerCase())) {
        const k = e.key.toLowerCase()
        choose(/\d/.test(k) ? Number(k) - 1 : k.charCodeAt(0) - 97)
      } else if (chosen !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const exit = () => (source === 'daily' ? go('/') : back('/grammar'))

  if (!items) return <div className="loading">準備中…</div>

  if (!cur) {
    return (
      <div className="session-end">
        <div className="big-emoji">{items.length === 0 ? '👌' : '🎉'}</div>
        <h2>{items.length === 0 ? '目前沒有題目要做' : '練習完成'}</h2>
        {score.n > 0 && (
          <p>
            答對 {score.ok} / {score.n} 題
          </p>
        )}
        {score.n > 0 && (
          <p className="muted">
            平均每題 {Math.round(spent / score.n / 1000)} 秒（正式考試約 {PART5_PACE} 秒）
          </p>
        )}
        {score.n > score.ok && <p className="muted">答錯的題目已放進錯題本，過幾天會再考你一次。</p>}
        {items.length === 0 && source === 'daily' && <p className="muted">內建題目都做過了，可以到「題庫」匯入更多題目。</p>}
        <button className="btn" onClick={exit}>{source === 'daily' ? '回到今日' : '返回'}</button>
      </div>
    )
  }

  return (
    <div className="session">
      <div className="session-top">
        <button className="close" onClick={exit} aria-label="結束">✕</button>
        <Progress value={idx} max={items.length} />
        <span className="muted">{idx + 1}/{items.length}</span>
      </div>
      {settings.quizTimer && <Timer secs={chosen === null ? Math.floor((Date.now() - shownAt.current) / 1000) : lastSecs ?? 0} done={chosen !== null} />}
      <QuestionView item={cur} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <div className="bottom-bar">
          <button className="btn big wide" onClick={next}>{idx + 1 < items.length ? '下一題' : '完成'}</button>
        </div>
      )}
    </div>
  )
}

/** Seconds on this question; turns amber past the real-test pace. */
function Timer({ secs, done }: { secs: number; done: boolean }) {
  const slow = secs > PART5_PACE
  return (
    <div className={slow ? 'q-timer slow' : 'q-timer'}>
      ⏱ {secs} 秒{done && (slow ? ` · 超過 ${PART5_PACE} 秒` : ' · 速度 OK')}
    </div>
  )
}
