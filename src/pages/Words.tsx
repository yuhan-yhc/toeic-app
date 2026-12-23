import { useEffect, useMemo, useState } from 'react'
import { go, useApp } from '../App'
import { Respell } from '../components/Pron'
import { WordDetail } from '../components/WordDetail'
import { Header, Segmented } from '../components/ui'
import { db, type CardRow, type WordState } from '../lib/db'
import { formatInterval } from '../lib/dates'
import { vocabCardId } from '../lib/srs'
import { lookupWord, patchWord, wordStates, type DictEntry, type WordItem } from '../lib/words'

type Filter = 'all' | 'learning' | 'new' | 'known' | 'toeic' | 'mine' | 'star'
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'learning', label: '學習中' },
  { value: 'new', label: '未學' },
  { value: 'known', label: '已會' },
  { value: 'toeic', label: '熟字僻義' },
  { value: 'mine', label: '我加的' },
  { value: 'star', label: '★' },
]
const PAGE = 80

function status(w: string, states: Map<string, WordState>, cards: Set<string>): 'known' | 'learning' | 'new' {
  if (states.get(w)?.known === 1) return 'known'
  if (cards.has(w)) return 'learning'
  return 'new'
}

export default function Words() {
  const { words, wordMap, reloadWords } = useApp()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [limit, setLimit] = useState(PAGE)
  const [states, setStates] = useState<Map<string, WordState>>(new Map())
  const [cards, setCards] = useState<Set<string>>(new Set())
  const [found, setFound] = useState<{ w: string; entry: DictEntry; inList: boolean } | null | 'none'>(null)

  useEffect(() => {
    ;(async () => {
      setStates(await wordStates())
      const rows = await db.cards.where('kind').equals('vr').toArray()
      setCards(new Set(rows.map((r) => r.ref)))
    })()
  }, [words])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return words
      .filter((w) => {
        if (s && !(w.w.toLowerCase().startsWith(s) || (/[^\x00-\x7f]/.test(s) && w.d.some((d) => d[1].includes(s))))) return false
        const st = status(w.w, states, cards)
        switch (filter) {
          case 'learning':
          case 'new':
          case 'known':
            return st === filter
          case 'toeic':
            return !!w.t
          case 'mine':
            return w.s === 'u'
          case 'star':
            return states.get(w.w)?.star === 1
          default:
            return true
        }
      })
      .sort((a, b) => (s ? a.w.length - b.w.length || a.i - b.i : a.i - b.i))
  }, [words, q, filter, states, cards])

  useEffect(() => {
    setLimit(PAGE)
    setFound(null)
  }, [q, filter])

  const lookup = async () => {
    const r = await lookupWord(q, wordMap)
    setFound(r ?? 'none')
  }

  const addFound = async () => {
    if (!found || found === 'none') return
    if (!found.inList) {
      await db.userWords.put({ w: found.w, d: found.entry.d, p: found.entry.p, created: Date.now() })
    }
    await patchWord(found.w, { pri: 1, known: 0 })
    await reloadWords()
    go(`/word/${encodeURIComponent(found.w)}`)
  }

  const addManual = async () => {
    const w = q.trim().toLowerCase()
    const zh = window.prompt(`「${w}」字典裡查不到，請輸入中文意思：`)
    if (!zh?.trim()) return
    await db.userWords.put({ w, d: [['', zh.trim()]], created: Date.now() })
    await patchWord(w, { pri: 1 })
    await reloadWords()
    go(`/word/${encodeURIComponent(w)}`)
  }

  const isEnglish = /^[a-zA-Z][a-zA-Z\- ']*$/.test(q.trim())

  return (
    <div>
      <Header title="單字" right={<button className="link" onClick={() => go('/triage')}>快速篩選</button>} />
      <input
        className="search"
        type="search"
        placeholder="搜尋英文或中文，也可以查新字"
        value={q}
        autoCapitalize="off"
        autoCorrect="off"
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="chips">
        <Segmented value={filter} options={FILTERS} onChange={setFilter} />
      </div>

      {q.trim() && isEnglish && !wordMap.has(q.trim().toLowerCase()) && (
        <div className="card">
          {found === null && (
            <button className="btn" onClick={lookup}>查字典並加入「{q.trim()}」</button>
          )}
          {found === 'none' && (
            <>
              <p className="muted">字典裡查不到這個字。</p>
              <button className="btn ghost" onClick={addManual}>自己輸入中文並加入</button>
            </>
          )}
          {found && found !== 'none' && (
            <>
              <div className="found">
                <b>{found.w}</b> {found.entry.p && <Respell r={found.entry.p.r} />}
                {found.entry.d.map(([p, z], i) => (
                  <div key={i}>
                    {p && <span className="pos">{p}</span>} {z}
                  </div>
                ))}
              </div>
              <button className="btn" onClick={addFound}>
                {found.inList ? '加入優先學習' : '加入我的單字'}
              </button>
            </>
          )}
        </div>
      )}

      <div className="muted small">{list.length} 個字</div>
      <ul className="list words">
        {list.slice(0, limit).map((w) => (
          <WordRow key={w.w} w={w} st={status(w.w, states, cards)} star={states.get(w.w)?.star === 1} />
        ))}
      </ul>
      {list.length > limit && (
        <button className="btn ghost wide" onClick={() => setLimit((l) => l + PAGE)}>顯示更多</button>
      )}
    </div>
  )
}

function WordRow({ w, st, star }: { w: WordItem; st: string; star: boolean }) {
  return (
    <li onClick={() => go(`/word/${encodeURIComponent(w.w)}`)}>
      <div className="wr-main">
        <b>{w.w}</b>
        {star && <span className="star">★</span>}
        {w.t && <span className="tag toeic sm">僻義</span>}
        <span className={`dot-st ${st}`} />
      </div>
      <div className="wr-zh">{w.t ?? w.d[0]?.[1]}</div>
    </li>
  )
}

export function WordPage({ w }: { w: string }) {
  const { wordMap, reloadWords } = useApp()
  const item = wordMap.get(w)
  const [state, setState] = useState<WordState | undefined>()
  const [card, setCard] = useState<CardRow | undefined>()

  const load = async () => {
    setState(await db.words.get(w))
    setCard(await db.cards.get(vocabCardId(w, 'vr')))
  }
  useEffect(() => {
    load()
  }, [w])

  if (!item) return <Header title="找不到這個字" onBack />

  const patch = async (p: Partial<WordState>) => {
    await patchWord(w, p)
    load()
  }
  const toggleKnown = async () => {
    if (state?.known === 1) {
      await patch({ known: 0 })
    } else {
      await db.cards.bulkDelete([vocabCardId(w, 'vr'), vocabCardId(w, 'va')])
      await patch({ known: 1, pri: 0 })
    }
  }
  const editNote = async () => {
    const v = window.prompt('自訂中文或筆記（留空 = 刪除）', state?.note ?? '')
    if (v === null) return
    await patch({ note: v.trim() || undefined })
  }
  const removeMine = async () => {
    if (!confirm(`刪除「${w}」？`)) return
    await db.userWords.delete(w)
    await db.cards.bulkDelete([vocabCardId(w, 'vr'), vocabCardId(w, 'va')])
    await db.words.delete(w)
    await reloadWords()
    go('/words')
  }

  let statusText = '還沒學'
  if (state?.known === 1) statusText = '已經會了（不會出現在練習裡）'
  else if (card) statusText = `學習中 · 下次複習：${card.due <= Date.now() ? '現在' : formatInterval(card.due - Date.now()) + '後'}`
  else if (state?.pri === 1) statusText = '已排入優先學習'

  return (
    <div>
      <Header
        title=""
        onBack
        right={
          <button className="link star-btn" onClick={() => patch({ star: state?.star === 1 ? 0 : 1 })}>
            {state?.star === 1 ? '★' : '☆'}
          </button>
        }
      />
      <div className="card">
        <WordDetail item={item} note={state?.note} />
      </div>
      <p className="muted small center">{statusText}</p>
      <div className="btn-row stack">
        {!card && state?.known !== 1 && state?.pri !== 1 && (
          <button className="btn" onClick={() => patch({ pri: 1 })}>排入優先學習</button>
        )}
        <button className="btn ghost" onClick={editNote}>✎ {state?.note ? '修改筆記' : '加上自己的中文／筆記'}</button>
        <button className="btn ghost" onClick={toggleKnown}>{state?.known === 1 ? '我其實還不會，重新學習' : '這個字我已經會了'}</button>
        {item.s === 'u' && <button className="btn ghost danger" onClick={removeMine}>刪除這個字</button>}
      </div>
    </div>
  )
}
