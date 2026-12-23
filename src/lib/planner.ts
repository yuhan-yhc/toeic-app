/**
 * Turns "how many minutes today" into concrete targets.
 * Reviews come before new words: when reviews pile up, fewer new words are introduced,
 * so the daily load stays inside the time the user chose.
 */
export const SEC_PER_REVIEW = 8
export const SEC_PER_NEW = 25
export const SEC_PER_QUESTION = 45
export const GRAMMAR_SHARE = 0.3

export interface PlanInput {
  minutes: number
  maxNew: number
  /** vocab cards due today that are not done yet */
  dueVocab: number
  done: { rev: number; neu: number; q: number }
}

export interface Plan {
  reviewsTarget: number
  newTarget: number
  questionsTarget: number
  remainingReviews: number
  remainingNew: number
  remainingQuestions: number
}

export function makePlan({ minutes, maxNew, dueVocab, done }: PlanInput): Plan {
  const budget = Math.max(1, minutes) * 60
  const questionsTarget = Math.max(2, Math.round((budget * GRAMMAR_SHARE) / SEC_PER_QUESTION))
  const vocabBudget = budget - questionsTarget * SEC_PER_QUESTION
  const reviewsCap = Math.floor(vocabBudget / SEC_PER_REVIEW)
  const reviewsTarget = Math.min(done.rev + dueVocab, reviewsCap)
  const left = Math.max(0, vocabBudget - reviewsTarget * SEC_PER_REVIEW)
  const newTarget = Math.min(maxNew, Math.floor(left / SEC_PER_NEW))
  return {
    reviewsTarget,
    newTarget,
    questionsTarget,
    remainingReviews: Math.min(dueVocab, Math.max(0, reviewsTarget - done.rev)),
    remainingNew: Math.max(0, newTarget - done.neu),
    remainingQuestions: Math.max(0, questionsTarget - done.q),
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
