import { describe, expect, it } from 'vitest'
import { ALL_QUESTIONS, TOPICS } from './grammar'

describe('built-in grammar content', () => {
  it('has unique question ids', () => {
    expect(new Set(ALL_QUESTIONS.map((q) => q.id)).size).toBe(ALL_QUESTIONS.length)
  })

  it.each(ALL_QUESTIONS.map((q) => [q.id, q] as const))('%s is well formed', (_, q) => {
    expect(q.opts).toHaveLength(4)
    expect(new Set(q.opts).size).toBe(4)
    expect(q.why).toHaveLength(4)
    expect(q.ans).toBeGreaterThanOrEqual(0)
    expect(q.ans).toBeLessThan(4)
    expect(q.q.split('-------')).toHaveLength(2)
    expect(q.zh.length).toBeGreaterThan(0)
    // exactly one explanation says 正確, and it is the answer's
    const marked = q.why.map((w, i) => (w.startsWith('正確') ? i : -1)).filter((i) => i >= 0)
    expect(marked).toEqual([q.ans])
  })

  it('every topic has notes and 12+ questions', () => {
    for (const t of TOPICS) {
      expect(t.notes.length).toBeGreaterThan(0)
      expect(t.questions.length).toBeGreaterThanOrEqual(12)
    }
  })
})
