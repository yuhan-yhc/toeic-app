import { go } from '../App'
import type { QItem } from '../lib/study'

const L = ['A', 'B', 'C', 'D']

/** The sentence with its blank drawn as a box. */
function Sentence({ q, fill }: { q: string; fill?: string }) {
  const parts = q.split('-------')
  return (
    <p className="q-text">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className={fill ? 'blank filled' : 'blank'}>{fill ?? ' '}</span>}
        </span>
      ))}
    </p>
  )
}

export function QuestionView({
  item,
  chosen,
  onChoose,
}: {
  item: QItem
  chosen: number | null
  onChoose: (i: number) => void
}) {
  const answered = chosen !== null
  const ok = answered && chosen === item.ans
  return (
    <div className="question">
      <div className="q-label">{item.label}</div>
      <Sentence q={item.q} fill={answered && item.ans !== null ? item.opts[item.ans] : undefined} />
      <div className="opts">
        {item.opts.map((o, i) => {
          let cls = 'opt'
          if (answered) {
            if (i === item.ans) cls += ' right'
            else if (i === chosen) cls += ' wrong'
            else cls += ' dim'
          }
          return (
            <button key={i} className={cls} disabled={answered} onClick={() => onChoose(i)}>
              <b>({L[i]})</b> {o}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className={ok ? 'feedback ok' : 'feedback ng'}>
          <div className="fb-title">{ok ? '答對了！' : `答案是 (${L[item.ans ?? 0]})`}</div>
          {item.zh && <div className="fb-zh">{item.zh}</div>}
          {item.why && (
            <ul className="why">
              {item.why.map((w, i) => (
                <li key={i} className={i === item.ans ? 'right' : i === chosen ? 'wrong' : ''}>
                  <b>({L[i]}) {item.opts[i]}</b>：{w}
                </li>
              ))}
            </ul>
          )}
          {item.exp && <div className="fb-exp">{item.exp}</div>}
          {item.topic && (
            <button className="link" onClick={() => go(`/grammar/${item.topic}`)}>
              看「{item.label}」重點整理 ›
            </button>
          )}
        </div>
      )}
    </div>
  )
}
