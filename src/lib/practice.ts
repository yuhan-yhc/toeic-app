/** Listening and reading practice: what to do today, set progress, dictation items. */
import { PART2, P2_BY_ID, type P2Item } from '../content/part2'
import { PART34, P34_BY_ID, type P34Set } from '../content/part34'
import { PART6 } from '../content/part6'
import { PART7 } from '../content/part7'
import type { Passage } from '../content/reading'
import { dayKey, nextDayStart } from './dates'
import { bumpDay, db } from './db'
import { dueQuestionCards, seenQuestionIds } from './study'
import type { WordItem } from './words'

// ---------------------------------------------------------------- reading ---

/** Part 6 and Part 7 passages in study order: easy first, Part 6 and Part 7 alternating within a level. */
export const PASSAGES: Passage[] = (() => {
  const out: Passage[] = []
  for (const level of [1, 2, 3] as const) {
    const a = PART6.filter((p) => p.level === level)
    const b = PART7.filter((p) => p.level === level)
    // a few Part 7 single passages per Part 6 passage, double passages last
    const singles = b.filter((p) => p.docs.length === 1)
    const doubles = b.filter((p) => p.docs.length > 1)
    let i = 0
    let j = 0
    while (i < a.length || j < singles.length) {
      if (i < a.length) out.push(a[i++])
      for (let k = 0; k < 2 && j < singles.length; k++) out.push(singles[j++])
    }
    out.push(...doubles)
  }
  return out
})()
export const PASSAGE_BY_ID = new Map(PASSAGES.map((p) => [p.id, p]))

/** Target seconds for a passage: Part 6 about 2 minutes, Part 7 about 1 minute per question. */
export function passageTarget(p: Passage): number {
  return p.part === 6 ? 120 : p.qs.length * 60
}

export interface SetProgress { seen: boolean; due: number; missed: number; lastOk: number | null }

/** Per set (Part 3/4 set or passage): seen, how many of its questions are due again, last score. */
export async function setProgress(sets: { id: string; qs: { id: string }[] }[]): Promise<Map<string, SetProgress>> {
  const end = nextDayStart()
  const cards = await db.cards.where('kind').equals('q').toArray()
  const logs = await db.qlog.toArray()
  const byQ = new Map<string, { ok: number; at: number }>()
  for (const l of logs) {
    const prev = byQ.get(l.qid)
    if (!prev || l.at > prev.at) byQ.set(l.qid, { ok: l.ok, at: l.at })
  }
  const cardBy = new Map(cards.map((c) => [c.ref, c]))
  const out = new Map<string, SetProgress>()
  for (const s of sets) {
    const last = s.qs.map((q) => byQ.get(q.id))
    const seen = last.some(Boolean)
    out.set(s.id, {
      seen,
      due: s.qs.filter((q) => (cardBy.get(q.id)?.due ?? Infinity) < end).length,
      missed: s.qs.filter((q) => cardBy.has(q.id)).length,
      lastOk: seen ? last.filter((x) => x?.ok).length : null,
    })
  }
  return out
}

/** Today's passage: one with missed questions due first, else the next unseen one. */
export async function nextPassage(): Promise<Passage | null> {
  const prog = await setProgress(PASSAGES)
  return PASSAGES.find((p) => prog.get(p.id)!.due > 0) ?? PASSAGES.find((p) => !prog.get(p.id)!.seen) ?? null
}

export async function finishPassage() {
  await bumpDay(dayKey(), { rd: 1 })
}

// -------------------------------------------------------------- listening ---

export { PART2, PART34, P2_BY_ID, P34_BY_ID }
export type { P2Item, P34Set }

/** Part 2 items for a session: due reviews first, then unseen in order. */
export async function part2Queue(n: number, mode: 'daily' | 'all' | 'wrong'): Promise<P2Item[]> {
  const due = (await dueQuestionCards(new Date(), 'listen')).map((c) => P2_BY_ID.get(c.ref)).filter((x): x is P2Item => !!x)
  if (mode === 'wrong') return due
  const seen = await seenQuestionIds()
  const fresh = PART2.filter((x) => !seen.has(x.id) && !due.includes(x))
  if (mode === 'all') return [...fresh, ...PART2.filter((x) => seen.has(x.id) && !due.includes(x)), ...due].slice(0, n)
  return [...due, ...fresh].slice(0, n)
}

export async function part34Due(): Promise<P34Set[]> {
  const prog = await setProgress(PART34)
  return PART34.filter((s) => prog.get(s.id)!.due > 0)
}

// -------------------------------------------------------------- dictation ---

export interface DictItem {
  word: string
  en: string
  zh: string
  /** token indexes (in tokens()) that are blanks */
  blanks: number[]
}

const TOKEN = /([A-Za-z0-9]+(?:['’][A-Za-z]+)*)/

/** Split into words and the text between them, keeping everything so the sentence can be rebuilt. */
export function tokens(s: string): { t: string; word: boolean }[] {
  return s
    .split(TOKEN)
    .filter((x) => x !== '')
    .map((t) => ({ t, word: TOKEN.test(t) && /^[A-Za-z0-9]/.test(t) }))
}

/** Lower-case, straight quotes, letters/digits/apostrophes only. */
export function normWord(s: string): string {
  return s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']/g, '')
}

const EXPAND: Record<string, string> = {
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "i'm": 'i am', "it's": 'it is', "you're": 'you are',
  "we're": 'we are', "they're": 'they are', "i've": 'i have', "i'll": 'i will', "that's": 'that is',
}

/** Is a typed answer the same word? Tolerates case, punctuation, curly quotes and spelled-out contractions. */
export function sameWord(typed: string, answer: string): boolean {
  const a = normWord(answer)
  const t = typed.trim().toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ')
  if (t.replace(/ /g, '') === a) return true
  return EXPAND[a] !== undefined && (t === EXPAND[a] || (a === "can't" && t === 'can not'))
}

const STOP = new Set('the a an and or but of to in on at for with from by is are was were be been it this that these those i you he she we they my your his her our their me him us them do does did not no yes have has had will would can could should may might there here what which who when where why how very just so as if than then too also about into over'.split(' '))

/** Build a cloze item from a word's example: blank the word itself (or a form of it), plus one more on long sentences. */
export function makeDict(w: WordItem): DictItem | null {
  if (!w.e) return null
  const [en, zh] = w.e
  const tk = tokens(en)
  const words = tk.map((x, i) => ({ ...x, i })).filter((x) => x.word)
  if (words.length < 4 || words.length > 12) return null
  const forms = new Set([w.w, ...(w.f ?? []).map((f) => f[1])].map(normWord))
  const hit = words.find((x) => forms.has(normWord(x.t)))
  if (!hit) return null
  const blanks = [hit.i]
  if (words.length >= 8) {
    const other = words
      .filter((x) => x.i !== hit.i && x.t.length >= 5 && !STOP.has(normWord(x.t)) && !/\d/.test(x.t) && !/^[A-Z]/.test(x.t))
      .sort((a, b) => b.t.length - a.t.length)[0]
    if (other) blanks.push(other.i)
  }
  return { word: w.w, en, zh, blanks: blanks.sort((a, b) => a - b) }
}

/** Dictation items: words being studied first (most recently started), then list order. */
export async function dictationQueue(words: WordItem[], wordMap: Map<string, WordItem>, n: number): Promise<DictItem[]> {
  const cards = await db.cards.where('kind').equals('vr').toArray()
  cards.sort((a, b) => b.created - a.created)
  const studied = cards.map((c) => wordMap.get(c.ref)).filter((x): x is WordItem => !!x)
  const seen = new Set<string>()
  const out: DictItem[] = []
  for (const w of [...studied, ...words.filter((x) => x.i >= 0)]) {
    if (out.length >= n) break
    if (seen.has(w.w)) continue
    seen.add(w.w)
    const d = makeDict(w)
    if (d) out.push(d)
  }
  return out
}

/** Four Chinese meanings for "聽句選意": the right one and three of similar length. */
export function meaningOptions(item: DictItem, pool: DictItem[], rnd = Math.random): { opts: string[]; ans: number } {
  const others = pool
    .filter((x) => x.zh !== item.zh)
    .map((x) => ({ zh: x.zh, d: Math.abs(x.zh.length - item.zh.length) + rnd() * 4 }))
    .sort((a, b) => a.d - b.d)
  const picks: string[] = []
  for (const o of others) {
    if (picks.length >= 3) break
    if (!picks.includes(o.zh)) picks.push(o.zh)
  }
  const ans = Math.floor(rnd() * (picks.length + 1))
  const opts = [...picks]
  opts.splice(ans, 0, item.zh)
  return { opts, ans }
}

export async function countListen(ok: boolean) {
  await bumpDay(dayKey(), { lis: 1, lisok: ok ? 1 : 0 })
}
