import { describe, expect, it } from 'vitest'
import { ALL_QUESTIONS } from './grammar'
import { PART2 } from './part2'
import { PART34 } from './part34'
import { PART6 } from './part6'
import { PART7 } from './part7'
import { BLANK_RE, MARK_RE } from './reading'

const oneCorrectAt = (why: string[], ans: number) =>
  expect(why.map((w, i) => (w.startsWith('正確') ? i : -1)).filter((i) => i >= 0)).toEqual([ans])

/** No answer slot should hold much more than its fair share. */
function spread(answers: number[], n: number) {
  const counts = Array.from({ length: n }, (_, i) => answers.filter((a) => a === i).length)
  return Math.max(...counts) / answers.length
}

describe('listening and reading content', () => {
  it('has unique ids everywhere', () => {
    const ids = [
      ...ALL_QUESTIONS.map((q) => q.id),
      ...PART2.map((q) => q.id),
      ...PART34.flatMap((s) => [s.id, ...s.qs.map((q) => q.id)]),
      ...[...PART6, ...PART7].flatMap((p) => [p.id, ...p.qs.map((q) => q.id)]),
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has enough items', () => {
    expect(PART2.length).toBeGreaterThanOrEqual(48)
    expect(PART34.length).toBeGreaterThanOrEqual(12)
    expect(PART34.filter((s) => s.part === 4).length).toBeGreaterThanOrEqual(4)
    expect(PART6.length).toBeGreaterThanOrEqual(8)
    expect(PART7.filter((p) => p.docs.length === 1).length).toBeGreaterThanOrEqual(14)
    expect(PART7.filter((p) => p.docs.length === 2).length).toBeGreaterThanOrEqual(3)
  })

  it.each(PART2.map((q) => [q.id, q] as const))('Part 2 %s is well formed', (_, q) => {
    expect(q.opts).toHaveLength(3)
    expect(q.optsZh).toHaveLength(3)
    expect(new Set(q.opts).size).toBe(3)
    expect(q.why).toHaveLength(3)
    expect(q.qzh.length).toBeGreaterThan(0)
    oneCorrectAt(q.why, q.ans)
  })

  it.each(PART34.map((s) => [s.id, s] as const))('Part 3/4 %s is well formed', (_, s) => {
    expect(s.qs).toHaveLength(3)
    expect(s.lines.length).toBeGreaterThanOrEqual(5)
    for (const l of s.lines) expect(l.zh.length).toBeGreaterThan(0)
    const speakers = new Set(s.lines.map((l) => l.sp))
    if (s.part === 3) expect(speakers.size).toBeGreaterThanOrEqual(2)
    else expect(speakers.size).toBe(1)
    for (const q of s.qs) {
      expect(q.opts).toHaveLength(4)
      expect(new Set(q.opts).size).toBe(4)
      expect(q.why).toHaveLength(4)
      oneCorrectAt(q.why, q.ans)
      expect(q.ev.length).toBeGreaterThan(0)
      for (const e of q.ev) expect(e).toBeLessThan(s.lines.length)
    }
  })

  it.each(PART6.map((p) => [p.id, p] as const))('Part 6 %s has four blanks in order', (_, p) => {
    const text = p.docs[0].paras.map((x) => x.en).join('\n')
    const blanks = [...text.matchAll(BLANK_RE)].map((m) => Number(m[1]))
    expect(blanks).toEqual([1, 2, 3, 4])
    expect(p.qs).toHaveLength(4)
    // exactly one sentence-insertion blank: all four options are whole sentences
    const sentenceQs = p.qs.filter((q) => q.opts.every((o) => o.split(' ').length >= 4 && /[.!?]$/.test(o)))
    expect(sentenceQs).toHaveLength(1)
    for (const q of p.qs) {
      expect(new Set(q.opts).size).toBe(4)
      oneCorrectAt(q.why, q.ans)
      expect(q.ev[0].p).toBeGreaterThanOrEqual(0)
    }
    for (const para of p.docs[0].paras) expect(para.zh).not.toMatch(/\{\d\}/)
  })

  it.each(PART7.map((p) => [p.id, p] as const))('Part 7 %s is well formed', (_, p) => {
    expect(p.qs.length).toBeGreaterThanOrEqual(2)
    if (p.docs.length > 1) {
      expect(p.qs).toHaveLength(5)
      // at least one question needs both texts
      expect(p.qs.some((q) => new Set(q.ev.map((e) => e.d)).size > 1)).toBe(true)
    }
    for (const q of p.qs) {
      expect(q.opts).toHaveLength(4)
      expect(new Set(q.opts).size).toBe(4)
      oneCorrectAt(q.why, q.ans)
      for (const e of q.ev) {
        expect(e.d).toBeLessThan(p.docs.length)
        expect(e.p).toBeLessThan(p.docs[e.d].paras.length)
      }
    }
    const text = p.docs.map((d) => d.paras.map((x) => x.en).join(' ')).join(' ')
    const marks = [...text.matchAll(MARK_RE)].map((m) => Number(m[1]))
    const hasPosQ = p.qs.some((q) => q.opts[0] === '[1]')
    expect(marks).toEqual(hasPosQ ? [1, 2, 3, 4] : [])
    for (const d of p.docs) for (const para of d.paras) expect(para.zh.length).toBeGreaterThan(0)
  })

  it('spreads answers over the option slots', () => {
    expect(spread(PART2.map((q) => q.ans), 3)).toBeLessThan(0.45)
    expect(spread(PART34.flatMap((s) => s.qs.map((q) => q.ans)), 4)).toBeLessThan(0.4)
    expect(spread(PART6.flatMap((p) => p.qs.map((q) => q.ans)), 4)).toBeLessThan(0.4)
    expect(spread(PART7.flatMap((p) => p.qs.map((q) => q.ans)), 4)).toBeLessThan(0.4)
  })
})
