import { useEffect, useState } from 'react'
import { useApp } from '../App'
import { db } from '../lib/db'
import { speak } from '../lib/speech'
import { lookupWord, patchWord, type DictEntry } from '../lib/words'
import { Respell } from './Pron'

const WORD = /([A-Za-z]+(?:['’-][A-Za-z]+)*)/

/** Text whose English words can be tapped to look them up. */
export function TappableText({ text, onWord }: { text: string; onWord: (w: string) => void }) {
  return (
    <>
      {text.split(WORD).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="tw" onClick={() => onWord(part)}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

/** Bottom sheet with the word's Chinese, respelling, audio and an "add to study" button. */
export function WordPopup({ word, onClose }: { word: string | null; onClose: () => void }) {
  const { settings, wordMap, reloadWords } = useApp()
  const [hit, setHit] = useState<{ w: string; entry: DictEntry; inList: boolean } | null | undefined>(undefined)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setHit(undefined)
    setAdded(false)
    if (!word) return
    let live = true
    lookupWord(word.replace(/’/g, "'"), wordMap)
      .then((r) => live && setHit(r))
      .catch(() => live && setHit(null))
    if (settings.autoPlay) speak(word, settings)
    return () => {
      live = false
    }
  }, [word])

  if (!word) return null

  const add = async () => {
    if (!hit) return
    if (!hit.inList) {
      await db.userWords.put({ w: hit.w, d: hit.entry.d, p: hit.entry.p, created: Date.now() })
      await reloadWords()
    }
    await patchWord(hit.w, { pri: 1, known: 0 })
    setAdded(true)
  }

  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <b className="sheet-word">{hit?.w ?? word}</b>
          <button className="speak-one" onClick={() => speak(hit?.w ?? word, settings)} aria-label="播放發音">🔊</button>
          <span className="grow" />
          <button className="close" onClick={onClose} aria-label="關閉">✕</button>
        </div>
        {hit === undefined && <p className="muted">查詢中…</p>}
        {hit === null && <p className="muted">字典裡找不到這個字（可能是人名、地名或專有名詞）。</p>}
        {hit && (
          <>
            {hit.entry.p && settings.showRespell && (
              <div className="pron-main">
                <Respell r={hit.entry.p.r} />
              </div>
            )}
            <ul className="sheet-defs">
              {hit.entry.d.slice(0, 3).map(([pos, zh], i) => (
                <li key={i}>
                  {pos && <span className="tag">{pos}</span>} {zh}
                </li>
              ))}
            </ul>
            <button className="btn wide" disabled={added} onClick={add}>
              {added ? '✓ 已加入，下次學新字時會先出現' : hit.inList ? '優先學這個字' : '加入我的單字'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
