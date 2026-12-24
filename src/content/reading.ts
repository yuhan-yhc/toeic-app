/** Shared types for Part 6 / Part 7 passages (content in part6.ts and part7.ts). */
import type { Level } from './part34'

export interface Para { en: string; zh: string }

export interface Doc {
  /** e.g. 電子郵件, 公告 */
  kind: string
  /** header lines shown above the text: To / From / Subject, a title, etc. */
  head: string[]
  paras: Para[]
}

export interface ReadQ {
  id: string
  /** empty for a Part 6 blank: the question is the blank itself */
  q: string
  qzh: string
  opts: string[]
  ans: number
  why: string[]
  /** evidence: document and paragraph index */
  ev: { d: number; p: number }[]
}

export interface Passage {
  id: string
  part: 6 | 7
  level: Level
  title: string
  docs: Doc[]
  qs: ReadQ[]
}

/** Part 6 blanks are written {1}…{4} in the English text. */
export const BLANK_RE = /\{(\d)\}/g
/** Part 7 sentence-position markers [1]…[4]. */
export const MARK_RE = /\[(\d)\]/g

export function parseEv(ev: (number | string)[]): { d: number; p: number }[] {
  return ev.map((e) => {
    if (typeof e === 'number') return { d: 0, p: e }
    const [d, p] = e.split('.').map(Number)
    return { d, p }
  })
}

const ORDERED = /^(\$?\d|\[\d\]|Nothing$|(January|February|March|April|May|June|July|August|September|October|November|December) )/

/**
 * Content was written with the key often in the same slot; rotate the options so answers spread
 * over A-D. Options that read as an ordered list (times, prices, dates, [1]-[4]) keep their order.
 */
export function balance<T extends { opts: string[]; ans: number; why: string[] }>(q: T, seed: number): T {
  if (q.opts.every((o) => ORDERED.test(o))) return q
  const n = q.opts.length
  const r = (seed * 5 + 1) % n
  if (r === 0) return q
  const rot = <X,>(a: X[]) => a.map((_, i) => a[(i - r + n) % n])
  return { ...q, opts: rot(q.opts), why: rot(q.why), ans: (q.ans + r) % n }
}
