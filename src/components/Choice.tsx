import type { ReactNode } from 'react'

export const LETTERS = ['A', 'B', 'C', 'D']

/** A question with lettered options; after answering, every option shows why it is right or wrong. */
export function ChoiceQuestion({
  label,
  q,
  sub,
  opts,
  ans,
  why,
  chosen,
  onChoose,
  hideOptText,
  after,
}: {
  label?: string
  q?: ReactNode
  sub?: string
  opts: string[]
  ans: number
  why: string[]
  chosen: number | null
  onChoose: (i: number) => void
  /** Part 2: options are only heard, so show letters until answered */
  hideOptText?: boolean
  after?: ReactNode
}) {
  const answered = chosen !== null
  return (
    <div className="question">
      {label && <div className="q-label">{label}</div>}
      {q && <p className="q-text">{q}</p>}
      {sub && <p className="muted small q-sub">{sub}</p>}
      <div className={hideOptText && !answered ? 'opts letters' : 'opts'}>
        {opts.map((o, i) => {
          let cls = 'opt'
          if (answered) cls += i === ans ? ' right' : i === chosen ? ' wrong' : ' dim'
          return (
            <button key={i} className={cls} disabled={answered} onClick={() => onChoose(i)}>
              <b>({LETTERS[i]})</b>
              {(!hideOptText || answered) && <> {o}</>}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className={chosen === ans ? 'feedback ok' : 'feedback ng'}>
          <div className="fb-title">{chosen === ans ? '答對了！' : `答案是 (${LETTERS[ans]})`}</div>
          <ul className="why">
            {why.map((w, i) => (
              <li key={i} className={i === ans ? 'right' : i === chosen ? 'wrong' : ''}>
                <b>({LETTERS[i]})</b> {w}
              </li>
            ))}
          </ul>
          {after}
        </div>
      )}
    </div>
  )
}

export function fmtSecs(s: number) {
  const m = Math.floor(s / 60)
  return m > 0 ? `${m} 分 ${String(s % 60).padStart(2, '0')} 秒` : `${s} 秒`
}
