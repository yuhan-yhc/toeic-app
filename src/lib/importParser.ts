/**
 * Parses multiple-choice questions pasted as text (or given as JSON) into a uniform shape.
 *
 * Text format, one block per question (full-width punctuation is fine):
 *   101. The manager ------- the report yesterday.
 *   (A) review  (B) reviewed  (C) reviewing  (D) reviews
 *   答案：B
 *   解析：yesterday → 過去式
 *
 * Options may be one per line or on one line; "A." / "A)" also work.
 * Answers may instead come from an answer key anywhere in the text: "101. B  102. C" or "101 (B)".
 */
export interface ParsedQuestion {
  num: number
  q: string
  opts: string[]
  ans: number | null
  exp?: string
}

export interface ParseResult {
  questions: ParsedQuestion[]
  warnings: string[]
}

const LETTERS = ['A', 'B', 'C', 'D']

function normalize(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[（]/g, '(')
    .replace(/[）]/g, ')')
    .replace(/[：]/g, ':')
    .replace(/．/g, '.')
    .replace(/[Ａ-Ｄ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/ /g, ' ')
}

const KEY_PAIR = /(\d{1,3})\s*[.)\-:、]?\s*\(?([A-D])\)?(?![A-Za-z])/g
const KEY_LINE = /^(?:\s*\d{1,3}\s*[.)\-:、]?\s*\(?[A-D]\)?(?![A-Za-z])[\s,，;；]*)+$/
const Q_START = /^\s*(?:Q\s*)?(\d{1,3})\s*[.)、:]\s*(.+)$/
const ANSWER = /^\s*(?:答案|正解|解答|Answer|Ans|Key)\s*[:.]?\s*\(?([A-D])\)?(?![A-Za-z])/i
const EXPLAIN = /^\s*(?:解析|解釋|說明|詳解|Explanation)\s*[:.]?\s*(.*)$/i
const OPT_PAREN = /\(([A-D])\)\s*/g
const OPT_LINE = /^\s*([A-D])\s*[.)]\s+(.*)$/
const BLANK = /_{3,}|-{3,}|…{2,}|\.{4,}|\(\s{2,}\)/g

function splitInlineOptions(line: string): { letter: string; text: string }[] | null {
  const marks = [...line.matchAll(OPT_PAREN)]
  if (!marks.length) return null
  const out: { letter: string; text: string }[] = []
  marks.forEach((m, i) => {
    const start = (m.index ?? 0) + m[0].length
    const end = i + 1 < marks.length ? marks[i + 1].index ?? line.length : line.length
    out.push({ letter: m[1], text: line.slice(start, end).trim() })
  })
  return out
}

export function parseQuestionsText(input: string): ParseResult {
  const lines = normalize(input).split('\n')
  const warnings: string[] = []
  const key = new Map<number, number>()
  const qs: (ParsedQuestion & { optMap: Map<string, string>; inExp: boolean })[] = []
  let cur: (typeof qs)[number] | null = null

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    if (KEY_LINE.test(line)) {
      for (const m of line.matchAll(KEY_PAIR)) key.set(Number(m[1]), LETTERS.indexOf(m[2]))
      continue
    }
    const qm = line.match(Q_START)
    // A numbered line inside an explanation ("1. 空格後是名詞") is not a new question
    // unless its number moves forward.
    if (qm && !(cur && cur.inExp && Number(qm[1]) <= cur.num)) {
      cur = { num: Number(qm[1]), q: qm[2].trim(), opts: [], ans: null, optMap: new Map(), inExp: false }
      qs.push(cur)
      const inline = splitInlineOptions(cur.q)
      if (inline && inline[0]) {
        const firstIdx = cur.q.search(/\(A\)/)
        if (firstIdx > 0) {
          for (const o of inline) cur.optMap.set(o.letter, o.text)
          cur.q = cur.q.slice(0, firstIdx).trim()
        }
      }
      continue
    }
    if (!cur) continue

    const am = line.match(ANSWER)
    if (am) {
      cur.ans = LETTERS.indexOf(am[1].toUpperCase())
      const rest = line.slice(am[0].length).replace(/^[\s,，;；]+/, '')
      const em = rest.match(EXPLAIN)
      if (em) {
        cur.exp = em[1]
        cur.inExp = true
      }
      continue
    }
    const em = line.match(EXPLAIN)
    if (em) {
      cur.exp = em[1]
      cur.inExp = true
      continue
    }
    if (cur.inExp) {
      cur.exp = cur.exp ? `${cur.exp}\n${line}` : line
      continue
    }
    const inline = splitInlineOptions(line)
    if (inline && line.trimStart().startsWith('(')) {
      for (const o of inline) cur.optMap.set(o.letter, o.text)
      continue
    }
    const ol = line.match(OPT_LINE)
    if (ol) {
      cur.optMap.set(ol[1], ol[2].trim())
      continue
    }
    if (cur.optMap.size === 0) cur.q = `${cur.q} ${line}`
  }

  const questions: ParsedQuestion[] = []
  for (const c of qs) {
    const opts = LETTERS.map((l) => c.optMap.get(l)).filter((x): x is string => x !== undefined && x !== '')
    if (opts.length < 2) {
      warnings.push(`第 ${c.num} 題找不到選項，已略過`)
      continue
    }
    let ans = c.ans
    if (ans === null && key.has(c.num)) ans = key.get(c.num)!
    if (ans !== null && (ans < 0 || ans >= opts.length)) ans = null
    if (ans === null) warnings.push(`第 ${c.num} 題沒有答案，可以在預覽中點選正確答案`)
    questions.push({
      num: c.num,
      q: c.q.replace(BLANK, '-------').replace(/\s+/g, ' ').trim(),
      opts,
      ans,
      exp: c.exp?.trim() || undefined,
    })
  }
  if (!questions.length) warnings.push('沒有讀到任何題目，請確認格式（題號 + 句子，接著 (A)～(D) 選項）')
  return { questions, warnings }
}

export function parseQuestionsJSON(input: string): ParseResult {
  const warnings: string[] = []
  let data: unknown
  try {
    data = JSON.parse(input)
  } catch {
    return { questions: [], warnings: ['JSON 格式錯誤'] }
  }
  const arr = Array.isArray(data) ? data : (data as { questions?: unknown[] })?.questions
  if (!Array.isArray(arr)) return { questions: [], warnings: ['JSON 需要是題目陣列'] }
  const questions: ParsedQuestion[] = []
  arr.forEach((x, i) => {
    const o = x as Record<string, unknown>
    const q = String(o.q ?? o.question ?? '')
    const opts = (o.opts ?? o.options ?? o.choices) as unknown
    if (!q || !Array.isArray(opts) || opts.length < 2) {
      warnings.push(`第 ${i + 1} 筆缺少題目或選項，已略過`)
      return
    }
    const a = o.ans ?? o.answer
    let ans: number | null = null
    if (typeof a === 'number') ans = a
    else if (typeof a === 'string' && /^[A-Da-d]$/.test(a.trim())) ans = LETTERS.indexOf(a.trim().toUpperCase())
    if (ans !== null && (ans < 0 || ans >= opts.length)) ans = null
    questions.push({
      num: Number(o.num ?? i + 1),
      q: q.replace(BLANK, '-------'),
      opts: opts.map(String),
      ans,
      exp: o.exp || o.explanation ? String(o.exp ?? o.explanation) : undefined,
    })
  })
  return { questions, warnings }
}

export function parseQuestions(input: string): ParseResult {
  const t = input.trim()
  if (t.startsWith('[') || t.startsWith('{')) return parseQuestionsJSON(t)
  return parseQuestionsText(t)
}
