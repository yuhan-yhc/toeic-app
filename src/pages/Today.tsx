import { useEffect, useState } from 'react'
import { go, useApp } from '../App'
import { Progress, Segmented } from '../components/ui'
import { db, getKV, setKV } from '../lib/db'
import { dayKey } from '../lib/dates'
import { todayStatus, type TodayStatus } from '../lib/study'

const MINUTE_OPTIONS = [5, 10, 15, 20, 30].map((m) => ({ value: m, label: `${m} 分` }))

export default function Today() {
  const { settings, words } = useApp()
  const [st, setSt] = useState<TodayStatus | null>(null)
  const [counts, setCounts] = useState({ learned: 0, known: 0 })

  const load = async () => {
    setSt(await todayStatus(settings))
    const [learned, known] = await Promise.all([
      db.cards.where('kind').equals('vr').count(),
      db.words.where('known').equals(1).count(),
    ])
    setCounts({ learned, known })
  }

  useEffect(() => {
    load()
  }, [settings])

  if (!st) return <div className="loading">載入中…</div>
  const { plan, done } = st
  const vocabLeft = plan.remainingReviews + plan.remainingNew
  const vocabTotal = done.rev + done.neu + vocabLeft
  const allDone = vocabLeft === 0 && plan.remainingQuestions === 0 && plan.remainingListen === 0 && plan.remainingRead === 0
  const firstRun = counts.learned + counts.known < 20

  const setMinutes = async (m: number) => {
    await setKV(`minutes:${dayKey()}`, m)
    load()
  }
  const addExtra = async (kind: 'neu' | 'q' | 'lis', n: number) => {
    const k = `extra:${dayKey()}`
    const cur = { neu: 0, q: 0, lis: 0, ...(await getKV<Partial<Record<string, number>>>(k, {})) }
    await setKV(k, { ...cur, [kind]: cur[kind] + n })
    go(kind === 'neu' ? '/vocab' : kind === 'q' ? '/quiz/daily' : '/listen/daily')
  }

  return (
    <div>
      <div className="today-top">
        <div>
          <div className="muted">{new Date().toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'short' })}</div>
          <h1 className="today-title">今日練習</h1>
        </div>
        <div className="streak" title="連續練習天數">
          🔥 <b>{st.streak}</b> 天
        </div>
      </div>

      <div className="card">
        <div className="row">
          <span>今天有多少時間？</span>
        </div>
        <Segmented value={st.minutes} options={MINUTE_OPTIONS} onChange={setMinutes} />
        <small className="muted block">只影響今天；預設值在「設定」調整。複習多的時候，新字會自動減少。</small>
      </div>

      {firstRun && (
        <div className="card hint">
          <b>第一次使用？</b>
          <p>先花 3 分鐘做「快速篩選」，把已經會的字挑掉，之後就只會練你不熟的字。</p>
          <button className="btn" onClick={() => go('/triage')}>開始快速篩選</button>
        </div>
      )}

      <div className="card task">
        <div className="task-head">
          <span className="task-icon">📖</span>
          <div className="grow">
            <div className="task-title">單字</div>
            <div className="muted">
              複習 {done.rev}/{done.rev + plan.remainingReviews} · 新字 {done.neu}/{plan.newTarget}
            </div>
          </div>
          {vocabLeft > 0 ? (
            <button className="btn" onClick={() => go('/vocab')}>{done.rev + done.neu > 0 ? '繼續' : '開始'}</button>
          ) : (
            <span className="done-mark">✓</span>
          )}
        </div>
        <Progress value={done.rev + done.neu} max={vocabTotal} />
        {st.dueVocab > plan.remainingReviews && (
          <small className="muted block">還有 {st.dueVocab - plan.remainingReviews} 張到期的卡留到明天（避免一天練太多）。</small>
        )}
      </div>

      <div className="card task">
        <div className="task-head">
          <span className="task-icon">✏️</span>
          <div className="grow">
            <div className="task-title">文法題</div>
            <div className="muted">
              {done.q}/{plan.questionsTarget} 題
              {done.q > 0 && ` · 答對 ${done.qok}`}
              {st.dueQuestions > 0 && ` · 錯題複習 ${st.dueQuestions}`}
            </div>
          </div>
          {plan.remainingQuestions > 0 ? (
            <button className="btn" onClick={() => go('/quiz/daily')}>{done.q > 0 ? '繼續' : '開始'}</button>
          ) : (
            <span className="done-mark">✓</span>
          )}
        </div>
        <Progress value={done.q} max={plan.questionsTarget} />
      </div>

      <div className="card task">
        <div className="task-head">
          <span className="task-icon">🎧</span>
          <div className="grow">
            <div className="task-title">聽力</div>
            <div className="muted">
              {Math.min(done.lis, plan.listenTarget)}/{plan.listenTarget} 題
              {done.lis > 0 && ` · 答對 ${done.lisok}`}
            </div>
          </div>
          {plan.remainingListen > 0 ? (
            <button className="btn" onClick={() => go('/listen/daily')}>{done.lis > 0 ? '繼續' : '開始'}</button>
          ) : (
            <span className="done-mark">✓</span>
          )}
        </div>
        <Progress value={done.lis} max={plan.listenTarget} />
      </div>

      {plan.readTarget > 0 ? (
        <div className="card task">
          <div className="task-head">
            <span className="task-icon">📄</span>
            <div className="grow">
              <div className="task-title">閱讀</div>
              <div className="muted">
                {Math.min(done.rd, plan.readTarget)}/{plan.readTarget} 篇 · 第六、七大題短文
              </div>
            </div>
            {plan.remainingRead > 0 ? (
              <button className="btn" onClick={() => go('/read/daily')}>開始</button>
            ) : (
              <span className="done-mark">✓</span>
            )}
          </div>
          <Progress value={done.rd} max={plan.readTarget} />
        </div>
      ) : (
        <small className="muted block center">每天 15 分鐘以上，會加入一篇閱讀。</small>
      )}

      {allDone && (
        <div className="card done-card">
          <div className="big-emoji">🎉</div>
          <b>今天的練習完成了！</b>
          <p className="muted">還有時間的話可以多練一點：</p>
          <div className="btn-row">
            <button className="btn ghost" onClick={() => addExtra('neu', 5)}>再學 5 個新字</button>
            <button className="btn ghost" onClick={() => addExtra('q', 5)}>再做 5 題文法</button>
            <button className="btn ghost" onClick={() => addExtra('lis', 4)}>再聽 4 題</button>
            <button className="btn ghost" onClick={() => go('/read')}>多讀一篇</button>
          </div>
        </div>
      )}

      <div className="stats">
        <div><b>{counts.learned}</b><small>學習中的字</small></div>
        <div><b>{counts.known}</b><small>已經會的字</small></div>
        <div><b>{words.length - counts.learned - counts.known}</b><small>還沒學</small></div>
      </div>
    </div>
  )
}
