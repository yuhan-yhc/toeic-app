import Dexie, { type Table } from 'dexie'
import type { Pron } from './words'

/** One spaced-repetition card. kind: vr = word→中文, va = audio→中文, q = a missed question. */
export interface CardRow {
  id: string
  kind: 'vr' | 'va' | 'q'
  ref: string
  due: number
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  reps: number
  lapses: number
  state: number
  last_review?: number
  created: number
}

/** Per-word flags. Dexie cannot index booleans, so flags are 0/1. */
export interface WordState {
  w: string
  known?: 0 | 1
  pri?: 0 | 1
  star?: 0 | 1
  note?: string
}

export interface UserWord {
  w: string
  d: [string, string][]
  p?: Pron
  f?: [string, string][]
  e?: [string, string]
  created: number
}

export interface QLog { id?: number; qid: string; ok: 0 | 1; choice: number; at: number }
export interface VLog { id?: number; cardId: string; rating: number; at: number }
/** Per-day counters. lis/lisok/rd were added later, so old rows may lack them. */
export interface DayRow { day: string; rev: number; neu: number; q: number; qok: number; lis?: number; lisok?: number; rd?: number }
export interface QSet { id: string; name: string; created: number; count: number }
export interface UQuestion {
  id: string
  setId: string
  num: number
  q: string
  opts: string[]
  ans: number | null
  exp?: string
}
export interface KV { k: string; v: unknown }

class AppDB extends Dexie {
  cards!: Table<CardRow, string>
  words!: Table<WordState, string>
  userWords!: Table<UserWord, string>
  qlog!: Table<QLog, number>
  vlog!: Table<VLog, number>
  days!: Table<DayRow, string>
  qsets!: Table<QSet, string>
  uq!: Table<UQuestion, string>
  kv!: Table<KV, string>

  constructor() {
    super('toeic900')
    this.version(1).stores({
      cards: 'id, kind, due, ref',
      words: 'w, known, pri, star',
      userWords: 'w, created',
      qlog: '++id, qid, at',
      vlog: '++id, cardId, at',
      days: 'day',
      qsets: 'id, created',
      uq: 'id, setId',
      kv: 'k',
    })
  }
}

export const db = new AppDB()

export const TABLES = ['cards', 'words', 'userWords', 'qlog', 'vlog', 'days', 'qsets', 'uq', 'kv'] as const

export async function getKV<T>(k: string, fallback: T): Promise<T> {
  const row = await db.kv.get(k)
  return row === undefined ? fallback : (row.v as T)
}

export async function setKV(k: string, v: unknown) {
  await db.kv.put({ k, v })
}

export async function bumpDay(day: string, patch: Partial<Omit<DayRow, 'day'>>) {
  await db.transaction('rw', db.days, async () => {
    const row = (await db.days.get(day)) ?? { day, rev: 0, neu: 0, q: 0, qok: 0 }
    for (const [k, v] of Object.entries(patch)) {
      const r = row as unknown as Record<string, number>
      r[k] = (r[k] ?? 0) + (v as number)
    }
    await db.days.put(row)
  })
}

export async function getDay(day: string): Promise<Required<DayRow>> {
  return { day, rev: 0, neu: 0, q: 0, qok: 0, lis: 0, lisok: 0, rd: 0, ...(await db.days.get(day)) }
}
