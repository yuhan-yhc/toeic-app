import type { Accent } from './settings'

/**
 * Text-to-speech through the browser (on iPhone: the system voices).
 * iOS only lets speech start from a tap, so unlock() is called on the first tap.
 */
const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []
function refresh() {
  voices = synth?.getVoices() ?? []
}
if (synth) {
  refresh()
  synth.addEventListener?.('voiceschanged', refresh)
}

export const ACCENTS: { id: Accent; label: string }[] = [
  { id: 'en-US', label: '美式' },
  { id: 'en-GB', label: '英式' },
  { id: 'en-AU', label: '澳洲' },
  { id: 'en-CA', label: '加拿大' },
  { id: 'random', label: '隨機（多益有多國口音）' },
]

export function speechSupported() {
  return !!synth
}

export function englishVoices(): SpeechSynthesisVoice[] {
  refresh()
  return voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en'))
}

function score(v: SpeechSynthesisVoice) {
  let s = 0
  if (/premium|enhanced|neural|natural/i.test(v.name)) s += 3
  if (v.localService) s += 1
  if (/samantha|daniel|karen|alex|ava|serena|google/i.test(v.name)) s += 1
  return s
}

export function availableAccents(): Set<string> {
  return new Set(englishVoices().map((v) => v.lang.replace('_', '-')))
}

function pickVoice(accent: Accent): SpeechSynthesisVoice | undefined {
  const en = englishVoices()
  if (!en.length) return undefined
  let lang: string = accent
  if (accent === 'random') {
    const langs = ['en-US', 'en-GB', 'en-AU', 'en-CA'].filter((l) => en.some((v) => v.lang.replace('_', '-') === l))
    lang = langs[Math.floor(Math.random() * langs.length)] ?? 'en-US'
  }
  const match = en.filter((v) => v.lang.replace('_', '-') === lang)
  const pool = match.length ? match : en.filter((v) => v.lang.replace('_', '-') === 'en-US')
  return [...(pool.length ? pool : en)].sort((a, b) => score(b) - score(a))[0]
}

let unlocked = false
export function unlock() {
  if (unlocked || !synth) return
  unlocked = true
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  synth.speak(u)
}

export function speak(text: string, opts: { accent: Accent; rate: number; slow?: boolean }) {
  if (!synth || !text) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice(opts.accent)
  if (v) {
    u.voice = v
    u.lang = v.lang
  } else {
    u.lang = opts.accent === 'random' ? 'en-US' : opts.accent
  }
  u.rate = opts.slow ? Math.max(0.4, opts.rate * 0.6) : opts.rate
  synth.speak(u)
}

export function stopSpeaking() {
  synth?.cancel()
}

// ------------------------------------------------------------ dialogues ---

export type Gender = 'M' | 'W'
const FEMALE = /samantha|karen|moira|tessa|serena|ava|allison|susan|victoria|zoe|fiona|kate|nicky|veena|catherine|joanna|salli|kimberly|emma|amy|olivia|libby|sonia|natasha|aria|jenny|female|woman|google us english/i
const MALE = /daniel|alex|fred|tom|aaron|arthur|oliver|gordon|rishi|evan|nathan|guy|ryan|brian|matthew|joey|justin|\bmale|\bman\b/i

export function voiceGender(v: SpeechSynthesisVoice): Gender | null {
  if (FEMALE.test(v.name)) return 'W'
  if (MALE.test(v.name)) return 'M'
  return null
}

export interface Cast {
  voice?: SpeechSynthesisVoice
  lang: string
  pitch: number
}

function langPool(accent: Accent): { lang: string; pool: SpeechSynthesisVoice[] } {
  const en = englishVoices()
  let lang: string = accent
  if (accent === 'random') {
    const langs = ['en-US', 'en-GB', 'en-AU', 'en-CA'].filter((l) => en.some((v) => v.lang.replace('_', '-') === l))
    lang = langs[Math.floor(Math.random() * langs.length)] ?? 'en-US'
  }
  const match = en.filter((v) => v.lang.replace('_', '-') === lang)
  return { lang, pool: (match.length ? match : en).sort((a, b) => score(b) - score(a)) }
}

/**
 * Pick a voice for each speaker: a man's or woman's voice where the names tell, different voices
 * for different speakers, and different pitches when the device has only one voice.
 */
export function castVoices(speakers: { id: string; gender: Gender }[], accent: Accent): Map<string, Cast> {
  const out = new Map<string, Cast>()
  const used = new Set<SpeechSynthesisVoice>()
  speakers.forEach(({ id, gender }, i) => {
    const { lang, pool } = langPool(accent)
    const all = englishVoices()
    const fits = (v: SpeechSynthesisVoice) => voiceGender(v) === gender && !used.has(v)
    const v =
      pool.find(fits) ??
      all.find(fits) ??
      pool.find((v) => !used.has(v) && voiceGender(v) !== (gender === 'M' ? 'W' : 'M')) ??
      pool.find((v) => !used.has(v)) ??
      pool[0]
    if (v) used.add(v)
    const sameAsBefore = [...out.values()].some((c) => c.voice === v)
    const pitch = !v || sameAsBefore || voiceGender(v) !== gender ? (gender === 'M' ? 0.8 : 1.25) + (i >= 2 ? 0.12 : 0) : 1
    out.set(id, { voice: v, lang: v?.lang ?? lang, pitch })
  })
  return out
}

export interface Part { text: string; cast?: Cast; pause?: number }

export interface Playback {
  stop(): void
  done: Promise<boolean>
}

/**
 * Speak parts one after another. Never hangs: each part also ends on a timeout, because some
 * browsers (and headless ones without voices) never fire `end`. done resolves false if stopped.
 */
export function playParts(
  parts: Part[],
  opts: { rate: number; slow?: boolean },
  onPart?: (i: number) => void,
): Playback {
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let finish: (() => void) | undefined
  const rate = opts.slow ? Math.max(0.4, opts.rate * 0.6) : opts.rate
  const sayOne = (p: Part) =>
    new Promise<void>((resolve) => {
      finish = resolve
      const words = p.text.split(/\s+/).length
      timer = setTimeout(resolve, 1500 + (words * 520) / rate)
      if (!synth) return
      const u = new SpeechSynthesisUtterance(p.text)
      if (p.cast?.voice) u.voice = p.cast.voice
      u.lang = p.cast?.lang ?? 'en-US'
      u.pitch = p.cast?.pitch ?? 1
      u.rate = rate
      u.onend = () => resolve()
      u.onerror = () => resolve()
      synth.speak(u)
    })
  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      finish = resolve
      timer = setTimeout(resolve, ms)
    })
  synth?.cancel()
  const done = (async () => {
    for (let i = 0; i < parts.length; i++) {
      if (stopped) return false
      onPart?.(i)
      await sayOne(parts[i])
      clearTimeout(timer)
      if (stopped) return false
      if (parts[i].pause) await wait(parts[i].pause!)
      clearTimeout(timer)
    }
    onPart?.(-1)
    return !stopped
  })()
  return {
    stop() {
      if (stopped) return
      stopped = true
      clearTimeout(timer)
      synth?.cancel()
      finish?.()
      onPart?.(-1)
    },
    done,
  }
}
