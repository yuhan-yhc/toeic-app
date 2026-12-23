import { useEffect, useState } from 'react'
import { go, useApp } from '../App'
import { Meanings, WordHead } from '../components/WordDetail'
import { Progress } from '../components/ui'
import { speak } from '../lib/speech'
import { pickNewWords, wordsWithCards } from '../lib/study'
import { patchWord, wordStates, type WordItem } from '../lib/words'

const BATCH = 30

/**
 * Quick sort of not-yet-studied words. "認識" is checked against the meaning before the word
 * is skipped for good, because a word that only feels familiar is exactly the problem.
 */
export default function Triage() {
  const { words, settings } = useApp()
  const [batch, setBatch] = useState<WordItem[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'check' | 'show'>('ask')
  const [tally, setTally] = useState({ known: 0, learn: 0 })

  const loadBatch = async () => {
    const states = await wordStates()
    // Skip words already flagged for study, so each batch shows new words.
    const flagged = new Set([...states.values()].filter((s) => s.pri === 1).map((s) => s.w))
    const pool = pickNewWords(words.filter((w) => !flagged.has(w.w)), states, await wordsWithCards(), BATCH)
    setBatch(pool)
    setIdx(0)
    setPhase('ask')
  }

  useEffect(() => {
    loadBatch()
  }, [])

  const cur = batch?.[idx]
  useEffect(() => {
    if (cur && settings.autoPlay) speak(cur.w, settings)
  }, [cur])

  const next = () => {
    setIdx((i) => i + 1)
    setPhase('ask')
  }
  const known = async () => {
    await patchWord(cur!.w, { known: 1, pri: 0 })
    setTally((t) => ({ ...t, known: t.known + 1 }))
    next()
  }
  const learn = async () => {
    await patchWord(cur!.w, { pri: 1 })
    setTally((t) => ({ ...t, learn: t.learn + 1 }))
    next()
  }

  if (!batch) return <div className="loading">準備中…</div>

  if (!cur) {
    return (
      <div className="session-end">
        <div className="big-emoji">✅</div>
        <h2>這一輪篩選完成</h2>
        <p>
          已經會：{tally.known} 個 · 加入學習：{tally.learn} 個
        </p>
        <p className="muted">「加入學習」的字會優先出現在每日新字裡。</p>
        <div className="btn-row">
          <button className="btn" onClick={loadBatch}>再篩 {BATCH} 個</button>
          <button className="btn ghost" onClick={() => go('/')}>回到今日</button>
        </div>
      </div>
    )
  }

  return (
    <div className="session">
      <div className="session-top">
        <button className="close" onClick={() => go('/')} aria-label="結束">✕</button>
        <Progress value={idx} max={batch.length} />
        <span className="muted">{idx}/{batch.length}</span>
      </div>
      <div className="flash">
        <div className="badges"><span className="badge">快速篩選</span></div>
        <WordHead item={cur} />
        {phase === 'ask' && (
          <>
            <p className="muted center">你知道它的中文意思嗎？</p>
            <div className="btn-row stack">
              <button className="btn big" onClick={() => setPhase('check')}>知道</button>
              <button className="btn big ghost" onClick={() => setPhase('show')}>不確定／不知道</button>
            </div>
          </>
        )}
        {phase === 'check' && (
          <>
            <Meanings item={cur} />
            <p className="muted center">和你想的一樣嗎？</p>
            <div className="btn-row stack">
              <button className="btn big" onClick={known}>對，我會（以後跳過）</button>
              <button className="btn big ghost" onClick={learn}>其實不太對，加入學習</button>
            </div>
          </>
        )}
        {phase === 'show' && (
          <>
            <Meanings item={cur} />
            <div className="btn-row stack">
              <button className="btn big" onClick={learn}>加入學習</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
