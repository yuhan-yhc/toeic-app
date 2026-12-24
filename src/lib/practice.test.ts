import { describe, expect, it } from 'vitest'
import { PART6 } from '../content/part6'
import { PART7 } from '../content/part7'
import { castVoices, playParts } from './speech'
import { makeDict, meaningOptions, normWord, PASSAGES, passageTarget, sameWord, tokens } from './practice'
import type { WordItem } from './words'

const word = (w: string, e: [string, string], f: [string, string][] = []): WordItem =>
  ({ w, i: 1, s: 'n', d: [['v.', 'x']], e, f }) as WordItem

describe('dictation helpers', () => {
  it('tokenizes without losing text', () => {
    const s = "I don't think it's ready, Mr. Lee."
    expect(tokens(s).map((t) => t.t).join('')).toBe(s)
    expect(tokens(s).filter((t) => t.word).map((t) => t.t)).toEqual(['I', "don't", 'think', "it's", 'ready', 'Mr', 'Lee'])
  })

  it('checks typed words tolerantly', () => {
    expect(sameWord('Ready.', 'ready')).toBe(true)
    expect(sameWord('don’t', "don't")).toBe(true)
    expect(sameWord('do not', "don't")).toBe(true)
    expect(sameWord('readys', 'ready')).toBe(false)
    expect(normWord('“Hello,”')).toBe('hello')
  })

  it('blanks the word itself or one of its forms', () => {
    const d = makeDict(word('decide', ['She decided to stay home.', '她決定待在家。'], [['過去式', 'decided']]))!
    const tk = tokens(d.en)
    expect(d.blanks.map((i) => tk[i].t)).toEqual(['decided'])
    // long sentence gets a second blank
    const long = makeDict(word('budget', ['The manager approved the budget for the marketing campaign yesterday.', '經理昨天核准了行銷活動的預算。']))!
    expect(long.blanks).toHaveLength(2)
    // no example or word not found → no item
    expect(makeDict(word('budget', ['Money is tight this year.', '今年錢很緊。']))).toBeNull()
  })

  it('makes four distinct meaning options with the right one at ans', () => {
    const pool = ['一', '二二', '三三三', '四四四四', '五五五五五'].map((zh, i) => ({ word: `w${i}`, en: 'x', zh, blanks: [] }))
    const { opts, ans } = meaningOptions(pool[2], pool, () => 0.5)
    expect(opts).toHaveLength(4)
    expect(new Set(opts).size).toBe(4)
    expect(opts[ans]).toBe('三三三')
  })
})

describe('reading order', () => {
  it('includes every passage once, easy ones first', () => {
    expect(PASSAGES).toHaveLength(PART6.length + PART7.length)
    expect(new Set(PASSAGES.map((p) => p.id)).size).toBe(PASSAGES.length)
    const levels = PASSAGES.map((p) => p.level)
    expect([...levels].sort()).toEqual(levels)
    expect(passageTarget(PART6[0])).toBe(120)
  })
})

describe('speech without voices', () => {
  it('casts every speaker and finishes playback on timeouts', async () => {
    const cast = castVoices([{ id: 'M', gender: 'M' }, { id: 'W', gender: 'W' }], 'en-US')
    expect(cast.get('M')!.pitch).not.toBe(cast.get('W')!.pitch)
    const p = playParts([{ text: 'hi' }], { rate: 10 })
    p.stop()
    expect(await p.done).toBe(false)
  })
})
