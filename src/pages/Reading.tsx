import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { back, go, useApp } from '../App'
import { ChoiceQuestion, fmtSecs } from '../components/Choice'
import { TappableText, WordPopup } from '../components/WordPopup'
import { Header } from '../components/ui'
import { LEVEL_LABEL } from '../content/part34'
import type { Passage } from '../content/reading'
import { finishPassage, nextPassage, PASSAGE_BY_ID, PASSAGES, passageTarget, setProgress, type SetProgress } from '../lib/practice'
import { recordAnswer } from '../lib/study'

// ------------------------------------------------------------------ home ---

export default function ReadingHome() {
  const [prog, setProg] = useState<Map<string, SetProgress> | null>(null)
  const [today, setToday] = useState<Passage | null | undefined>(undefined)

  useEffect(() => {
    ;(async () => {
      setProg(await setProgress(PASSAGES))
      setToday(await nextPassage())
    })()
  }, [])

  const seen = PASSAGES.filter((p) => prog?.get(p.id)?.seen).length

  return (
    <div>
      <Header title="閱讀" />
      {today && (
        <div className="card task" onClick={() => go(`/read/${today.id}`)}>
          <div className="task-head">
            <span className="task-icon">📄</span>
            <div className="grow">
              <div className="task-title">下一篇：{today.title}</div>
              <div className="muted small">
                第 {today.part} 大題 · {today.qs.length} 題 · 目標 {fmtSecs(passageTarget(today))}
                {(prog?.get(today.id)?.due ?? 0) > 0 && ' · 有錯題要複習'}
              </div>
            </div>
            <span className="chev">›</span>
          </div>
        </div>
      )}
      <div className="card hint small">
        <b>閱讀小技巧</b>
        <ul>
          <li>第六大題：先看空格前後；插入句的空格要看上下文接不接得上。</li>
          <li>第七大題：先看題目，再回文章找答案。答案常常是原文「換句話說」。</li>
          <li>看不懂的字直接點它，會跳出中文和發音，也可以加入單字學習。</li>
        </ul>
      </div>
      <h2 className="section-title">全部文章（做過 {seen}/{PASSAGES.length}，由易到難）</h2>
      {PASSAGES.map((p) => {
        const s = prog?.get(p.id)
        return (
          <div key={p.id} className="card task" onClick={() => go(`/read/${p.id}`)}>
            <div className="task-head">
              <span className={`lv lv${p.level}`}>{LEVEL_LABEL[p.level]}</span>
              <div className="grow">
                <div className="task-title">{p.title}</div>
                <div className="muted small">
                  第 {p.part} 大題 · {p.docs.length > 1 ? '雙篇' : p.docs[0].kind} · {p.qs.length} 題
                  {s?.seen && ` · 上次答對 ${s.lastOk}/${p.qs.length}`}
                  {s && s.due > 0 && ' · 該複習了'}
                </div>
              </div>
              {s?.seen ? <span className="done-mark">✓</span> : <span className="chev">›</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** /read/daily: today's passage, picked when the page opens. */
export function DailyPassage() {
  const [p, setP] = useState<Passage | null | undefined>(undefined)
  useEffect(() => {
    nextPassage().then(setP)
  }, [])
  if (p === undefined) return <div className="loading">準備中…</div>
  if (p === null) {
    return (
      <div className="session-end">
        <div className="big-emoji">🎉</div>
        <h2>全部文章都做過了</h2>
        <p className="muted">可以到「閱讀」挑一篇再做一次。</p>
        <button className="btn" onClick={() => go('/')}>回到今日</button>
      </div>
    )
  }
  return <PassagePage key={p.id} id={p.id} daily />
}

// --------------------------------------------------------------- passage ---

const PIECE = /(\{\d\}|\[\d\])/

export function PassagePage({ id, daily }: { id: string; daily?: boolean }) {
  const { settings } = useApp()
  const p = PASSAGE_BY_ID.get(id)
  const [chosen, setChosen] = useState<(number | null)[]>(() => (p ? p.qs.map(() => null) : []))
  const [showZh, setShowZh] = useState(false)
  const [word, setWord] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const started = useRef(Date.now())
  const [secs, setSecs] = useState<number | null>(null)
  const [, tick] = useState(0)
  const counted = useRef(false)

  const allDone = chosen.every((c) => c !== null)

  useEffect(() => {
    if (!settings.quizTimer || allDone) return
    const t = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [settings.quizTimer, allDone])

  useEffect(() => {
    if (allDone && !counted.current && p) {
      counted.current = true
      setSecs(Math.round((Date.now() - started.current) / 1000))
      finishPassage()
    }
  }, [allDone])

  if (!p) return <Header title="找不到這篇文章" onBack />

  const choose = async (qi: number, i: number) => {
    setChosen((c) => c.map((x, j) => (j === qi ? i : x)))
    await recordAnswer(p.qs[qi], i)
  }
  const scrollTo = (elId: string) => {
    const el = document.getElementById(elId)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setFlash(elId)
    setTimeout(() => setFlash((f) => (f === elId ? null : f)), 1600)
  }
  const evidence = new Set(
    p.qs.flatMap((q, i) => (chosen[i] !== null ? q.ev.map((e) => `${e.d}.${e.p}`) : [])),
  )
  const target = passageTarget(p)
  const elapsed = secs ?? Math.round((Date.now() - started.current) / 1000)
  const ok = p.qs.filter((q, i) => chosen[i] === q.ans).length
  const order = PASSAGES.findIndex((x) => x.id === id)
  const nextP = PASSAGES[order + 1]

  /** One paragraph: tappable words, Part 6 blanks as buttons, Part 7 [n] markers as badges. */
  const renderPara = (text: string): ReactNode =>
    text.split(PIECE).map((piece, i) => {
      const blank = /^\{(\d)\}$/.exec(piece)
      if (blank) {
        const n = Number(blank[1])
        const c = chosen[n - 1]
        const q = p.qs[n - 1]
        const cls = c === null ? 'blank-btn' : c === q.ans ? 'blank-btn right' : 'blank-btn wrong'
        return (
          <button key={i} className={cls} onClick={() => scrollTo(`q-${n - 1}`)}>
            ({n}) {c === null ? '______' : q.opts[q.ans]}
          </button>
        )
      }
      const mark = /^\[(\d)\]$/.exec(piece)
      if (mark) return <span key={i} className="mark">[{mark[1]}]</span>
      return <TappableText key={i} text={piece} onWord={setWord} />
    })

  return (
    <div>
      <Header
        title={p.title}
        onBack={() => (daily ? go('/') : back('/read'))}
        right={settings.quizTimer && !allDone ? <span className="q-timer-hdr">⏱ {fmtSecs(elapsed)}</span> : undefined}
      />
      <div className="muted small center">
        第 {p.part} 大題 · {LEVEL_LABEL[p.level]} · {p.qs.length} 題 · 目標 {fmtSecs(target)} · 點單字可以查
      </div>

      {p.docs.map((d, di) => (
        <div key={di} className="card doc">
          <div className="doc-kind">{p.docs.length > 1 ? `第 ${di + 1} 篇 · ` : ''}{d.kind}</div>
          {d.head.map((h, i) => (
            <div key={i} className={i === 0 ? 'doc-head first' : 'doc-head'}>
              <TappableText text={h} onWord={setWord} />
            </div>
          ))}
          {d.paras.map((para, pi) => {
            const key = `${di}.${pi}`
            const elId = `para-${di}-${pi}`
            return (
              <div key={pi} id={elId} className={`para ${evidence.has(key) ? 'ev' : ''} ${flash === elId ? 'flash' : ''}`}>
                <p>{renderPara(para.en)}</p>
                {showZh && <p className="zh">{para.zh}</p>}
              </div>
            )
          })}
        </div>
      ))}

      <button className="btn ghost wide" onClick={() => setShowZh((v) => !v)}>
        {showZh ? '隱藏中文翻譯' : allDone ? '看中文翻譯' : '看不懂？顯示中文翻譯'}
      </button>

      {p.qs.map((q, qi) => (
        <div key={q.id} id={`q-${qi}`} className={flash === `q-${qi}` ? 'flash' : ''}>
          <ChoiceQuestion
            label={p.part === 6 ? `第 ${qi + 1} 格` : `第 ${qi + 1} 題`}
            q={q.q || undefined}
            sub={q.qzh || undefined}
            opts={q.opts}
            ans={q.ans}
            why={q.why}
            chosen={chosen[qi]}
            onChoose={(i) => choose(qi, i)}
            after={
              <div className="ev-links">
                線索：
                {q.ev.map((e, k) => (
                  <Fragment key={k}>
                    <button className="link" onClick={() => scrollTo(`para-${e.d}-${e.p}`)}>
                      {p.docs.length > 1 ? `第 ${e.d + 1} 篇` : ''}第 {e.p + 1} 段
                    </button>
                  </Fragment>
                ))}
              </div>
            }
          />
        </div>
      ))}

      {allDone && (
        <div className="card done-card">
          <b>答對 {ok} / {p.qs.length} 題</b>
          <p className={elapsed > target ? 'warn' : 'muted'}>
            用時 {fmtSecs(elapsed)}（目標 {fmtSecs(target)}）
            {elapsed > target ? '，慢慢來，先求看懂。' : '，速度很好！'}
          </p>
          {ok < p.qs.length && <p className="muted small">答錯的題目過幾天會提醒你回來重做這篇。</p>}
          <div className="btn-row">
            {daily ? (
              <button className="btn" onClick={() => go('/')}>回到今日</button>
            ) : (
              nextP && <button className="btn" onClick={() => go(`/read/${nextP.id}`)}>下一篇 ›</button>
            )}
            <button className="btn ghost" onClick={() => go('/read')}>文章列表</button>
          </div>
        </div>
      )}

      <WordPopup word={word} onClose={() => setWord(null)} />
    </div>
  )
}
