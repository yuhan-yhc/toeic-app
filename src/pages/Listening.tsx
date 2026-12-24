import { useEffect, useMemo, useRef, useState } from 'react'
import { back, go, useApp } from '../App'
import { ChoiceQuestion, LETTERS } from '../components/Choice'
import { Respell } from '../components/Pron'
import { Header, Progress } from '../components/ui'
import { P2_TAG_LABEL } from '../content/part2'
import { LEVEL_LABEL, SPEAKER_LABEL, type Speaker } from '../content/part34'
import {
  countListen,
  dictationQueue,
  meaningOptions,
  P34_BY_ID,
  PART2,
  PART34,
  part2Queue,
  sameWord,
  setProgress,
  tokens,
  type DictItem,
  type P2Item,
  type SetProgress,
} from '../lib/practice'
import { castVoices, playParts, speak, stopSpeaking, type Cast, type Part, type Playback } from '../lib/speech'
import { recordAnswer, seenQuestionIds, todayStatus } from '../lib/study'
import { patchWord } from '../lib/words'

// ------------------------------------------------------------------ home ---

export default function ListeningHome() {
  const [p2, setP2] = useState<{ seen: number; due: number } | null>(null)
  const [prog, setProg] = useState<Map<string, SetProgress> | null>(null)

  useEffect(() => {
    ;(async () => {
      const seen = await seenQuestionIds()
      const due = await part2Queue(999, 'wrong')
      setP2({ seen: PART2.filter((x) => seen.has(x.id)).length, due: due.length })
      setProg(await setProgress(PART34))
    })()
  }, [])

  return (
    <div>
      <Header title="聽力" />
      <div className="card task" onClick={() => go('/listen/p2')}>
        <div className="task-head">
          <span className="task-icon">💬</span>
          <div className="grow">
            <div className="task-title">第二大題 應答</div>
            <div className="muted">聽一句問句，選最適合的回答</div>
            {p2 && (
              <div className="muted small">
                做過 {p2.seen}/{PART2.length} 題{p2.due > 0 && ` · 錯題到期 ${p2.due}`}
              </div>
            )}
          </div>
          <span className="chev">›</span>
        </div>
        <Progress value={p2?.seen ?? 0} max={PART2.length} />
      </div>
      {p2 && p2.due > 0 && (
        <button className="btn ghost wide" onClick={() => go('/listen/wrong')}>
          複習答錯的應答題（{p2.due} 題）
        </button>
      )}

      <div className="row-2">
        <div className="card task" onClick={() => go('/listen/dict')}>
          <div className="task-title">✍️ 聽寫</div>
          <div className="muted small">聽句子，填出缺的字</div>
        </div>
        <div className="card task" onClick={() => go('/listen/meaning')}>
          <div className="task-title">🎧 聽句選意</div>
          <div className="muted small">只聽不看，選中文意思</div>
        </div>
      </div>

      <h2 className="section-title">第三、四大題 對話與短講</h2>
      {PART34.map((s) => {
        const p = prog?.get(s.id)
        return (
          <div key={s.id} className="card task" onClick={() => go(`/listen/set/${s.id}`)}>
            <div className="task-head">
              <span className={`lv lv${s.level}`}>{LEVEL_LABEL[s.level]}</span>
              <div className="grow">
                <div className="task-title">{s.title}</div>
                <div className="muted small">
                  第 {s.part} 大題 · {s.kind}
                  {p?.seen && ` · 上次答對 ${p.lastOk}/3`}
                  {p && p.due > 0 && ' · 該複習了'}
                </div>
              </div>
              {p?.seen ? <span className="done-mark">✓</span> : <span className="chev">›</span>}
            </div>
          </div>
        )
      })}
      <p className="muted small center">
        語音用 iPhone 內建的英文語音。到「設定 › 輔助使用 › 朗讀內容 › 聲音 › 英文」下載「加強版」或「高品質」語音，男女聲會更自然。
      </p>
    </div>
  )
}

// -------------------------------------------------------- mixed session ---

type Item =
  | { k: 'p2'; x: P2Item }
  | { k: 'dict'; x: DictItem }
  | { k: 'mean'; x: DictItem; opts: string[]; ans: number }

/** mode: daily | p2 | wrong | dict | meaning */
export function ListenSession({ mode }: { mode: string }) {
  const { settings, words, wordMap } = useApp()
  const [items, setItems] = useState<Item[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const [answered, setAnswered] = useState(false)
  const pb = useRef<Playback | null>(null)

  useEffect(() => {
    ;(async () => {
      let list: Item[] = []
      if (mode === 'daily' || mode === 'p2' || mode === 'wrong') {
        const n = mode === 'daily' ? (await todayStatus(settings)).plan.remainingListen : 10
        list = (await part2Queue(n, mode === 'daily' ? 'daily' : mode === 'p2' ? 'all' : 'wrong')).map((x) => ({ k: 'p2', x }))
        // all Part 2 items done: fill the daily listening with dictation
        if (mode === 'daily' && list.length < n) {
          const d = await dictationQueue(words, wordMap, n - list.length)
          list.push(...d.map((x) => ({ k: 'dict' as const, x })))
        }
      } else if (mode === 'dict') {
        list = (await dictationQueue(words, wordMap, 8)).map((x) => ({ k: 'dict', x }))
      } else if (mode === 'meaning') {
        const pool = await dictationQueue(words, wordMap, 60)
        const pick = pool.slice(0, 8)
        list = pick.map((x) => ({ k: 'mean', x, ...meaningOptions(x, pool) }))
      }
      setItems(list)
    })()
    return () => pb.current?.stop()
  }, [mode])

  const cur = items?.[idx]

  const play = (parts: Part[], slow = false) => {
    pb.current?.stop()
    pb.current = playParts(parts, { rate: settings.rate, slow })
  }

  const done = (ok: boolean) => {
    setAnswered(true)
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
  }

  const next = () => {
    pb.current?.stop()
    setAnswered(false)
    setIdx((i) => i + 1)
    window.scrollTo(0, 0)
  }

  const exit = () => {
    pb.current?.stop()
    if (mode === 'daily') go('/')
    else back('/listen')
  }

  if (!items) return <div className="loading">準備中…</div>
  if (!cur) {
    return (
      <div className="session-end">
        <div className="big-emoji">{items.length === 0 ? '👌' : '🎉'}</div>
        <h2>{items.length > 0 ? '練習完成' : mode === 'daily' ? '今天的聽力完成了' : '目前沒有要做的題目'}</h2>
        {items.length === 0 && mode === 'daily' && <p className="muted">想多練的話，到「聽力」做對話和短講。</p>}
        {score.n > 0 && <p>答對 {score.ok} / {score.n} 題</p>}
        {items.length === 0 && mode === 'dict' && <p className="muted">先學幾個單字，聽寫會用你學過的字的例句。</p>}
        {score.n > score.ok && items.some((x) => x.k === 'p2') && <p className="muted">答錯的應答題過幾天會再考你。</p>}
        <button className="btn" onClick={exit}>{mode === 'daily' ? '回到今日' : '返回'}</button>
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
      {cur.k === 'p2' && <P2Card key={idx} item={cur.x} n={idx} play={play} onDone={done} />}
      {cur.k === 'dict' && <DictCard key={idx} item={cur.x} play={play} onDone={done} />}
      {cur.k === 'mean' && <MeanCard key={idx} item={cur.x} opts={cur.opts} ans={cur.ans} play={play} onDone={done} />}
      {answered && (
        <div className="bottom-bar">
          <button className="btn big wide" onClick={next}>{idx + 1 < items.length ? '下一題' : '完成'}</button>
        </div>
      )}
    </div>
  )
}

type PlayFn = (parts: Part[], slow?: boolean) => void

function P2Card({ item, n, play, onDone }: { item: P2Item; n: number; play: PlayFn; onDone: (ok: boolean) => void }) {
  const { settings } = useApp()
  const [chosen, setChosen] = useState<number | null>(null)
  const [played, setPlayed] = useState(false)
  // alternate who asks, so both voices get practice
  const cast = useMemo(() => {
    const asker = n % 2 === 0 ? 'W' : 'M'
    const c = castVoices([{ id: 'q', gender: asker }, { id: 'a', gender: asker === 'W' ? 'M' : 'W' }], settings.accent)
    return { q: c.get('q')!, a: c.get('a')! }
  }, [item.id])
  const all: Part[] = [
    { text: item.q, cast: cast.q, pause: 900 },
    ...item.opts.map((o, i) => ({ text: `${LETTERS[i]}. ${o}`, cast: cast.a, pause: 600 })),
  ]
  const playAll = (slow = false) => {
    setPlayed(true)
    play(all, slow)
  }
  const choose = async (i: number) => {
    setChosen(i)
    await recordAnswer(item, i)
    onDone(i === item.ans)
  }
  const answered = chosen !== null
  return (
    <div>
      <div className="q-label">第二大題 · {P2_TAG_LABEL[item.tag]}</div>
      <div className="player">
        <button className="btn big" onClick={() => playAll()}>{played ? '🔁 再聽一次' : '▶︎ 播放'}</button>
        <button className="btn ghost" onClick={() => playAll(true)}>🐢 慢速</button>
        <button className="btn ghost" onClick={() => play([all[0]])}>只聽問句</button>
      </div>
      {!answered && <p className="muted small center">聽完問句和 (A)(B)(C) 三個回答，選最適合的。題目文字答完才會出現。</p>}
      <ChoiceQuestion opts={item.opts} ans={item.ans} why={item.why} chosen={chosen} onChoose={choose} hideOptText
        after={null} />
      {answered && (
        <div className="card transcript">
          <div className="line" onClick={() => play([all[0]])}>
            <span className="sp">問</span>
            <div><div>{item.q} 🔊</div><div className="muted small">{item.qzh}</div></div>
          </div>
          {item.opts.map((o, i) => (
            <div key={i} className={`line ${i === item.ans ? 'ev' : ''}`} onClick={() => play([all[i + 1]])}>
              <span className="sp">{LETTERS[i]}</span>
              <div><div>{o} 🔊</div><div className="muted small">{item.optsZh[i]}</div></div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DictCard({ item, play, onDone }: { item: DictItem; play: PlayFn; onDone: (ok: boolean) => void }) {
  const { settings, wordMap } = useApp()
  const tk = useMemo(() => tokens(item.en), [item.en])
  const [vals, setVals] = useState<string[]>(() => item.blanks.map(() => ''))
  const [checked, setChecked] = useState(false)
  const [pri, setPri] = useState(false)
  const parts: Part[] = [{ text: item.en, cast: castVoices([{ id: 'n', gender: 'W' }], settings.accent).get('n') }]
  const results = item.blanks.map((b, i) => sameWord(vals[i], tk[b].t))
  const check = async (give = false) => {
    setChecked(true)
    const ok = !give && results.every(Boolean)
    await countListen(ok)
    onDone(ok)
  }
  const w = wordMap.get(item.word)
  return (
    <div>
      <div className="q-label">聽寫</div>
      <div className="player">
        <button className="btn big" onClick={() => play(parts)}>▶︎ 播放</button>
        <button className="btn ghost" onClick={() => play(parts, true)}>🐢 慢速</button>
      </div>
      <p className="dict-text">
        {tk.map((t, i) => {
          const bi = item.blanks.indexOf(i)
          if (bi < 0) return <span key={i}>{t.t}</span>
          if (checked) {
            return (
              <span key={i} className={results[bi] ? 'dict-ok' : 'dict-ng'}>
                {t.t}
                {!results[bi] && vals[bi] && <s className="muted"> {vals[bi]}</s>}
              </span>
            )
          }
          return (
            <input
              key={i}
              className="dict-in"
              style={{ width: `${Math.max(4, t.t.length + 1)}ch` }}
              value={vals[bi]}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setVals((v) => v.map((x, j) => (j === bi ? e.target.value : x)))}
              onKeyDown={(e) => e.key === 'Enter' && check()}
            />
          )
        })}
      </p>
      {!checked ? (
        <div className="btn-row">
          <button className="btn" onClick={() => check()}>檢查</button>
          <button className="btn ghost" onClick={() => check(true)}>聽不出來，看答案</button>
        </div>
      ) : (
        <div className={results.every(Boolean) ? 'feedback ok' : 'feedback ng'}>
          <div className="fb-title">{results.every(Boolean) ? '全對！' : '再聽一次，注意畫線的字'}</div>
          <div className="fb-zh">{item.zh}</div>
          <div className="dict-word">
            <b>{item.word}</b>
            {w?.p && <Respell r={w.p.r} />}
            <button className="speak-one" onClick={() => speak(item.word, settings)}>🔊</button>
            <span className="muted small">{w?.d[0]?.[1]}</span>
          </div>
          {!results.every(Boolean) && w && (
            <button
              className="link"
              disabled={pri}
              onClick={async () => {
                await patchWord(item.word, { pri: 1 })
                setPri(true)
              }}
            >
              {pri ? '✓ 已設為優先學習' : `把「${item.word}」設為優先學習 ›`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function MeanCard({ item, opts, ans, play, onDone }: { item: DictItem; opts: string[]; ans: number; play: PlayFn; onDone: (ok: boolean) => void }) {
  const { settings } = useApp()
  const [chosen, setChosen] = useState<number | null>(null)
  const parts: Part[] = [{ text: item.en, cast: castVoices([{ id: 'n', gender: 'M' }], settings.accent).get('n') }]
  const choose = async (i: number) => {
    setChosen(i)
    await countListen(i === ans)
    onDone(i === ans)
  }
  return (
    <div>
      <div className="q-label">聽句選意</div>
      <div className="player">
        <button className="btn big" onClick={() => play(parts)}>▶︎ 播放</button>
        <button className="btn ghost" onClick={() => play(parts, true)}>🐢 慢速</button>
      </div>
      <div className="opts">
        {opts.map((o, i) => {
          let cls = 'opt'
          if (chosen !== null) cls += i === ans ? ' right' : i === chosen ? ' wrong' : ' dim'
          return (
            <button key={i} className={cls} disabled={chosen !== null} onClick={() => choose(i)}>
              {o}
            </button>
          )
        })}
      </div>
      {chosen !== null && (
        <div className={chosen === ans ? 'feedback ok' : 'feedback ng'}>
          <div className="fb-title">{chosen === ans ? '答對了！' : '再聽一次看看'}</div>
          <div className="line" onClick={() => play(parts)}>{item.en} 🔊</div>
          <div className="fb-zh">{item.zh}</div>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------- Part 3 / Part 4 set ---

export function P34Session({ id }: { id: string }) {
  const { settings } = useApp()
  const set = P34_BY_ID.get(id)
  const [chosen, setChosen] = useState<(number | null)[]>(() => (set ? set.qs.map(() => null) : []))
  const [line, setLine] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [slow, setSlow] = useState(false)
  const [showText, setShowText] = useState(false)
  const pb = useRef<Playback | null>(null)

  const cast = useMemo(() => {
    if (!set) return new Map<string, Cast>()
    const sps = [...new Set(set.lines.map((l) => l.sp))]
    return castVoices(sps.map((sp) => ({ id: sp, gender: sp[0] as 'M' | 'W' })), settings.accent)
  }, [id])

  useEffect(() => () => pb.current?.stop(), [id])

  if (!set) return <Header title="找不到這一組" onBack />

  const parts: Part[] = set.lines.map((l) => ({ text: l.en, cast: cast.get(l.sp), pause: set.part === 3 ? 450 : 350 }))
  const start = (from = 0, only = false) => {
    pb.current?.stop()
    setPlaying(true)
    const list = only ? [parts[from]] : parts.slice(from)
    const p = playParts(list, { rate: settings.rate, slow }, (i) => setLine(i < 0 ? -1 : i + from))
    pb.current = p
    p.done.then(() => pb.current === p && setPlaying(false))
  }
  const stop = () => {
    pb.current?.stop()
    setPlaying(false)
  }
  const choose = async (qi: number, i: number) => {
    setChosen((c) => c.map((x, j) => (j === qi ? i : x)))
    await recordAnswer(set.qs[qi], i)
  }
  const allDone = chosen.every((c) => c !== null)
  const ev = new Set(allDone ? set.qs.flatMap((q) => q.ev) : [])
  const ok = set.qs.filter((q, i) => chosen[i] === q.ans).length
  const order = PART34.findIndex((s) => s.id === id)
  const nextSet = PART34[order + 1]

  return (
    <div>
      <Header title={set.title} onBack={() => { stop(); back('/listen') }} />
      <div className="muted small center">
        第 {set.part} 大題 · {set.kind} · {LEVEL_LABEL[set.level]}
      </div>
      <div className="player">
        {playing ? (
          <button className="btn big" onClick={stop}>⏹ 停止</button>
        ) : (
          <button className="btn big" onClick={() => start()}>▶︎ 播放{line >= 0 ? '' : ''}</button>
        )}
        <button className={slow ? 'btn' : 'btn ghost'} onClick={() => setSlow((s) => !s)}>🐢 慢速{slow ? '：開' : ''}</button>
      </div>
      {playing && line >= 0 && (
        <p className="muted small center">
          第 {line + 1} / {set.lines.length} 句 · {set.part === 3 ? SPEAKER_LABEL[set.lines[line].sp as Speaker] : '講者'}
        </p>
      )}
      {!allDone && <p className="muted small center">先看題目再聽，正式考試也是這樣。聽完可以重播。</p>}

      {set.qs.map((q, qi) => (
        <ChoiceQuestion
          key={q.id}
          label={`第 ${qi + 1} 題`}
          q={q.q}
          sub={q.qzh}
          opts={q.opts}
          ans={q.ans}
          why={q.why}
          chosen={chosen[qi]}
          onChoose={(i) => choose(qi, i)}
          after={
            <button className="link" onClick={() => start(q.ev[0], true)}>
              🔊 聽答案出現的那一句
            </button>
          }
        />
      ))}

      {(allDone || showText) ? (
        <div className="card transcript">
          <h3>逐字稿 {allDone && <small className="muted">（點一句可以重播；底色是答案出現的地方）</small>}</h3>
          {set.lines.map((l, i) => (
            <div key={i} className={`line ${ev.has(i) ? 'ev' : ''} ${line === i ? 'now' : ''}`} onClick={() => start(i, true)}>
              <span className="sp">{set.part === 3 ? SPEAKER_LABEL[l.sp as Speaker] : '講者'}</span>
              <div>
                <div>{l.en}</div>
                <div className="muted small">{l.zh}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <button className="btn ghost wide" onClick={() => setShowText(true)}>聽不懂？先看逐字稿</button>
      )}

      {allDone && (
        <div className="card done-card">
          <b>答對 {ok} / {set.qs.length} 題</b>
          {ok < set.qs.length && <p className="muted small">答錯的題目過幾天會出現在錯題本。</p>}
          <div className="btn-row">
            {nextSet && (
              <button className="btn" onClick={() => { stop(); stopSpeaking(); go(`/listen/set/${nextSet.id}`) }}>
                下一組 ›
              </button>
            )}
            <button className="btn ghost" onClick={() => { stop(); go('/listen') }}>回聽力</button>
          </div>
        </div>
      )}
    </div>
  )
}
