# 眼科甄選練習室 · 公開版

[開啟免登入網站](https://qwwaawwqq.github.io/ophthalmology-interview-public/)

提供 14 章眼科教材（另有 12 個已併入各章的早期快速重點）、535 題選擇題（292 題自編＋243 題考古題考點改寫）、27 組臨床口試與 18 組通用面試架構，另有 8 個 PBL 三幕情境與 16 個臨床處置流程。包含搜尋、答題解析、口試計時、排序練習、連結收藏、進度自動保存與雲端同步。

## 版面（2026-11）

- 進站先到「今日」：報名截止提醒、下一場甄試倒數（讀 `content/exam-schedule.json`）、今日複習數量、繼續閱讀／筆試／面試，以及各章進度。
- 側欄分為今日、閱讀、筆試、面試、我的；5 科改為側欄上方一個可搜尋的「科別 · 切換」按鈕。
- 頂列有全站搜尋（送出後到章節教材顯示結果）；收藏此頁、安裝 App、匯入與匯出收在「保存與同步」選單。
- 面試演練在寬螢幕分三欄：題目清單、作答區、參考答案與追問。
- 手機改用底部五個分頁（今日／教材／筆試／面試／更多）；筆試作答時隱藏分頁列。
- 去除重複入口（2026-11-02）：12 個早期快速重點主題併入對應章節，章節選單、筆試主題與學習進度只列 14 章，該章練題包含原主題題目；舊主題網址仍可開啟並指向新章節。側欄不再另列「主動複習」（章節頁內可切換「遮住答案，主動回想」）。章節教材頁不再重複「今日」的大卡片與統計；章節裡的臨床口試只列情境，參考回答留在面試演練。
- 程式在 `scripts/layout-shell.js` 與 `scripts/layout.css`，由 `python3 scripts/apply-layout.py` 套用；`--check` 與 `node scripts/test-layout.cjs` 已加入 CI。

## 載入教材

### 切換科別

眼科首頁直接使用內嵌教材。從「科別 · 切換」選擇其他科別，或開啟 `?s=ent#kaogu` 等連結時，才會下載該科的教材。若載入失敗，按「重新載入」會重試原本的頁面，也可以選「回眼科」。在本機直接開啟 `index.html` 時，請保留 `assets/specialty/` 及其他網站檔案的相對位置。

### 筆試題庫與知識地圖

- 在眼科「筆試練習」可選單一題庫，或選「四庫混合」一起練共筆與歷屆、BCSC、Hard 和自編陌生病例。「三庫混合」保留原本的 BCSC、Hard 和自編陌生病例。
- 難度預設為全部，可改選基礎、中等或進階。切換題庫會保留難度，畫面會顯示符合條件的題數。按「清除篩選」可恢復全部題目，保留作答紀錄。篩選依每題的編輯分級，Hard 題庫也能選出基礎和中等題。
- 「筆試練習」和「學習進度」都有可收合的「難度進度」。預設合計四庫，也能切換單庫查看基礎、中等、進階各級的已完成題數、總題數、答對題數與正確率。切換統計範圍不會換題，搜尋、篩選與翻頁也不影響統計。
- 同一題在單庫、混合或原文書練習只算一次，依最近一次確認的答案計分。正確率是答對題數除以已完成題數，尚未作答時顯示「—」。只看解析、暫選答案或未交卷不計入。限時練習只計交卷後寫回題庫的答案。重做時保留上次成績，按「重設本頁作答」則會清除本頁題目的作答紀錄。
- 混合練習與單庫共用作答和複習紀錄。進階筆試先依題號、難度、卷別、領域和作答狀態決定本頁的題目，再讀取需要的卷。全庫搜尋會讀取符合篩選條件的各卷。知識地圖的腳本與樣式在開啟地圖分頁時才載入。
- BCSC 原始教材仍在 `content/textbook-depth/`。修改卷冊、`content/textbook-manifest.json`、Hard 或自編病例後，執行 `python3 scripts/apply-layout.py`，一併提交更新的 `index.html` 和 `content/quiz/bcsc-sNN.json`。後者由腳本產生，保留完整題目、解析、來源、章節名稱與臨床更新，請勿手改。
- `python3 scripts/apply-layout.py --check` 核對索引、版本與各卷。用 `node scripts/test-layout.cjs` 驗證混合、搜尋、篩選、題序、答題紀錄和重試。筆試分卷載入失敗會先回讀完整原卷，若仍無法載入可手動重試。

### 26 週學習計畫

從眼科「筆試練習」開啟計畫，或到「學習進度」查看本週目標。可調整開始日與每週時數、選擇週次、跳到題庫練習或重做弱項。每週從開始日起算七個本地日曆日。調整開始日會依作答日期重新分週。口述、影像判讀及督導練習由自己勾選，題庫紀錄不會代替這些能力評估。

- 前 24 週的目標涵蓋共筆與歷屆 535 題、BCSC 540 題、Hard 144 題及自編陌生病例 120 題。各庫分別計入計畫期間首次練到的題目，上限為當週該庫目標。第 25、26 週各練 50 題，可重做舊題。同一週內每題只算一次。
- 首答正確率是該週首次答對題數除以可確認的首答題數。單庫、混合、原文書與交卷後寫回的題目共用紀錄。僅暫選、直接看解析或尚未交卷不計入。舊檔僅有最後答案時，重練可計入進度，無法回推的首答不列入正確率。
- 答錯後再答對，該題會移出待複習清單，首答成績維持原值。「重設本頁作答」保留週紀錄。「清除此裝置資料」會一併清除本機週紀錄。計畫沿用原有保存、匯出與私人同步設定。


## 蘇格拉底家教（本機，2026-11-15）

側欄「今日」下面的「蘇格拉底家教」一次問一題，帶你把一個主題學會（教學規則與 shioaji-app 學習頁的家教相同，取自 Jane Street agent_skills 的 socratic-tutor，MIT）。回答來自你 Mac 上的 Claude Code，用你自己的 Claude 訂閱登入，不需要 API 金鑰。

網站是靜態的，所以家教要從本機版打開：

1. 在 Mac 上 `git clone` 這個 repo（已經有的話 `git pull`），並先登入 Claude Code（終端機打 `claude`，輸入 `/login`）。
2. 執行 `python3 scripts/tutor-server.py`（或在 Finder 雙擊 `scripts/start-tutor.command`）。只用 Python 標準庫，不用安裝套件。
3. 瀏覽器會打開 `http://127.0.0.1:8002/#tutor`。這是同一個網站加上家教；`--port` 可換連接埠，`--no-open` 不自動開瀏覽器。

運作方式：

- 每送一則訊息，跑一次 `claude -p`：不給工具、在空的暫存資料夾裡跑、只帶最少的環境變數，所以不會走按量計費的 API 金鑰。設定裡可以換 Claude 帳號資料夾（`~/.claude-*`）與模型；預設 sonnet。
- 伺服器依目前科別，從章節、歷屆考點、筆試申論、臨床流程與深入理解挑出相關段落附在提示裡。家教以 app 的內容與「共筆更正」為準；它若認為某段內容有疑義，會直接講出來。
- 對話與設定存在 `~/.ophthalmology-tutor/`（可用 `--data-dir` 或 `OPH_TUTOR_HOME` 改），不在 repo 裡，不會進入進度檔、雲端同步或 GitHub Pages。
- 伺服器只綁 127.0.0.1。`/api` 會檢查 Host；POST 必須是 JSON、帶 `X-Tutor` 標頭，有 Origin 時必須是本機。以 `.` 開頭的路徑（例如 `.git`）一律不提供。
- 在 GitHub Pages 或 file:// 打開時，家教分頁只顯示上面的啟動步驟，不送任何請求。
- 程式：`scripts/tutor-server.py`、`scripts/tutor.js`、`scripts/tutor.css`。掛鉤由 `python3 scripts/apply-tutor.py` 寫入；側欄位置在 `scripts/layout-shell.js` 的 `NAV_LAYOUT`。測試：`python3 scripts/test-tutor-server.py`（用假的 `claude`，不連網）與 `node scripts/test-tutor.cjs`。

## 整合式章節教材

2026-10-11 將 14 章重新組織為 42 個學習單元，依「概念與機轉 → 原有知識細節 → 臨床線索與下一步 → 整合病例」閱讀。每章包含：

- 學習目標與三個連貫單元；原有 168 個章節重點全部保留，可展開查閱。
- 新增因果解釋與 84 組「看到什麼／怎麼解讀／下一步」判斷提示。
- 14 個三階段模擬病例，後續線索與參考答案分開收合。
- 跨章連結及閱讀理由；首頁有視力下降、紅眼疼痛、眼位與眼瞼、藥物影響四條路線。

「遮住答案，主動回想」會收起新增解析、圖解與判斷答案。原有逐點回想紀錄鍵保留，進度檔仍相容 v1／v2／v3。新單元、病例與路線都能搜尋。

## 全冊共筆對照與主題詳解

逐頁核對 14 份原始共筆、共 758 頁，整理為 563 個主題詳解，放入原有 42 個學習單元。每個主題包含機轉與概念、臨床連結、易錯差異、口述自測、參考回答及延伸來源，並保留原 PDF 頁碼與相關基礎重點連結。

首頁可展開全冊對照；各章可查看主題大綱及頁面核對紀錄。搜尋會直接找到個別詳解，點選即可開啟並定位，也能以網址中的章節錨點再次開啟。「遮住答案，主動回想」同時適用新增詳解。

758 頁均已分為教學、題目概念或編務／重複頁；每個教學與題目頁都有主題對應。這是主題整合與原創教學重述，不是逐字轉載或官方考綱。No.01 第 42–44 頁與 Retina 第 65、69 頁的模糊／缺失圖片已在對應章節標明；無法由原檔確認的影像題不補造答案。

## 眼科核心題庫的編輯難度

筆試練習的 292 題自編題與 243 題考古改寫題，均在確認答案後才於解析中顯示難度標籤。這是依題幹、選項和解題步驟做的編輯評估，尚未用考生作答資料校正。

- 基礎（`basic`）可直接回想單一概念，或由典型線索辨識答案。
- 中等（`moderate`）需要套用概念、做簡單計算或比較相近選項。
- 進階（`advanced`）需要整合多項線索、分步推理或辨別關鍵例外。這些題目仍屬核心題庫，不會加入 Hard 計時訓練。

維護時請按題號修改 `content/core-difficulty.json`。每個核心題號只出現一次，改題時要重新檢查分級。執行 `python3 scripts/apply-enrichment.py` 會合併考古題，再把等級寫入 `index.html` 的 `questions[].difficulty`。執行 `node scripts/test-integrated-lessons.cjs` 和 `node scripts/test-specialty.cjs` 可檢查題號涵蓋、原題與答案保留、答後顯示和科別隔離。

## BCSC 分冊的編輯難度

13 冊的 540 題沿用上述三級標準，包含卷末與章內練習。筆試練習的 BCSC 及混合題庫在作答後顯示等級，原文書分冊則在選答並開啟解析後顯示。進階標籤不會把題目移入 Hard 題庫，亦不參與間隔複習排程。

單獨調整編輯難度時，依題號維護 `content/bcsc-difficulty.json`，保留原始分冊和審核雜湊。執行 `python3 scripts/apply-textbook.py` 驗證 540 個題號與分級並更新首頁內的對照表。修改筆試介面後另執行 `python3 scripts/apply-layout.py`。用 `node scripts/test-layout.cjs` 及 `node scripts/test-textbook-depth.cjs` 確認兩個入口均於答後顯示。

## Hard 和自編陌生病例的編輯難度

Hard 144 題和陌生病例 120 題也使用同一套三級標準。四庫共 1,339 題，評估時看作答所需的最少推理步驟、線索和選項區辨，不按題庫名稱或解析長度定級。筆試單庫、混合和原文書練習都在確認作答後顯示等級。只看解析或重做時隱藏等級。核心小關及 Hard 限時訓練在交卷後才顯示已作答題的等級。若試卷留存的題幹、選項或正解和現行題目有差異，保留原成績並略過評級。

依題號維護 `content/extra-difficulty.json`，再執行 `python3 scripts/apply-textbook.py` 驗證並嵌入對照表。筆試篩選與答後標籤都使用這份逐題分級。限時訓練選題、排程與既有試卷驗證仍沿用兩份病例原檔的 `difficulty`。限時訓練介面變更後執行 `python3 scripts/apply-advanced-training.py` 重建，並用 `node scripts/test-learning-project.cjs` 和 `node scripts/test-advanced-training.cjs` 檢查。

## 考古題考點練習

14 份共筆「考古題及詳解」逐題改寫為同考點的單選題，跨章重複的同一考點只保留一題（2026-11 去重後 243 題）（每題 4 個選項），併入各章題庫。「筆試練習」的題目範圍選「考古題考點」即可只練這一組，也能再搭配章節篩選。

每題解析以「考點」開頭，並附「常見陷阱」；來源列標示共筆頁碼與原題年度。這些是考點重述，不是原題：題幹、數字與選項皆已改寫，選項順序重新排列。原題依賴缺失／模糊圖片或共筆答案未定者，改為同考點的純文字題並在來源列註明，不臆測原圖內容。

### 2026-11-02 題庫與口試去重

跨章重複的同一考點只保留一題：HCQ 毒性偵測（保留 No.13 `notes-13-k15`）、閃光飛蚊幕簾缺損（保留 No.10 `notes-10-03`）、topiramate 機轉（保留 No.13 `notes-13-12`）、fluorescein 鈷藍光顏色（保留 No.05 `notes-05-k07`）。臨床口試 `notes-13-case-2` 與 `notes-07-case-2`（瞳孔阻滯 vs topiramate）重疊，併入後者。外觀相近但考不同重點的題目（內外層血視網膜屏障、兩型眼瞼下垂、不同度數的清晰範圍計算、不同年份的斜視檢查題）保留。

### 2026-11-02 章節教材去重

14 章頁面上，同一句話在單元串連、深入理解與共筆主題詳解重複出現的地方，刪去 151 句（約 3,400 字）：深入理解 48、主題詳解 87、單元串連 16。只刪不寫；每一句刪除前都確認同一頁仍有完整說法，並由另一位未參與刪除的審查者逐句核對資訊沒有遺失、段落仍通順，不通過的 74 句保留。基礎重點（原共筆整理）、判斷練習、題目與 id 都沒有變動；主題詳解仍各自說明自己標題的重點，所以與基礎重點仍有部分重疊。

## 圖解與延伸學習

圖解與來源已放進對應單元：

- 14 張原創教學示意圖，可點「放大圖解」。
- 42 組機轉、判讀與常見陷阱解析。
- 14 題進階口述挑戰，先作答再展開重點。
- 273 項章節資源（237 個不同網址）：39 筆圖譜、18 筆影片、16 筆期刊、200 筆指南與教學頁。

每組解析附來源，資源卡說明觀察重點。來源以 AAO／EyeWiki、NEI、EyeRounds、Moran CORE、AAPOS、TFOS 及原始期刊為主；較早影片或文獻已標示年代與使用範圍。外部來源內容與可用性可能變更，部分期刊全文可能需要機構權限。

本地圖解是原創概念示意，不是患者照片，也不是按比例的解剖量測。臨床照片與影片連到原提供者，未重新發布其檔案。

## 三位示範者的回答

全部 45 題面試演練（18 組通用題與 27 組臨床口試）都附 3 位虛構示範者的回答，方便比較不同背景與說法：

1. A · PGY 醫師：先給結論，30–45 秒。
2. B · 實習醫學生：按步驟說明思考過程，並守住學生角色、適時回報上級。
3. C · 由內科轉換跑道的醫師：連結全身疾病、說明機轉與紅旗，並先回應可能的追問。

在「面試演練」選題後展開對照；按「帶入此版本改寫」會把該回答附加到草稿。通用題示範為虛構經歷，請改寫成自己的真實經驗；臨床示範依共筆參考答法改寫，處置以參考答法、指引與督導為準。內容存於 `content/interview-samples.json`。

## 45 題詳細參考答案

「面試演練」每一題（18 組通用面試、27 組臨床口試）都新增「詳細參考答案」：30 秒版與答題骨架、完整口述答案、該題兩個追問的具體回答與 2–3 個延伸追問、考官在聽什麼與常見失分；可「帶入完整答案改寫」到草稿。通用題為示範說法，個人經歷一律以【】標示，請換成自己的真實內容，沒有就刪去；臨床題依共筆、各章教材與現行指引整理。內容存於 `content/interview-detailed.json`，2026-10-14 經獨立審稿修正（如 CN III 疼痛與 GCA 年齡門檻、topiramate 隅角閉鎖用藥、淋菌結膜炎 CDC 治療、研究與病人安全用語）。

## PBL 情境討論

8 個虛構三幕病例，主題涵蓋糖尿病黃斑水腫、巨細胞動脈炎、早產兒視網膜病變、視網膜母細胞瘤、術後眼內炎、兒童近視控制、特發性顱內高壓與青光眼用藥順從。每一幕先寫下事實、假說與還需要的資訊，再展開導師參考；三幕結束後列出學習議題（基礎科學、臨床決策、溝通與制度）、考官追問與一句帶走重點。討論筆記會自動保存。內容存於 `content/pbl-cases.json`。

## 臨床流程

16 個口試常考的處置流程，分為急症（化學傷、開放性眼球傷、CRAO、急性隅角閉鎖、眼內炎、眼眶腔室症候群、GCA）、當日處理（視網膜剝離、視乳頭水腫、接觸鏡角膜炎）、操作安全（散瞳、玻璃體內注射）與篩檢照會（糖尿病視網膜病變、ROP、HCQ、住院會診）。每個流程含步驟與理由、不可省略的步驟、紅旗、常見錯誤、考官提問與 SBAR 回報範例，可切換「遮住細節」或「排序練習」。內容存於 `content/clinical-workflows.json`。

PBL 與流程內容於 2026-10-13 由獨立審稿依 AAO／EyeWiki、AAP、ACR／EULAR、NANOS 與主要試驗（EVS、ETROP、LAMP、LiGHT、IIHTT、Protocol V）核對並修正；處置仍以最新指引、院內規範與督導為準。

## 我的連結

可收藏 App 內位置（章節基礎重點、共筆主題詳解、學習單元、PBL、流程，例如 `#notes-02-section-2`、`#pbl-dr`、`#wf-chemical`）或任何 http(s) 外部網址並加註、分類。各段落的「☆ 收藏連結」與頂端「☆ 收藏此頁」可一鍵收藏。連結與其他進度一樣會自動保存並可同步；刪除會留下紀錄，避免其他裝置或舊備份把它復原。每個畫面都有可分享的網址，例如 `#topic-notes-02`、`#interview-notes-01-case-1`、`#links`。

## 使用與內容範圍

公開版未包含私人申請資料、個人研究結果、私人文件連結或原始共筆全文。個人面試模板與故事、證據卡需自行填寫。

進度（作答、草稿、筆記、連結、勾選）會自動保存在目前瀏覽器，重新整理或關閉分頁都不會遺失，不必再匯出。再次開啟（沒有指定網址時）會回到上次的畫面，筆試練習接續同一輪、同一題並顯示本輪已答，PBL 已展開的幕次、最近的章節與面試題也會保留；這部分只存在各自的裝置，不同步、不匯出。網站本身不會收到你的草稿或學習紀錄。

### 保存與同步

左側選單「保存與同步」（或點頂端的保存狀態）可設定：

- **此裝置**：預設自動保存在瀏覽器（localStorage）；共用電腦可關閉，並用「清除此裝置資料」刪除進度與 token。若瀏覽器不允許保存（部分無痕模式），會改提示匯出。
- **雲端同步**：連上自己的 GitHub 私人 repo 後，進度會寫入該 repo 的 `progress.json`，手機與電腦自動合併（每個項目保留較新的紀錄）。變更後約 30 秒、切換分頁或重新開啟時同步；每次同步是一筆 commit，可在 GitHub 查看或還原舊版本。
  1. 在 GitHub 建立 **Private** repo（例如 `ophthalmology-progress`，勾選 Add a README file）。
  2. 建立 [fine-grained token](https://github.com/settings/personal-access-tokens/new)：Repository access 只選這個 repo；Repository permissions → Contents 設為 Read and write。
  3. 在「保存與同步」填入帳號、repo 名稱與 token，按「連線並同步」。其他裝置：在已連線的裝置按「連線另一台裝置」，用手機掃 QR code 或在其他電腦開啟「複製設定連結」，確認 repo 後按「連線並同步」。設定連結把 token 放在網址 # 之後（不會送到伺服器），開啟後立即從網址移除，且只預填、需本人確認，避免他人的連結把進度導向別的 repo；QR 面板 2 分鐘後自動隱藏。
  公開 repo 會被拒絕。Token 只用於 api.github.com，保存在該瀏覽器（可選擇不記住），不會進入匯出檔；可隨時在 GitHub 撤銷。注意：同一個 `*.github.io` 網域下的其他 Pages 網站與本站共用瀏覽器儲存空間。
- **手動備份（選用）**：「匯出進度」仍會下載 v1–v3 相容的 JSON；「匯入進度」會合併，較新的紀錄保留。

教材供學習複習，不屬於官方考綱或歷屆試題。臨床處置依實際評估、督導與院內規範。

## 維護與發布

- `content/study-enrichment.json`：整合單元、病例、跨章路線、深入解析、圖說、外部資源及來源對應。
- `content/source-coverage.json`：14 份共筆的頁面核對紀錄、563 個主題詳解、原檔限制與單元對應。
- `assets/figures/notes-01.svg` 至 `notes-14.svg`：本地教學圖解。
- `content/interview-samples.json`：45 題面試演練的 3 位示範者回答。
- `content/past-exam-questions.json`：243 題考古題考點改寫題；每次建置都會重新併入題庫（`pastExam: true`）；自編題 292 題。
- `content/interview-detailed.json`：45 題面試演練的詳細參考答案與追問回答。
- `content/pbl-cases.json`、`content/clinical-workflows.json`：PBL 情境與臨床流程；來源 ID 必須是章節資源中已有的連結。
- `scripts/progress-sync.js`：自動保存、回到上次畫面、GitHub 私人 repo 同步與裝置設定 QR，由建置腳本嵌入。
- `scripts/specialty-registry.js`：科別登錄表（共 5 個臨床科別，僅保留有甄選面試的科別），由 `apply-enrichment.py` 以 `<script id="specialty-boot">` 嵌入（必須帶屬性，建置會改寫所有無屬性的 `<script>`），每個非眼科科別（`ent`、`rad`、`nm`、`neuro`）都有獨立的 `course-data-<科>` 索引，記錄教材 SHA-256 和腳本完整性摘要。首頁與左側欄皆可切換科別（眼科 `./`、其他科 `./?s=<科別代碼>`；未登錄或已移除的代碼，例如舊的 `?s=pmr`，會回到眼科）；尚未匯入教材的段落會顯示「內容待補」，不混入眼科題目或章節。各科使用自己的本機保存前綴（`<科>-prep:`）、雲端檔案（`progress-<科>.json`）與進度格式（`<科>-prep-progress-v1`），彼此不能互相匯入。眼科維持原本的 `course-data`、`oph-prep:`、`progress.json` 與 v1／v2／v3 格式。
- `scripts/vendor/qrcode.js`：[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4（MIT，授權見 `scripts/vendor/qrcode-generator.LICENSE`），僅在顯示設定 QR code 時載入。
- 建置會把產生的程式區塊放回原位，不移動其他工具（例如共筆考前衝刺）加入的程式。
- `scripts/practice-ui.js`、`scripts/practice-ui.css`：PBL、流程、我的連結與網址路由的介面，由建置腳本嵌入。
- `scripts/apply-enrichment.py`：驗證並將深入教材嵌入 `index.html`，同時保留題庫與進度資料格式。
- `scripts/apply-specialty.py`：驗證各科 `content/<科別代碼>/` 教材與題庫（強制檢查每題正解與每個項目的 `source` 來源依據），產生 `assets/specialty/<科>.js` 並更新首頁的索引，逐位元組確認眼科 `course-data` 不變。請將生成的腳本與 `index.html` 一同提交。詳見 [分科教材規格](docs/specialty-content-schema.md)。

更新內容後執行：

```bash
python3 scripts/apply-enrichment.py --check
python3 scripts/apply-enrichment.py
python3 scripts/apply-specialty.py
python3 scripts/apply-specialty.py --check
node scripts/test-integrated-lessons.cjs
node scripts/test-source-coverage.cjs
node scripts/test-practice-sections.cjs
node scripts/test-progress-sync.cjs
node scripts/test-specialty.cjs
```

建置會檢查原章節與深入解析的完整分配、來源 ID、圖解、跨章目標，以及頁面分區、教學與題目頁對應、主題單元和原檔限制。回歸測試涵蓋資料保留、搜尋與定位、回想、病例收合、進度匯入／匯出，以及自動保存與模擬 GitHub 的雙裝置同步、衝突重試、token 錯誤與公開 repo 拒絕；這些為模擬 DOM 測試，不能取代實際瀏覽器版面檢查。

若重新匯入已清理的基礎 `index.html`，必須保留本儲存庫的 `content/`、`assets/` 和腳本，並再次執行上述步驟，避免移除深入教材。不得匯入含私人資料的完整 App。

GitHub Pages 發布來源為 `main` 分支根目錄；提交並推送後會自動更新。


### 甄試訓練日誌

「甄試訓練日誌」串連現有三個題池、SRS、筆試與面試。目標日期可空白；每日分鐘預設30，可在15–120間調整。到期錯題優先，今日題單建立後保持穩定，原有進度與所有入口持續可用。

練習里程只記錄參與，不代表醫療能力、考試成績或錄取機率。首次有效作答或提交前已到期的作答，每題每天10 XP（同來源與題目共用鍵，每日最多20題）；口述完成倒數、本輪編輯草稿、逐項自評確認與反思後，每日20 XP。低自評同樣可記錄。限時小關、設定、清單勾選、解析揭示與熟悉度評級不另給分；合併多裝置紀錄後仍以每日有效上限計算。舊進度不回灌XP，超額練習照常保存。

限時筆試小關每日一份10題、10分鐘；離開頁面倒數繼續，重開沿用原題序、選項快照、已選答案與絕對截止時間。交卷前不顯示正誤，到期或交卷後一次結算，未答列入未答與需回訪。它是練習小關，不是正式考試。

計畫、申請筆記、人工核對狀態與練習證據沿用原本的 `entries/meta` 及保存/私人同步設定；手動關閉選項保留。不新增錄音、遙測或公開分享。正式站與預覽若不同origin，裝置進度會分開；預覽無舊資料不代表正式站資料遺失。

建置順序：

```bash
python3 scripts/apply-enrichment.py
python3 scripts/apply-textbook.py
python3 scripts/apply-learning-project.py
python3 scripts/apply-textbook.py --check
python3 scripts/apply-learning-project.py --check
node scripts/test-learning-project.cjs
```

`build-learning-project.yml`僅能在issue12功能分支，以精確來源SHA重建並比對已審查的index雜湊，正常fast-forward產生index子提交；拒絕分支移動及main寫入。獨立PR測試workflow只有read權限。合併與正式發布由人處理。

### Hard｜臨床推理

首頁及選單可直接進入Hard臨床推理，選領域不計時深練，或開始12題／18分鐘的混合訓練。進階題是原創多步病例與接近正解的干擾選項，獨立醫學、來源、數值及題目推理檢查以逐題內容雜湊鎖定。難度由作者設定，尚未以使用者前兩場實際甄試題目校準。

限時Hard只取已審核進階題，先涵蓋各可用領域，再依領域輪流補題；域內到期題優先，接著未答、弱項與其他題。少於12題時會明示實際題數，不以基礎題湊數。題序、來源選項索引、已選答案與絕對截止時間持久保存，離開頁面倒數繼續；交卷前隱藏答案、解析及來源提示，交卷後顯示各領域含未答的結果、決定性線索、最接近干擾項與改變條件後的判斷。原10題／10分鐘基礎小關及其紀錄仍可開啟，與同日Hard互不覆寫。

新進階題沿用extra題池與原SRS、保存、私人同步及里程規則。日常題單仍優先所有舊題池的到期題；新題探索再優先Hard。原有已建立的今日題單、共筆題、原書概念題及120題自編題不改寫。

- `content/textbook-depth/advanced-practice.json`：已審核原創進階題；來源仍追溯原文書與外部主要來源，不含原書全文。
- `content/textbook-depth/advanced-review.json`：獨立逐題接受狀態及內容雜湊；更動已審內容需重新檢查。
- `scripts/advanced-training-core.js`：領域抽題、選項快照、計時session及驗證。
- `scripts/advanced-practice.js`：舊120題與新進階題的單一extra索引，兩種載入順序皆保留原ID。

完整建置與本次驗證：

```bash
python3 scripts/apply-enrichment.py
python3 scripts/apply-textbook.py
python3 scripts/apply-learning-project.py
python3 scripts/apply-advanced-training.py
python3 scripts/apply-advanced-training.py --check
python3 scripts/validate-advanced.py
python3 scripts/test-advanced-validation.py
node scripts/test-advanced-training.cjs
node scripts/test-study-srs.cjs
```

`build-advanced-training.yml`只允許issue16功能分支，以精確來源SHA與分支lease重建並比對審查雜湊，只正常fast-forward產生index；拒絕main及分支移動。`test-advanced-training.yml`只有read權限。原有PR回歸測試仍會執行。
