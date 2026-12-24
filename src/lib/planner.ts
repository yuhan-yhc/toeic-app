/**
 * Turns "how many minutes today" into concrete targets.
 * Reviews come before new words: when reviews pile up, fewer new words are introduced,
 * so the daily load stays inside the time the user chose.
 */
export const SEC_PER_REVIEW = 8
export const SEC_PER_NEW = 25
export const SEC_PER_QUESTION = 45
/** one Part 2 item, one Part 3/4 question or one dictation sentence */
export const SEC_PER_LISTEN = 30
/** one Part 6/7 passage, roughly (a double passage takes longer) */
export const SEC_PER_PASSAGE = 150
export const GRAMMAR_SHARE = 0.2
export const LISTEN_SHARE = 0.2
export const READ_SHARE = 0.2

export interface PlanInput {
  minutes: number
  maxNew: number
  /** vocab cards due today that are not done yet */
  dueVocab: number
  done: { rev: number; neu: number; q: number; lis?: number; rd?: number }
}

export interface Plan {
  reviewsTarget: number
  newTarget: number
  questionsTarget: number
  listenTarget: number
  readTarget: number
  remainingReviews: number
  remainingNew: number
  remainingQuestions: number
  remainingListen: number
  remainingRead: number
}

/**
 * Split the day: grammar, listening and reading each take a fixed share (reading only from
 * about 15 minutes up, since one passage is a fixed chunk of time); vocabulary gets the rest.
 */
export function makePlan({ minutes, maxNew, dueVocab, done }: PlanInput): Plan {
  const budget = Math.max(1, minutes) * 60
  const questionsTarget = Math.max(2, Math.round((budget * GRAMMAR_SHARE) / SEC_PER_QUESTION))
  const listenTarget = Math.max(2, Math.round((budget * LISTEN_SHARE) / SEC_PER_LISTEN))
  const readTarget = Math.floor((budget * READ_SHARE) / SEC_PER_PASSAGE)
  const vocabBudget = Math.max(
    60,
    budget - questionsTarget * SEC_PER_QUESTION - listenTarget * SEC_PER_LISTEN - readTarget * SEC_PER_PASSAGE,
  )
  const reviewsCap = Math.floor(vocabBudget / SEC_PER_REVIEW)
  const reviewsTarget = Math.min(done.rev + dueVocab, reviewsCap)
  const left = Math.max(0, vocabBudget - reviewsTarget * SEC_PER_REVIEW)
  const newTarget = Math.min(maxNew, Math.floor(left / SEC_PER_NEW))
  return {
    reviewsTarget,
    newTarget,
    questionsTarget,
    listenTarget,
    readTarget,
    remainingReviews: Math.min(dueVocab, Math.max(0, reviewsTarget - done.rev)),
    remainingNew: Math.max(0, newTarget - done.neu),
    remainingQuestions: Math.max(0, questionsTarget - done.q),
    remainingListen: Math.max(0, listenTarget - (done.lis ?? 0)),
    remainingRead: Math.max(0, readTarget - (done.rd ?? 0)),
  }
}

/** Mix new words into reviews: one new word after every `every` reviews. */
export function interleave<T>(reviews: T[], fresh: T[], every = 3): T[] {
  const out: T[] = []
  let r = 0
  let n = 0
  while (r < reviews.length || n < fresh.length) {
    for (let k = 0; k < every && r < reviews.length; k++) out.push(reviews[r++])
    if (n < fresh.length) out.push(fresh[n++])
  }
  return out
}
