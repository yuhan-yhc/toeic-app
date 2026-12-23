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
