import { useCallback, useEffect, useRef, useState } from 'react'
import { go, useApp } from '../App'
import { SpeakButtons, SpelledWord } from '../components/Pron'
import { Highlight, WordDetail, WordHead } from '../components/WordDetail'
import { Progress } from '../components/ui'
import { dayKey, formatInterval, nextDayStart } from '../lib/dates'
import { bumpDay, db, type CardRow } from '../lib/db'
import { interleave } from '../lib/planner'
import { speak } from '../lib/speech'
import { newCardRow, preview, rate, Rating, vocabCardId, type Grade } from '../lib/srs'
import { dueVocabCards, pickNewWords, todayStatus, wordsWithCards } from '../lib/study'
import { patchWord, wordStates } from '../lib/words'

interface Entry {
  kind: 'vr' | 'va'
  w: string
  card: CardRow | null
  /** shown again in this session after a miss; does not count toward today's numbers */
  again?: boolean
}

const GRADES: { g: Grade; label: string; cls: string }[] = [
  { g: Rating.Again, label: '忘記', cls: 'r1' },
  { g: Rating.Hard, label: '模糊', cls: 'r2' },
  { g: Rating.Good, label: '記得', cls: 'r3' },
  { g: Rating.Easy, label: '很熟', cls: 'r4' },
]

const REQUEUE_WITHIN_MS = 30 * 60_000

export default function VocabSession() {
  const { settings, wordMap, words } = useApp()
  const [queue, setQueue] = useState<Entry[] | null>(null)
  const [total, setTotal] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [hint, setHint] = useState(false)
  const [peek, setPeek] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | undefined>()
  const [stats, setStats] = useState({ rev: 0, neu: 0, miss: 0 })
  const startedWith = useRef(0)

  useEffect(() => {
    ;(async () => {
      const st = await todayStatus(settings)
      const due = (await dueVocabCards())
        .filter((c) => wordMap.has(c.ref) && (c.kind === 'vr' || settings.audioCards))
        .slice(0, st.plan.remainingReviews)
      const states = await wordStates()
      const fresh = pickNewWords(words, states, await wordsWithCards(), st.plan.remainingNew)
      const q = interleave<Entry>(
        due.map((c) => ({ kind: c.kind as 'vr' | 'va', w: c.ref, card: c })),
        fresh.map((w) => ({ kind: 'vr', w: w.w, card: null })),
      )
      startedWith.current = q.length
      setTotal(q.length)
      setQueue(q)
    })()
  }, [])

  const cur = queue?.[0]
  const item = cur ? wordMap.get(cur.w) : undefined

  useEffect(() => {
    setRevealed(false)
    setHint(false)
    setPeek(false)
    if (!cur) return
    db.words.get(cur.w).then((s) => setNote(s?.note))
    if (cur.kind === 'va' || settings.autoPlay) speak(cur.w, settings)
  }, [cur])

  const rowFor = (e: Entry) => e.card ?? newCardRow(vocabCardId(e.w, 'vr'), 'vr', e.w)

  const onRate = useCallback(
    async (g: Grade) => {
      if (!cur || busy) return
      setBusy(true)
      const now = new Date()
      const updated = await rate(rowFor(cur), g, now)
      if (!cur.again) {
        await bumpDay(dayKey(now), cur.card ? { rev: 1 } : { neu: 1 })
        setStats((s) => ({ ...s, rev: s.rev + (cur.card ? 1 : 0), neu: s.neu + (cur.card ? 0 : 1) }))
      }
      if (g === Rating.Again) setStats((s) => ({ ...s, miss: s.miss + 1 }))
      // Once a word is solid on paper, start testing it by ear as well.
      if (cur.kind === 'vr' && settings.audioCards && g >= Rating.Good && updated.state === 2 && updated.reps >= 2) {
        const id = vocabCardId(cur.w, 'va')
        if (!(await db.cards.get(id))) await db.cards.put(newCardRow(id, 'va', cur.w, new Date(nextDayStart(now))))
      }
      setQueue((q) => {
        if (!q) return q
        const rest = q.slice(1)
        if (updated.due - now.getTime() < REQUEUE_WITHIN_MS) {
          const at = Math.min(3, rest.length)
          rest.splice(at, 0, { ...cur, card: updated, again: true })
        }
        return rest
      })
      setBusy(false)
    },
    [cur, busy, settings],
  )

  const markKnown = async () => {
    if (!cur) return
    await patchWord(cur.w, { known: 1, pri: 0 })
    await db.cards.bulkDelete([vocabCardId(cur.w, 'vr'), vocabCardId(cur.w, 'va')])
    setQueue((q) => (q ? q.filter((e) => e.w !== cur.w) : q))
  }

  const editNote = async () => {
    if (!cur) return
    const v = window.prompt('自訂中文或筆記（留空 = 刪除）', note ?? '')
    if (v === null) return
    await patchWord(cur.w, { note: v.trim() || undefined })
    setNote(v.trim() || undefined)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setRevealed(true)
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        onRate(Number(e.key) as Grade)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [revealed, onRate])

  if (!queue) return <div className="loading">準備中…</div>

  if (!cur || !item) {
    return (
      <div className="session-end">
        <div className="big-emoji">{startedWith.current === 0 ? '👌' : '🎉'}</div>
        <h2>{startedWith.current === 0 ? '目前沒有要練的單字' : '單字練習完成'}</h2>
        {startedWith.current > 0 && (
          <p>
            複習 {stats.rev} 張 · 新字 {stats.neu} 個 · 忘記 {stats.miss} 次
          </p>
        )}
        <p className="muted">忘記的字很正常，系統會安排它們早點再出現。</p>
        <button className="btn" onClick={() => go('/')}>回到今日</button>
      </div>
    )
  }

  const row = rowFor(cur)
  const prev = revealed ? preview(row) : null
  const now = Date.now()
  const doneCount = total - queue.filter((e) => !e.again).length

  return (
    <div className="session">
      <div className="session-top">
        <button className="close" onClick={() => go('/')} aria-label="結束">✕</button>
        <Progress value={doneCount} max={total} />
        <span className="muted">{doneCount}/{total}</span>
      </div>

      <div className="flash">
        <div className="badges">
          {!cur.card && <span className="badge new">新字</span>}
          {cur.card && cur.kind === 'vr' && <span className="badge">複習</span>}
          {cur.kind === 'va' && <span className="badge audio">聽力</span>}
          {cur.again && <span className="badge again">再一次</span>}
          {item.t && <span className="badge toeic">熟字僻義</span>}
        </div>

        {!revealed ? (
          <div className="front">
            {cur.kind === 'vr' ? (
              <>
                <WordHead item={item} />
                {item.e &&
                  (hint ? (
                    <p className="hint-ex">
                      <Highlight text={item.e[0]} w={item.w} forms={item.f} />
                    </p>
                  ) : (
                    <button className="link" onClick={() => setHint(true)}>想不起來？看例句提示</button>
                  ))}
              </>
            ) : (
              <>
                <div className="listen">
                  <SpeakButtons text={item.w} size="lg" />
                </div>
                <p className="muted">聽發音，想想它的中文意思</p>
                {peek ? (
                  <div className="peek"><SpelledWord w={item.w} pron={item.p} /></div>
                ) : (
                  <button className="link" onClick={() => setPeek(true)}>聽不出來？看拼字</button>
                )}
              </>
            )}
            <button className="btn big reveal" onClick={() => setRevealed(true)}>
              想好了，看答案
            </button>
          </div>
        ) : (
          <div className="back">
            <WordDetail item={item} note={note} />
            <div className="card-actions">
              <button className="link" onClick={editNote}>✎ 筆記</button>
              <button className="link" onClick={markKnown}>這個字我已經會了</button>
            </div>
          </div>
        )}
      </div>

      {revealed && prev && (
        <div className="rate">
          {GRADES.map(({ g, label, cls }) => (
            <button key={g} className={cls} disabled={busy} onClick={() => onRate(g)}>
              <b>{label}</b>
              <small>{formatInterval(prev[g] - now)}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
