import { getKV, setKV } from './db'

export type Accent = 'en-US' | 'en-GB' | 'en-AU' | 'en-CA' | 'random'

export interface Settings {
  minutes: number
  maxNew: number
  accent: Accent
  rate: number
  autoPlay: boolean
  audioCards: boolean
  showRespell: boolean
  /** show a per-question timer in quizzes */
  quizTimer: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  minutes: 15,
  maxNew: 10,
  accent: 'en-US',
  rate: 0.9,
  autoPlay: true,
  audioCards: true,
  showRespell: true,
  quizTimer: false,
}

export async function loadSettings(): Promise<Settings> {
  const s = await getKV<Partial<Settings>>('settings', {})
  return { ...DEFAULT_SETTINGS, ...s }
}

export async function saveSettings(s: Settings) {
  await setKV('settings', s)
}
