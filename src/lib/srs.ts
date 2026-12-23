import { createEmptyCard, fsrs, generatorParameters, Rating, type Card, type Grade } from 'ts-fsrs'
import { db, type CardRow } from './db'

export { Rating }
export type { Grade }

const vocabScheduler = fsrs(
  generatorParameters({ request_retention: 0.9, maximum_interval: 1825, enable_fuzz: true }),
)
// Missed questions skip the minute-level learning steps: they come back on a later day.
const questionScheduler = fsrs(
  generatorParameters({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: true, enable_short_term: false }),
)
const schedulerFor = (kind: CardRow['kind']) => (kind === 'q' ? questionScheduler : vocabScheduler)

export function toCard(r: CardRow): Card {
  return {
    due: new Date(r.due),
    stability: r.stability,
    difficulty: r.difficulty,
    elapsed_days: r.elapsed_days,
    scheduled_days: r.scheduled_days,
    reps: r.reps,
    lapses: r.lapses,
    state: r.state,
    last_review: r.last_review ? new Date(r.last_review) : undefined,
  } as Card
}

function fromCard(c: Card, base: Pick<CardRow, 'id' | 'kind' | 'ref' | 'created'>): CardRow {
  return {
    ...base,
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? new Date(c.last_review).getTime() : undefined,
  }
}

export function newCardRow(id: string, kind: CardRow['kind'], ref: string, due: Date = new Date()): CardRow {
  return fromCard(createEmptyCard(due), { id, kind, ref, created: Date.now() })
}

/** Due time for each grade, for the labels under the rating buttons. */
export function preview(row: CardRow, now = new Date()): Record<Grade, number> {
  const rec = schedulerFor(row.kind).repeat(toCard(row), now)
  return {
    [Rating.Again]: rec[Rating.Again].card.due.getTime(),
    [Rating.Hard]: rec[Rating.Hard].card.due.getTime(),
    [Rating.Good]: rec[Rating.Good].card.due.getTime(),
    [Rating.Easy]: rec[Rating.Easy].card.due.getTime(),
  } as Record<Grade, number>
}

/** Apply a grade, save the card and a log row. Returns the updated card. */
export async function rate(row: CardRow, grade: Grade, now = new Date()): Promise<CardRow> {
  const next = schedulerFor(row.kind).next(toCard(row), now, grade).card
  const updated = fromCard(next, row)
  await db.transaction('rw', db.cards, db.vlog, async () => {
    await db.cards.put(updated)
    await db.vlog.add({ cardId: row.id, rating: grade, at: now.getTime() })
  })
  return updated
}

export const vocabCardId = (w: string, kind: 'vr' | 'va') => `${kind}:${w}`
export const questionCardId = (qid: string) => `q:${qid}`
