import { useEffect, useState } from 'react'
import { go, useApp } from '../App'
import { Respell } from '../components/Pron'
import { Header, Segmented, Toggle } from '../components/ui'
import { exportBackup, importBackup, shareOrDownload, wipeAll } from '../lib/backup'
import { dayKey } from '../lib/dates'
import { getKV, setKV } from '../lib/db'
import { PART5_PACE } from '../lib/study'
import { ACCENTS, availableAccents, englishVoices, speak, speechSupported } from '../lib/speech'

const MINUTES = [5, 10, 15, 20, 30].map((m) => ({ value: m, label: `${m}` }))
const RATES = [
  { value: 0.75, label: '慢' },
  { value: 0.9, label: '稍慢' },
  { value: 1, label: '正常' },
]

export default function SettingsPage() {
  const { settings, setSettings, reloadWords } = useApp()
  const [accents, setAccents] = useState<Set<string>>(new Set())
  const [voiceCount, setVoiceCount] = useState(0)
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const read = () => {
      setAccents(availableAccents())
      setVoiceCount(englishVoices().length)
    }
    read()
    const t = setTimeout(read, 800) // voices load late on some browsers
    getKV<string | null>('lastBackup', null).then(setLastBackup)
    return () => clearTimeout(t)
  }, [])

  const set = <K extends keyof typeof settings>(k: K, v: (typeof settings)[K]) => setSettings({ ...settings, [k]: v })

  const doExport = async () => {
    const blob = await exportBackup()
    await shareOrDownload(blob, `toeic900-backup-${dayKey()}.json`)
    const now = new Date().toLocaleString('zh-TW')
    await setKV('lastBackup', now)
    setLastBackup(now)
  }

  const doImport = async (f: File | undefined) => {
    if (!f) return
    if (!confirm('匯入備份會取代目前所有的學習紀錄，確定嗎？')) return
    try {
      const n = await importBackup(await f.text())
      setMsg(`已還原 ${n} 筆資料`)
      await reloadWords()
      location.reload()
    } catch (e) {
      setMsg(`匯入失敗：${(e as Error).message}`)
    }
  }

  const doWipe = async () => {
    if (!confirm('清除所有學習紀錄、匯入的題目和自己加的字？這個動作無法復原。')) return
    if (!confirm('真的要清除嗎？建議先匯出備份。')) return
    await wipeAll()
    location.reload()
  }

  return (
    <div>
      <Header title="設定" />

      <h2 className="section-title">每日份量</h2>
      <div className="card">
        <div className="row"><span>每天練習（分鐘）</span></div>
        <Segmented value={settings.minutes} options={MINUTES} onChange={(v) => set('minutes', v)} />
        <div className="row">
          <span>每天新字上限</span>
          <span className="stepper">
            <button onClick={() => set('maxNew', Math.max(0, settings.maxNew - 1))}>−</button>
            <b>{settings.maxNew}</b>
            <button onClick={() => set('maxNew', Math.min(40, settings.maxNew + 1))}>＋</button>
          </span>
        </div>
        <small className="muted block">複習累積太多時，新字會自動減少，避免越積越多。</small>
      </div>

      <h2 className="section-title">文法練習</h2>
      <div className="card">
        <Toggle
          checked={settings.quizTimer}
          onChange={(v) => set('quizTimer', v)}
          label="作答計時"
          hint={`做題時顯示秒數。正式考試第五大題大約每題 ${PART5_PACE} 秒，先求答對，再慢慢加快。`}
        />
      </div>

      <h2 className="section-title">發音</h2>
      <div className="card">
        {!speechSupported() && <p className="warn">這個瀏覽器不支援語音播放。</p>}
        <div className="row"><span>口音</span></div>
        <div className="accent-list">
          {ACCENTS.map((a) => {
            const ok = a.id === 'random' || accents.has(a.id)
            return (
              <button key={a.id} className={settings.accent === a.id ? 'on' : ''} onClick={() => set('accent', a.id)}>
                {a.label}
                {!ok && <small> (此裝置沒有)</small>}
              </button>
            )
          })}
        </div>
        <div className="row"><span>語速</span></div>
        <Segmented value={settings.rate} options={RATES} onChange={(v) => set('rate', v)} />
        <div className="btn-row">
          <button className="btn ghost" onClick={() => speak('The meeting has been postponed until next Tuesday.', settings)}>
            🔊 試聽
          </button>
        </div>
        <small className="muted block">
          偵測到 {voiceCount} 個英文語音。iPhone 可到「設定 › 輔助使用 › 朗讀內容 › 聲音 › 英文」下載「高品質」語音，發音會更自然。
        </small>
        <Toggle checked={settings.autoPlay} onChange={(v) => set('autoPlay', v)} label="出現單字時自動播放" />
        <Toggle
          checked={settings.showRespell}
          onChange={(v) => set('showRespell', v)}
          label="顯示讀音拼寫（kəm-PLY）"
          hint="大寫是重音。點「?」看說明。"
        />
        <Toggle
          checked={settings.audioCards}
          onChange={(v) => set('audioCards', v)}
          label="聽音辨義卡"
          hint="字記熟之後，會加一張「只聽發音、說出中文」的卡，練多益聽力。"
        />
      </div>

      <h2 className="section-title">資料備份</h2>
      <div className="card">
        <p className="small">
          學習紀錄只存在這支手機的瀏覽器裡。iPhone 有時會清除網頁資料，建議每週匯出一次，存到 iCloud 雲碟。
        </p>
        <small className="muted block">上次備份：{lastBackup ?? '還沒備份過'}</small>
        <div className="btn-row">
          <button className="btn" onClick={doExport}>匯出備份</button>
          <label className="btn ghost file">
            從備份還原
            <input type="file" accept=".json,application/json" onChange={(e) => doImport(e.target.files?.[0])} />
          </label>
        </div>
        {msg && <p className="warn">{msg}</p>}
      </div>

      <div className="card">
        <button className="row link-row" onClick={() => go('/respell')}><span>讀音拼寫說明</span><span className="chev">›</span></button>
        <button className="row link-row" onClick={() => go('/about')}><span>資料來源與授權</span><span className="chev">›</span></button>
        <button className="row link-row danger" onClick={doWipe}><span>清除所有資料</span></button>
      </div>
    </div>
  )
}

const KEY: [string, string, string][] = [
  ['ə', 'about 的 a', '輕輕帶過、含糊的「呃」，最常見的弱音'],
  ['a', 'cat', '嘴巴張大的 a'],
  ['e', 'bed', ''],
  ['i', 'sit', '短 i'],
  ['u', 'cup', '短 u'],
  ['o / ah', 'hot、father', '嘴巴張開的「啊」'],
  ['ee', 'see', '長音 e'],
  ['ay', 'day', '長音 a'],
  ['y / eye', 'my、eye', '長音 i'],
  ['oh', 'go', '長音 o'],
  ['oo', 'food', '長音 u'],
  ['uu', 'book', '短的 oo'],
  ['ow', 'now', ''],
  ['oy', 'boy', ''],
  ['aw', 'law', ''],
  ['ur', 'her', '重音的 er'],
  ['ər', 'teacher 的 er', '輕的 er'],
  ['ar / or / air / eer', 'car、for、care、near', ''],
  ['th', 'think', '不出聲的 th'],
  ['dh', 'this', '出聲的 th'],
  ['zh', 'vision 的 s', ''],
  ['j / ch / sh', 'jam、chair、she', ''],
  ['ng', 'sing', ''],
  ['ss', 'price 的 ce', '清楚的 s，不是 z'],
]

export function RespellHelp() {
  return (
    <div>
      <Header title="讀音拼寫說明" onBack />
      <div className="card">
        <p>
          讀音拼寫是用「照字母自然發音唸」的方式寫出單字的唸法，不用另外學 KK 或 IPA 音標。
        </p>
        <div className="demo">
          <Respell r="kəm-PLY" />
          <span className="muted">comply</span>
        </div>
        <ul>
          <li><b className="stress">大寫、有顏色</b>的部分是<b>重音節</b>：唸大聲一點、長一點、音調高一點。</li>
          <li>小寫的部分輕輕唸過，特別是 <b>ə</b>，幾乎只發一個很短的「呃」。</li>
          <li>「-」分開每個音節。單字上方的「·」也是在切音節，有顏色的就是重音。</li>
          <li>有些字當名詞和動詞時重音不同（record、present、increase），卡片上會兩種都列出來：通常名詞重音在前、動詞重音在後。</li>
        </ul>
      </div>
      <div className="card">
        <table className="key">
          <thead>
            <tr><th>寫法</th><th>像這個字</th><th>說明</th></tr>
          </thead>
          <tbody>
            {KEY.map(([a, b, c]) => (
              <tr key={a}><td><b>{a}</b></td><td>{b}</td><td className="muted">{c}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small center">讀音拼寫是程式依美式發音字典自動產生的，少數字可能不夠精確，請以播放的聲音為準。</p>
    </div>
  )
}

export function AboutPage() {
  return (
    <div>
      <Header title="資料來源與授權" onBack />
      <div className="card about">
        <h3>單字表</h3>
        <p>NGSL 1.2 與 TOEIC Service List (TSL) 1.2，Browne, Culligan &amp; Phillips，newgeneralservicelist.com，CC BY-SA 4.0。</p>
        <h3>中文解釋</h3>
        <p>ECDICT（skywind3000/ECDICT），MIT 授權；以 OpenCC 轉為台灣正體用語。「多益常考」的意思為本 App 整理。</p>
        <h3>發音</h3>
        <p>CMU Pronouncing Dictionary（cmusphinx/cmudict），BSD 授權；讀音拼寫由程式產生。語音由裝置內建的語音合成播放。</p>
        <h3>例句</h3>
        <p>Tatoeba（tatoeba.org），CC BY 2.0 FR，經 manythings.org 整理的中英句對。</p>
        <h3>文法題</h3>
        <p>內建文法題為本 App 原創，並非多益官方試題。</p>
      </div>
    </div>
  )
}
