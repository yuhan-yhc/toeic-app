# 多益 900 練習（PWA）

個人用的多益練習 App，裝在 iPhone 主畫面上每天用 10–20 分鐘。

- **單字**：3,959 個 NGSL + TSL 多益字，FSRS 間隔重複；英→中卡、聽音辨義卡；快速篩選；自己加字
- **發音**：裝置語音（可切換美／英／澳／加口音、慢速）；重音音節標色 + 自然發音式讀音拼寫（kəm-PLY）
- **文法**：11 個主題的中文重點 + 141 題原創第五大題練習，每個選項都有解析；可開啟作答計時；錯題本
- **聽力**：第二大題應答 48 題、第三四大題對話與短講 12 組（男女不同語音、可慢速、逐字稿與中文翻譯）、聽寫、聽句選意；用裝置的語音朗讀，沒有音檔
- **閱讀**：第六大題段落填空 8 篇、第七大題單篇 14 篇與雙篇 3 組，由易到難；點文章裡的字就能查中文和發音、加入單字；作答後標出線索段落並可看中文翻譯
- **題庫**：貼上或匯入自己的題目（只存在手機裡），在「文法」頁裡
- **每日計畫**：依當天分鐘數分配：文法、聽力、閱讀各約兩成（閱讀 15 分鐘以上才加入），其餘給單字；複習多時自動減少新字
- 所有題目和文章都是原創，不含 ETS 官方試題
- 離線可用；學習紀錄存在瀏覽器（IndexedDB），可匯出備份

## 開發

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 單元測試
npm run build      # 產生 dist/
```

需要 Node 18 以上。

## 重建單字資料

`public/data/*.json` 已經產生好並放在 repo 裡。要重建時：

1. 把原始資料下載到 `tools/raw/`（這個資料夾不進 git）：
   - `NGSL_12_stats.csv`、`TSL_12_stats.csv`：https://www.newgeneralservicelist.com/s/<檔名>
   - `ecdict.csv`：https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv
   - `cmudict.dict`：https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict
   - `cmn.txt`：解壓 https://www.manythings.org/anki/cmn-eng.zip
2. `pip install opencc-python-reimplemented pyphen`
3. `npm run data`

`tools/toeic_meanings.py` 是手動整理的「熟字僻義」，可以直接增修。

## 部署到 iPhone

PWA 需要 HTTPS，所以要放到網路上：

1. 在 GitHub 建一個 repo，把這個資料夾 push 到 `main`。
2. repo 的 Settings › Pages › Source 選 **GitHub Actions**。之後每次 push 都會自動建置並發佈（`.github/workflows/deploy.yml`）。
3. 用 iPhone 的 **Safari** 打開 `https://<帳號>.github.io/<repo>/`，點分享按鈕 › **加入主畫面**。

注意：免費帳號的 GitHub Pages 只能用公開 repo。repo 裡沒有任何個人學習資料（那些只存在手機裡），但網址是公開的。

更新：App 會在背景自動更新到最新版，下次開啟時生效。

## 資料來源

NGSL / TSL（CC BY-SA 4.0）、ECDICT（MIT）、CMUdict（BSD）、Tatoeba 例句（CC BY 2.0 FR）。詳見 App 內「設定 › 資料來源與授權」。
