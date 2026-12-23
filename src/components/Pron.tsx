import { go, useApp } from '../App'
import { speak } from '../lib/speech'
import { respellParts, type Pron } from '../lib/words'

/** "kəm-PLY" with the stressed part highlighted. */
export function Respell({ r }: { r: string }) {
  return (
    <span className="respell">
      {respellParts(r).map((p, i) => (
        <span key={i}>
          <span className={p.stressed ? 'stress' : ''}>{p.text}</span>
          {p.sep === '-' ? <span className="dot">-</span> : p.sep}
        </span>
      ))}
    </span>
  )
}

/** The word split into spelled syllables, stressed one highlighted: com·PLY */
export function SpelledWord({ w, pron }: { w: string; pron?: Pron }) {
  if (!pron?.sy || pron.n < 2) return <span className="word-text">{w}</span>
  return (
    <span className="word-text">
      {pron.sy.map((s, i) => (
        <span key={i}>
          {i > 0 && <span className="sylsep">·</span>}
          <span className={i === pron.st ? 'stress' : ''}>{s}</span>
        </span>
      ))}
    </span>
  )
}

export function SpeakButtons({ text, size = 'md' }: { text: string; size?: 'md' | 'lg' }) {
  const { settings } = useApp()
  return (
    <span className={`speak ${size}`}>
      <button onClick={() => speak(text, settings)} aria-label="播放發音">🔊</button>
      <button onClick={() => speak(text, { ...settings, slow: true })} aria-label="慢速播放">🐢</button>
    </span>
  )
}

export function PronLine({ pron }: { pron?: Pron }) {
  const { settings } = useApp()
  if (!pron) return null
  const stressNote = pron.n > 1 ? `重音在第 ${pron.st + 1} 音節（共 ${pron.n} 音節）` : '單音節'
  return (
    <div className="pron">
      {settings.showRespell && (
        <div className="pron-main">
          {pron.label && <span className="tag">{pron.label}</span>}
          <Respell r={pron.r} />
          <button className="help" onClick={() => go('/respell')} aria-label="讀音拼寫說明">?</button>
        </div>
      )}
      {pron.alt && settings.showRespell && (
        <div className="pron-alt">
          <span className="tag">{pron.alt.label ?? '也唸作'}</span>
          <Respell r={pron.alt.r} />
          {pron.label && <small className="muted">名詞重音在前、動詞重音在後</small>}
        </div>
      )}
      <small className="muted">{stressNote}</small>
    </div>
  )
}
