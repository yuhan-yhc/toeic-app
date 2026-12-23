import { useState } from 'react'
import { useApp } from '../App'
import { speak } from '../lib/speech'
import type { WordItem } from '../lib/words'
import { PronLine, SpeakButtons, SpelledWord } from './Pron'

/** Highlight the word (or a form of it) inside an example sentence. */
export function Highlight({ text, w, forms }: { text: string; w: string; forms?: [string, string][] }) {
  const all = [w, ...(forms ?? []).map((f) => f[1])].filter(Boolean).sort((a, b) => b.length - a.length)
  const esc = all.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`\\b(${esc.join('|')})\\b`, 'i')
  const m = text.match(re)
  if (!m || m.index === undefined) return <>{text}</>
  return (
    <>
      {text.slice(0, m.index)}
      <mark>{m[0]}</mark>
      {text.slice(m.index + m[0].length)}
    </>
  )
}

export function WordHead({ item, big = true }: { item: WordItem; big?: boolean }) {
  return (
    <div className={big ? 'word-head big' : 'word-head'}>
      <div className="word-line">
        <SpelledWord w={item.w} pron={item.p} />
        <SpeakButtons text={item.w} size={big ? 'lg' : 'md'} />
      </div>
      <PronLine pron={item.p} />
    </div>
  )
}

export function Meanings({ item, note }: { item: WordItem; note?: string }) {
  return (
    <div className="meanings">
      {note && (
        <div className="note-box">
          <span className="tag mine">我的筆記</span> {note}
        </div>
      )}
      {item.t && (
        <div className="toeic-box">
          <span className="tag toeic">多益常考</span> {item.t}
        </div>
      )}
      {item.d.map(([pos, zh], i) => (
        <div key={i} className="def">
          {pos && <span className="pos">{pos}</span>}
          <span>{zh}</span>
        </div>
      ))}
    </div>
  )
}

export function Example({ item }: { item: WordItem }) {
  const { settings } = useApp()
  const [showZh, setShowZh] = useState(true)
  if (!item.e) return null
  return (
    <div className="example">
      <div className="ex-en">
        <span>
          <Highlight text={item.e[0]} w={item.w} forms={item.f} />
        </span>
        <button className="mini" onClick={() => speak(item.e![0], settings)} aria-label="播放例句">🔊</button>
      </div>
      {showZh ? (
        <div className="ex-zh" onClick={() => setShowZh(false)}>{item.e[1]}</div>
      ) : (
        <button className="link" onClick={() => setShowZh(true)}>顯示翻譯</button>
      )}
    </div>
  )
}

export function Forms({ item }: { item: WordItem }) {
  if (!item.f?.length) return null
  return (
    <div className="forms">
      {item.f.map(([label, v], i) => (
        <span key={i}>
          <small className="muted">{label}</small> {v}
        </span>
      ))}
    </div>
  )
}

export function WordDetail({ item, note }: { item: WordItem; note?: string }) {
  return (
    <div className="word-detail">
      <WordHead item={item} />
      <Meanings item={item} note={note} />
      <Example item={item} />
      <Forms item={item} />
    </div>
  )
}
