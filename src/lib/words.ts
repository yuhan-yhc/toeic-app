import { db, type UserWord, type WordState } from './db'

export interface Pron {
  /** respelling, syllables joined by "-", stressed syllable in CAPS: "kəm-PLY" */
  r: string
  n: number
  st: number
  /** spelled syllables when they could be split reliably: ["com", "ply"] */
  sy?: string[]
  label?: string
  alt?: { r: string; st: number; label?: string }
}

export interface WordItem {
  w: string
  /** order in the study queue (lower = sooner); user-added words are negative */
  i: number
  /** n = NGSL, t = TOEIC list, x = extra, u = added by user */
  s: 'n' | 't' | 'x' | 'u'
  d: [string, string][]
  /** TOEIC-specific meaning of a familiar word */
  t?: string
  p?: Pron
  f?: [string, string][]
  e?: [string, string]
}

export interface DictEntry { d: [string, string][]; p?: Pron }

const base = import.meta.env.BASE_URL

let wordsPromise: Promise<WordItem[]> | null = null
export function loadBaseWords(): Promise<WordItem[]> {
  wordsPromise ??= fetch(`${base}data/words.json`).then((r) => {
    if (!r.ok) throw new Error(`words.json ${r.status}`)
    return r.json()
  })
  return wordsPromise
}

let dictPromise: Promise<{ words: Record<string, DictEntry>; lemma: Record<string, string> }> | null = null
export function loadDict() {
  dictPromise ??= fetch(`${base}data/dict.json`).then((r) => {
    if (!r.ok) throw new Error(`dict.json ${r.status}`)
    return r.json()
  })
  return dictPromise
}

export function userWordToItem(u: UserWord): WordItem {
  return { w: u.w, i: -u.created, s: 'u', d: u.d, p: u.p, f: u.f, e: u.e }
}

/** Study list = shipped words + words the user added. */
export async function loadAllWords(): Promise<WordItem[]> {
  const [baseWords, mine] = await Promise.all([loadBaseWords(), db.userWords.toArray()])
  const have = new Set(baseWords.map((x) => x.w))
  return [...mine.filter((u) => !have.has(u.w)).map(userWordToItem), ...baseWords]
}

export async function lookupWord(
  raw: string,
  studyMap: Map<string, WordItem>,
): Promise<{ w: string; entry: DictEntry; inList: boolean } | null> {
  const q = raw.trim().toLowerCase()
  if (!q) return null
  const inList = studyMap.get(q)
  if (inList) return { w: q, entry: inList, inList: true }
  const dict = await loadDict()
  if (dict.words[q]) return { w: q, entry: dict.words[q], inList: false }
  const lemma = dict.lemma[q]
  if (lemma) {
    const hit = studyMap.get(lemma)
    if (hit) return { w: lemma, entry: hit, inList: true }
    if (dict.words[lemma]) return { w: lemma, entry: dict.words[lemma], inList: false }
  }
  return null
}

export async function wordStates(): Promise<Map<string, WordState>> {
  const rows = await db.words.toArray()
  return new Map(rows.map((r) => [r.w, r]))
}

export async function patchWord(w: string, patch: Partial<WordState>) {
  await db.transaction('rw', db.words, async () => {
    const cur = (await db.words.get(w)) ?? { w }
    await db.words.put({ ...cur, ...patch, w })
  })
}

/** Split a respelling into parts, flagging the stressed (upper-case) ones. */
export function respellParts(r: string): { text: string; stressed: boolean; sep: string }[] {
  const out: { text: string; stressed: boolean; sep: string }[] = []
  const re = /([^-\s]+)([-\s]?)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(r))) {
    const text = m[1]
    const letters = text.replace(/[^A-Za-z]/g, '')
    out.push({ text, stressed: letters.length > 0 && letters === letters.toUpperCase(), sep: m[2] })
  }
  return out
}
