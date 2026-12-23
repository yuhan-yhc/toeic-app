import { describe, expect, it } from 'vitest'
import { parseQuestions } from './importParser'
import { interleave, makePlan } from './planner'
import { formatInterval, prevDayKey, streak } from './dates'
import { respellParts } from './words'

describe('parseQuestions (text)', () => {
  it('reads one-option-per-line blocks with answer and explanation', () => {
    const r = parseQuestions(`101. The manager ------- the report yesterday.
(A) review
(B) reviewed
(C) reviewing
(D) reviews
答案：B
解析：yesterday → 過去式
1. 這行是解析的一部分

102. Please contact ______ at the front desk.
(A) we (B) us (C) our (D) ours
Answer: (B)`)
    expect(r.questions).toHaveLength(2)
    expect(r.questions[0]).toMatchObject({ num: 101, ans: 1, opts: ['review', 'reviewed', 'reviewing', 'reviews'] })
    expect(r.questions[0].exp).toContain('過去式')
    expect(r.questions[0].exp).toContain('這行是解析的一部分')
    expect(r.questions[1]).toMatchObject({ num: 102, ans: 1, q: 'Please contact ------- at the front desk.' })
    expect(r.warnings).toHaveLength(0)
  })

  it('takes answers from a separate answer key and full-width punctuation', () => {
    const r = parseQuestions(`１. Sales ------- last year.
（A）rise （B）rose （C）risen （D）rising
2. The store opens ------- 9 A.M.
A. at
B. on
C. in
D. by

解答
1. B  2. A`)
    expect(r.questions.map((q) => q.ans)).toEqual([1, 0])
    expect(r.questions[1].opts).toEqual(['at', 'on', 'in', 'by'])
  })

  it('accepts options on the question line and warns about missing answers', () => {
    const r = parseQuestions(`5. A ------- of the report is attached. (A) copy (B) copies (C) copied (D) copying`)
    expect(r.questions[0].q).toBe('A ------- of the report is attached.')
    expect(r.questions[0].opts).toHaveLength(4)
    expect(r.questions[0].ans).toBeNull()
    expect(r.warnings[0]).toContain('沒有答案')
  })

  it('does not mistake words like "Keyboard" for an answer line', () => {
    const r = parseQuestions(`7. The new
Keyboard ------- are on sale.
(A) model (B) models (C) modeling (D) modeled
Ans: B`)
    expect(r.questions[0].q).toBe('The new Keyboard ------- are on sale.')
    expect(r.questions[0].ans).toBe(1)
  })

  it('reads JSON', () => {
    const r = parseQuestions(JSON.stringify([{ q: 'x ___ y', options: ['a', 'b', 'c', 'd'], answer: 'C' }]))
    expect(r.questions[0]).toMatchObject({ q: 'x ------- y', ans: 2 })
  })
})

describe('makePlan', () => {
  it('fits a 15-minute day', () => {
    const p = makePlan({ minutes: 15, maxNew: 10, dueVocab: 30, done: { rev: 0, neu: 0, q: 0 } })
    expect(p.questionsTarget).toBe(6)
    expect(p.reviewsTarget).toBe(30)
    expect(p.newTarget).toBe(10)
  })

  it('cuts new words when reviews pile up', () => {
    const p = makePlan({ minutes: 10, maxNew: 10, dueVocab: 200, done: { rev: 0, neu: 0, q: 0 } })
    expect(p.newTarget).toBe(0)
    expect(p.remainingReviews).toBeLessThan(200)
  })

  it('counts what is already done', () => {
    const p = makePlan({ minutes: 15, maxNew: 10, dueVocab: 5, done: { rev: 25, neu: 4, q: 6 } })
    expect(p.remainingReviews).toBe(5)
    expect(p.remainingNew).toBe(6)
    expect(p.remainingQuestions).toBe(0)
  })
})

describe('helpers', () => {
  it('interleaves one new item after every three reviews', () => {
    expect(interleave([1, 2, 3, 4, 5], [9, 8])).toEqual([1, 2, 3, 9, 4, 5, 8])
  })
  it('handles day keys and streaks', () => {
    expect(prevDayKey('2026-03-01')).toBe('2026-02-28')
    expect(streak(new Set(['2026-12-09', '2026-12-10', '2026-12-11']), '2026-12-11')).toBe(3)
    expect(streak(new Set(['2026-12-09', '2026-12-10']), '2026-12-11')).toBe(2)
  })
  it('formats intervals', () => {
    expect(formatInterval(5 * 60_000)).toBe('5 分')
    expect(formatInterval(3 * 86400_000)).toBe('3 天')
  })
  it('splits respellings and finds the stressed part', () => {
    expect(respellParts('kəm-PLY')).toEqual([
      { text: 'kəm', stressed: false, sep: '-' },
      { text: 'PLY', stressed: true, sep: '' },
    ])
  })
})
