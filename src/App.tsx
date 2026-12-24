import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loadSettings, saveSettings, DEFAULT_SETTINGS, type Settings } from './lib/settings'
import { loadAllWords, type WordItem } from './lib/words'
import { unlock } from './lib/speech'
import Today from './pages/Today'
import VocabSession from './pages/VocabSession'
import Triage from './pages/Triage'
import GrammarHome, { TopicPage } from './pages/Grammar'
import QuizSession from './pages/QuizSession'
import WrongBook from './pages/WrongBook'
import Bank, { ImportPage } from './pages/Bank'
import Words, { WordPage } from './pages/Words'
import SettingsPage, { AboutPage, RespellHelp } from './pages/Settings'
import ListeningHome, { ListenSession, P34Session } from './pages/Listening'
import ReadingHome, { DailyPassage, PassagePage } from './pages/Reading'

interface AppCtx {
  words: WordItem[]
  wordMap: Map<string, WordItem>
  settings: Settings
  setSettings: (s: Settings) => void
  reloadWords: () => Promise<void>
}

const Ctx = createContext<AppCtx | null>(null)
export function useApp(): AppCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp outside provider')
  return c
}

export function go(path: string) {
  location.hash = path
}

export function back(fallback = '/') {
  if (history.length > 1) history.back()
  else go(fallback)
}

function useHash(): string {
  const [h, setH] = useState(() => location.hash.slice(1) || '/')
  useEffect(() => {
    const on = () => {
      setH(location.hash.slice(1) || '/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return h
}

const TABS = [
  { path: '/', label: '今日', icon: '☀️' },
  { path: '/words', label: '單字', icon: '📖' },
  { path: '/grammar', label: '文法', icon: '✏️' },
  { path: '/listen', label: '聽力', icon: '🎧' },
  { path: '/read', label: '閱讀', icon: '📄' },
  { path: '/settings', label: '設定', icon: '⚙️' },
]

function route(path: string) {
  const [p] = path.split('?')
  const seg = p.split('/').filter(Boolean).map(decodeURIComponent)
  switch (seg[0]) {
    case undefined:
      return { tab: '/', el: <Today /> }
    case 'vocab':
      return { tab: '/', el: <VocabSession />, full: true }
    case 'triage':
      return { tab: '/words', el: <Triage />, full: true }
    case 'words':
      return { tab: '/words', el: <Words /> }
    case 'word':
      return { tab: '/words', el: <WordPage w={seg[1] ?? ''} /> }
    case 'grammar':
      return seg[1]
        ? { tab: '/grammar', el: <TopicPage id={seg[1]} /> }
        : { tab: '/grammar', el: <GrammarHome /> }
    case 'quiz':
      return { tab: '/grammar', el: <QuizSession source={seg.slice(1).join('/')} />, full: true }
    case 'wrong':
      return { tab: '/grammar', el: <WrongBook /> }
    case 'bank':
      return seg[1] === 'import' ? { tab: '/grammar', el: <ImportPage /> } : { tab: '/grammar', el: <Bank /> }
    case 'listen':
      if (!seg[1]) return { tab: '/listen', el: <ListeningHome /> }
      if (seg[1] === 'set') return { tab: '/listen', el: <P34Session key={seg[2]} id={seg[2] ?? ''} />, full: true }
      return { tab: '/listen', el: <ListenSession key={seg[1]} mode={seg[1]} />, full: true }
    case 'read':
      if (!seg[1]) return { tab: '/read', el: <ReadingHome /> }
      if (seg[1] === 'daily') return { tab: '/read', el: <DailyPassage />, full: true }
      return { tab: '/read', el: <PassagePage key={seg[1]} id={seg[1]} />, full: true }
    case 'settings':
      return { tab: '/settings', el: <SettingsPage /> }
    case 'about':
      return { tab: '/settings', el: <AboutPage /> }
    case 'respell':
      return { tab: '/settings', el: <RespellHelp /> }
    default:
      return { tab: '/', el: <Today /> }
  }
}

export default function App() {
  const hash = useHash()
  const [words, setWords] = useState<WordItem[] | null>(null)
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS)
  const [error, setError] = useState<string | null>(null)

  const reloadWords = useCallback(async () => {
    setWords(await loadAllWords())
  }, [])

  useEffect(() => {
    Promise.all([reloadWords(), loadSettings().then(setSettingsState)]).catch((e) => setError(String(e)))
    navigator.storage?.persist?.().catch(() => {})
    const onTap = () => unlock()
    document.addEventListener('pointerdown', onTap, { once: true })
    return () => document.removeEventListener('pointerdown', onTap)
  }, [reloadWords])

  const setSettings = useCallback((s: Settings) => {
    setSettingsState(s)
    saveSettings(s)
  }, [])

  const wordMap = useMemo(() => new Map((words ?? []).map((w) => [w.w, w])), [words])

  if (error) return <div className="page"><p className="error">載入失敗：{error}</p></div>
  if (!words) return <div className="page loading">載入中…</div>

  const r = route(hash)
  return (
    <Ctx.Provider value={{ words, wordMap, settings, setSettings, reloadWords }}>
      <main className={r.full ? 'page full' : 'page'}>{r.el}</main>
      {!r.full && (
        <nav className="tabbar">
          {TABS.map((t) => (
            <a key={t.path} href={`#${t.path}`} className={r.tab === t.path ? 'on' : ''}>
              <span className="ti">{t.icon}</span>
              <span>{t.label}</span>
            </a>
          ))}
        </nav>
      )}
    </Ctx.Provider>
  )
}
