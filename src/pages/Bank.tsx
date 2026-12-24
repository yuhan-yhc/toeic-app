import { useEffect, useState } from 'react'
import { go } from '../App'
import { Header } from '../components/ui'
import { db, type QSet } from '../lib/db'
import { parseQuestions, type ParsedQuestion } from '../lib/importParser'
import { seenQuestionIds } from '../lib/study'

const L = ['A', 'B', 'C', 'D']

const SAMPLE = `101. The manager ------- the report yesterday.
(A) review
(B) reviewed
(C) reviewing
(D) reviews
答案：B
解析：yesterday → 過去式

102. Please contact ------- at the front desk.
(A) we (B) us (C) our (D) ours
答案：B`

export default function Bank() {
  const [sets, setSets] = useState<(QSet & { seen: number; usable: number })[] | null>(null)

  const load = async () => {
    const all = await db.qsets.orderBy('created').reverse().toArray()
    const seen = await seenQuestionIds()
    const out = []
    for (const s of all) {
      const qs = await db.uq.where('setId').equals(s.id).toArray()
      out.push({ ...s, seen: qs.filter((q) => seen.has(q.id)).length, usable: qs.filter((q) => q.ans !== null).length })
    }
    setSets(out)
  }
  useEffect(() => {
    load()
  }, [])

  const remove = async (s: QSet) => {
    if (!confirm(`刪除「${s.name}」和它的 ${s.count} 題？`)) return
    const ids = (await db.uq.where('setId').equals(s.id).primaryKeys()) as string[]
    await db.transaction('rw', db.uq, db.qsets, db.cards, async () => {
      await db.uq.bulkDelete(ids)
      await db.cards.bulkDelete(ids.map((id) => `q:${id}`))
      await db.qsets.delete(s.id)
    })
    load()
  }

  return (
    <div>
      <Header title="題庫" onBack={() => go('/grammar')} />
      <div className="card">
        <p>
          把你手上的題目（例如買的多益題本）貼進來練習。題目只存在這支手機裡，不會上傳。
        </p>
        <button className="btn" onClick={() => go('/bank/import')}>＋ 匯入題目</button>
      </div>
      {sets && sets.length === 0 && <p className="muted center">還沒有匯入的題目。</p>}
      {sets?.map((s) => (
        <div key={s.id} className="card task">
          <div className="task-head">
            <span className="task-icon">📝</span>
            <div className="grow">
              <div className="task-title">{s.name}</div>
              <div className="muted">
                {s.count} 題 · 做過 {s.seen} 題{s.usable < s.count && ` · ${s.count - s.usable} 題缺答案`}
              </div>
            </div>
          </div>
          <div className="btn-row">
            <button className="btn" disabled={s.usable === 0} onClick={() => go(`/quiz/set/${s.id}`)}>練習</button>
            <button className="btn ghost danger" onClick={() => remove(s)}>刪除</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ImportPage() {
  const [text, setText] = useState('')
  const [name, setName] = useState(() => `題組 ${new Date().toLocaleDateString('zh-TW')}`)
  const [parsed, setParsed] = useState<ParsedQuestion[] | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  const [showHelp, setShowHelp] = useState(false)

  const parse = () => {
    const r = parseQuestions(text)
    setParsed(r.questions)
    setWarnings(r.warnings)
  }

  const onFile = async (f: File | undefined) => {
    if (!f) return
    setText(await f.text())
    setParsed(null)
  }

  const setAns = (i: number, a: number) => {
    setParsed((p) => p && p.map((q, k) => (k === i ? { ...q, ans: a } : q)))
  }

  const save = async () => {
    if (!parsed?.length) return
    const id = `s${Date.now().toString(36)}`
    await db.transaction('rw', db.qsets, db.uq, async () => {
      await db.qsets.put({ id, name: name.trim() || '匯入題', created: Date.now(), count: parsed.length })
      await db.uq.bulkPut(
        parsed.map((q, i) => ({ id: `u:${id}:${i}`, setId: id, num: q.num, q: q.q, opts: q.opts, ans: q.ans, exp: q.exp })),
      )
    })
    go('/bank')
  }

  return (
    <div>
      <Header title="匯入題目" onBack />
      <div className="card">
        <label className="field">
          <span>題組名稱</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>貼上題目</span>
          <textarea
            rows={10}
            value={text}
            placeholder={SAMPLE}
            onChange={(e) => {
              setText(e.target.value)
              setParsed(null)
            }}
          />
        </label>
        <div className="btn-row">
          <label className="btn ghost file">
            選擇檔案（.txt / .json）
            <input type="file" accept=".txt,.json,text/plain,application/json" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <button className="btn" disabled={!text.trim()} onClick={parse}>讀取</button>
        </div>
        <button className="link" onClick={() => setShowHelp((v) => !v)}>{showHelp ? '收起格式說明' : '格式說明'}</button>
        {showHelp && (
          <div className="help-box">
            <p>每題一段：題號 + 句子，接著 (A)～(D) 選項（一行一個或全在同一行都可以），再寫「答案：B」，可選擇加「解析：…」。</p>
            <p>答案也可以集中寫在最後，例如：<code>101. B　102. C</code></p>
            <p>空格可以用 ------- 或 _____ 表示。全形括號、全形字母都可以。</p>
            <pre>{SAMPLE}</pre>
          </div>
        )}
      </div>

      {parsed && (
        <div className="card">
          <b>讀到 {parsed.length} 題</b>
          {warnings.map((w, i) => (
            <p key={i} className="warn">⚠️ {w}</p>
          ))}
          <ol className="preview">
            {parsed.map((q, i) => (
              <li key={i} className={q.ans === null ? 'missing' : ''}>
                <div>
                  <small className="muted">#{q.num}</small> {q.q}
                </div>
                <div className="opt-pick">
                  {q.opts.map((o, k) => (
                    <button key={k} className={q.ans === k ? 'on' : ''} onClick={() => setAns(i, k)}>
                      ({L[k]}) {o}
                    </button>
                  ))}
                </div>
                {q.ans === null && <small className="warn">點選正確答案</small>}
              </li>
            ))}
          </ol>
          <button className="btn big wide" disabled={!parsed.length} onClick={save}>儲存 {parsed.length} 題</button>
        </div>
      )}
    </div>
  )
}
