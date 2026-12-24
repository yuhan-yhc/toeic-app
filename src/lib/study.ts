import { ALL_QUESTIONS, QUESTION_BY_ID, TOPICS, TOPIC_BY_ID } from '../content/grammar'
import { dayKey, nextDayStart, streak } from './dates'
import { bumpDay, db, getDay, getKV, type CardRow, type UQuestion, type WordState } from './db'
import { makePlan, type Plan } from './planner'
import { newCardRow, questionCardId, rate, Rating } from './srs'
import type { Settings } from './settings'
import type { WordItem } from './words'

/** Target seconds per Part 5 question on the real test (about 30 questions in 10 minutes). */
export const PART5_PACE = 20

// ------------------------------------------------------------------ today ---

export async function dueVocabCards(now = new Date()): Promise<CardRow[]> {
  const rows = await db.cards.where('due').below(nextDayStart(now)).toArray()
  return rows.filter((r) => r.kind !== 'q').sort((a, b) => a.due - b.due)
}

/** Which part of the app a question id belongs to: g:/u: grammar, l2:/l3: listening, r6:/r7: reading. */
export type Area = 'grammar' | 'listen' | 'read'
export function areaOf(qid: string): Area {
  if (qid.startsWith('l')) return 'listen'
  if (qid.startsWith('r')) return 'read'
  return 'grammar'
}

export async function dueQuestionCards(now = new Date(), area: Area | null = 'grammar'): Promise<CardRow[]> {
  const rows = await db.cards.where('due').below(nextDayStart(now)).toArray()
  return rows.filter((r) => r.kind === 'q' && (area === null || areaOf(r.ref) === area)).sort((a, b) => a.due - b.due)
}

export async function todayMinutes(settings: Settings): Promise<number> {
  return getKV<number>(`minutes:${dayKey()}`, settings.minutes)
}

export interface TodayStatus {
  day: string
  minutes: number
  plan: Plan
  done: { rev: number; neu: number; q: number; qok: number; lis: number; lisok: number; rd: number }
  dueVocab: number
  dueQuestions: number
  streak: number
}

export interface Extra { neu: number; q: number; lis: number }

export async function todayStatus(settings: Settings): Promise<TodayStatus> {
  const day = dayKey()
  const [done, due, dueQ, minutes, days] = await Promise.all([
    getDay(day),
    dueVocabCards(),
    dueQuestionCards(),
    todayMinutes(settings),
    db.days.toArray(),
  ])
  const extraToday: Extra = { neu: 0, q: 0, lis: 0, ...(await getKV<Partial<Extra>>(`extra:${day}`, {})) }
  const plan = makePlan({ minutes, maxNew: settings.maxNew, dueVocab: due.length, done })
  plan.newTarget += extraToday.neu
  plan.remainingNew = Math.max(0, plan.newTarget - done.neu)
  plan.questionsTarget += extraToday.q
  plan.remainingQuestions = Math.max(0, plan.questionsTarget - done.q)
  plan.listenTarget += extraToday.lis
  plan.remainingListen = Math.max(0, plan.listenTarget - done.lis)
  const active = new Set(days.filter((d) => d.rev + d.neu + d.q + (d.lis ?? 0) + (d.rd ?? 0) > 0).map((d) => d.day))
  return {
    day,
    minutes,
    plan,
    done,
    dueVocab: due.length,
    dueQuestions: dueQ.length,
    streak: streak(active, day),
  }
}

// ------------------------------------------------------------- new words ---

/** Words to introduce next: flagged (pri) first, then user-added, then list order. */
export function pickNewWords(
  words: WordItem[],
  states: Map<string, WordState>,
  haveCard: Set<string>,
  n: number,
): WordItem[] {
  if (n <= 0) return []
  const pool = words.filter((w) => !haveCard.has(w.w) && states.get(w.w)?.known !== 1)
  pool.sort((a, b) => (states.get(b.w)?.pri ?? 0) - (states.get(a.w)?.pri ?? 0) || a.i - b.i)
  return pool.slice(0, n)
}

export async function wordsWithCards(): Promise<Set<string>> {
  const keys = await db.cards.where('kind').equals('vr').toArray()
  return new Set(keys.map((k) => k.ref))
}

// ------------------------------------------------------------- questions ---

/** A question ready to show: built-in (with per-option notes) or imported. */
export interface QItem {
  id: string
  q: string
  opts: string[]
  ans: number | null
  zh?: string
  why?: string[]
  exp?: string
  topic?: string
  label: string
}

export function uqToItem(u: UQuestion, setName: string): QItem {
  return { id: u.id, q: u.q, opts: u.opts, ans: u.ans, exp: u.exp, label: `${setName} #${u.num}` }
}

export async function questionById(id: string): Promise<QItem | null> {
  const b = QUESTION_BY_ID.get(id)
  if (b) return { ...b, label: TOPIC_BY_ID.get(b.topic)?.title ?? '' }
  const u = await db.uq.get(id)
  if (!u) return null
  const set = await db.qsets.get(u.setId)
  return uqToItem(u, set?.name ?? '匯入題')
}

export async function seenQuestionIds(): Promise<Set<string>> {
  const keys = await db.qlog.orderBy('qid').uniqueKeys()
  return new Set(keys as string[])
}

/** Daily mix: missed questions that are due, then unseen built-in by topic order, then unseen imported. */
export async function dailyQuestions(n: number): Promise<QItem[]> {
  if (n <= 0) return []
  const out: QItem[] = []
  for (const c of await dueQuestionCards()) {
    if (out.length >= n) break
    const q = await questionById(c.ref)
    if (q && q.ans !== null) out.push(q)
  }
  const seen = await seenQuestionIds()
  for (const q of ALL_QUESTIONS) {
    if (out.length >= n) break
    if (!seen.has(q.id) && !out.some((x) => x.id === q.id)) out.push({ ...q, label: TOPIC_BY_ID.get(q.topic)!.title })
  }
  if (out.length < n) {
    const sets = new Map((await db.qsets.toArray()).map((s) => [s.id, s.name]))
    const imported = (await db.uq.toArray()).sort((a, b) => a.setId.localeCompare(b.setId) || a.num - b.num)
    for (const u of imported) {
      if (out.length >= n) break
      if (u.ans !== null && !seen.has(u.id)) out.push(uqToItem(u, sets.get(u.setId) ?? '匯入題'))
    }
  }
  return out
}

export function topicQuestions(topicId: string, seen: Set<string>): QItem[] {
  const t = TOPIC_BY_ID.get(topicId)
  if (!t) return []
  const items = t.questions.map((q) => ({ ...q, label: t.title }))
  return [...items.filter((q) => !seen.has(q.id)), ...items.filter((q) => seen.has(q.id))]
}

export async function setQuestions(setId: string): Promise<QItem[]> {
  const set = await db.qsets.get(setId)
  const rows = (await db.uq.where('setId').equals(setId).toArray()).filter((u) => u.ans !== null)
  rows.sort((a, b) => a.num - b.num)
  const seen = await seenQuestionIds()
  const items = rows.map((u) => uqToItem(u, set?.name ?? '匯入題'))
  return [...items.filter((q) => !seen.has(q.id)), ...items.filter((q) => seen.has(q.id))]
}

export async function wrongQuestions(onlyDue: boolean): Promise<QItem[]> {
  const cards = onlyDue ? await dueQuestionCards() : await db.cards.where('kind').equals('q').toArray()
  const out: QItem[] = []
  for (const c of cards) {
    const q = await questionById(c.ref)
    if (q && q.ans !== null) out.push(q)
  }
  return out
}

/**
 * Record an answer. A miss creates (or resets) a review card so the question comes back;
 * an answer to a question that already has a card moves that card along.
 */
export async function recordAnswer(q: { id: string; ans: number | null }, choice: number) {
  const ok = choice === q.ans
  const now = new Date()
  await db.qlog.add({ qid: q.id, ok: ok ? 1 : 0, choice, at: now.getTime() })
  const area = areaOf(q.id)
  // reading counts whole passages (see finishPassage), not single questions
  if (area === 'grammar') await bumpDay(dayKey(now), { q: 1, qok: ok ? 1 : 0 })
  else if (area === 'listen') await bumpDay(dayKey(now), { lis: 1, lisok: ok ? 1 : 0 })
  const id = questionCardId(q.id)
  const existing = await db.cards.get(id)
  if (existing) {
    await rate(existing, ok ? Rating.Good : Rating.Again, now)
  } else if (!ok) {
    await rate(newCardRow(id, 'q', q.id, now), Rating.Again, now)
  }
  return ok
}

export interface TopicStat { id: string; total: number; seen: number; correct: number; attempts: number }

export async function topicStats(): Promise<Map<string, TopicStat>> {
  const logs = await db.qlog.toArray()
  const out = new Map<string, TopicStat>()
  for (const t of TOPICS) out.set(t.id, { id: t.id, total: t.questions.length, seen: 0, correct: 0, attempts: 0 })
  const seen = new Set<string>()
  for (const l of logs) {
    const q = QUESTION_BY_ID.get(l.qid)
    if (!q) continue
    const s = out.get(q.topic)!
    s.attempts++
    s.correct += l.ok
    if (!seen.has(l.qid)) {
      seen.add(l.qid)
      s.seen++
    }
  }
  return out
}
