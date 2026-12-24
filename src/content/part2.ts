/**
 * Original Part 2 (question-response) items, written for this app.
 * Each item: a spoken question or statement and three spoken responses; exactly one fits.
 */
export type P2Tag = 'wh' | 'yn' | 'choice' | 'request' | 'statement' | 'neg'

export interface P2Item {
  id: string
  tag: P2Tag
  q: string
  qzh: string
  opts: string[]
  optsZh: string[]
  ans: number
  why: string[]
}

export const P2_TAG_LABEL: Record<P2Tag, string> = {
  wh: '疑問詞問句',
  yn: 'Yes / No 問句',
  choice: '選擇問句（A or B）',
  request: '請求、提議',
  statement: '直述句',
  neg: '否定問句、附加問句',
}

type Raw = [tag: P2Tag, q: string, qzh: string, opts: [string, string][], ans: number, why: string[]]

const RAW: Raw[] = [
  ['wh', 'When will the new printer arrive?', '新的印表機什麼時候會到？', [
    ['In the supply room.', '在儲藏室。'],
    ['By Thursday at the latest.', '最晚星期四。'],
    ['Yes, it prints in color.', '是的，它可以印彩色。'],
  ], 1, [
    '回答的是地點（Where），題目問的是時間（When）。',
    '正確。When 問時間，「最晚星期四」直接回答。',
    'When 開頭的問句不能用 Yes / No 回答；prints 是重複 printer 的陷阱。',
  ]],
  ['wh', 'Where can I park my car?', '我可以把車停在哪裡？', [
    ['In the lot behind the building.', '大樓後面的停車場。'],
    ['For about two hours.', '大約兩個小時。'],
    ["It's a new car.", '這是一台新車。'],
  ], 0, [
    '正確。Where 問地點，回答停車的位置。',
    '回答的是多久（How long），不是地點。',
    '重複 car 的陷阱，沒有回答在哪裡停車。',
  ]],
  ['wh', "Who's in charge of the budget report?", '誰負責預算報告？', [
    ["It's due on Friday.", '星期五要交。'],
    ['Ms. Chen in Accounting.', '會計部的陳小姐。'],
    ['There is a charge of ten dollars.', '要收十美元的費用。'],
  ], 1, [
    '回答的是時間（When），題目問的是誰（Who）。',
    '正確。Who 問人，回答「會計部的陳小姐」。',
    'charge 在題目裡是「負責」（in charge of），這裡是「費用」，同字不同義的陷阱。',
  ]],
  ['wh', 'Why was the meeting canceled?', '會議為什麼取消了？', [
    ['In Conference Room B.', '在 B 會議室。'],
    ['Yes, at three o\'clock.', '是的，在三點。'],
    ['Because the manager is sick.', '因為經理生病了。'],
  ], 2, [
    '回答的是地點，題目問的是原因（Why）。',
    'Why 開頭的問句不能用 Yes 回答。',
    '正確。Why 問原因，用 Because 說明原因。',
  ]],
  ['wh', 'How long does the train ride take?', '搭火車要多久？', [
    ['About forty minutes.', '大約四十分鐘。'],
    ['From Platform 3.', '從第三月台。'],
    ["I'll take the bus.", '我會搭公車。'],
  ], 0, [
    '正確。How long 問多久，回答「大約四十分鐘」。',
    '回答的是在哪裡搭車，不是要多久。',
    '重複 take 的陷阱，沒有回答搭火車要多久。',
  ]],
  ['wh', 'How often do you visit the Tokyo office?', '你多久去一次東京辦公室？', [
    ["It's a large office.", '那是一間很大的辦公室。'],
    ['By plane.', '搭飛機。'],
    ['Twice a month.', '一個月兩次。'],
  ], 2, [
    '重複 office 的陷阱，沒有回答頻率。',
    '回答的是交通方式（How），不是頻率（How often）。',
    '正確。How often 問頻率，回答「一個月兩次」。',
  ]],
  ['wh', 'What time does the store open on Sundays?', '這家店星期天幾點開門？', [
    ['At ten A.M.', '早上十點。'],
    ["Yes, it's open.", '是的，有開。'],
    ['The grocery store on Main Street.', '大街上的雜貨店。'],
  ], 0, [
    '正確。What time 問時間，回答「早上十點」。',
    'What time 開頭的問句不能用 Yes 回答。',
    '重複 store 的陷阱，回答的是「哪一家店」。',
  ]],
  ['wh', 'Which hotel did you book for the conference?', '你為了研討會訂了哪一家飯店？', [
    ['A book about marketing.', '一本行銷的書。'],
    ['The one near the convention center.', '會議中心附近那家。'],
    ['For three nights.', '住三晚。'],
  ], 1, [
    'book 在題目裡是動詞「預訂」，這裡是名詞「書」，同字不同義的陷阱。',
    '正確。Which 問哪一個，the one = the hotel。',
    '回答的是住多久，不是哪一家。',
  ]],
  ['wh', 'Whose jacket is this?', '這是誰的外套？', [
    ["It's in the closet.", '在衣櫃裡。'],
    ['Yes, it fits well.', '是的，很合身。'],
    ["I think it's Mr. Park's.", '我想是朴先生的。'],
  ], 2, [
    '回答的是地點，題目問的是誰的。',
    'Whose 開頭的問句不能用 Yes 回答。',
    '正確。Whose 問誰的，Mr. Park\'s = 朴先生的。',
  ]],
  ['wh', 'How much does the gym membership cost?', '健身房會員要多少錢？', [
    ['Fifty dollars a year.', '一年五十美元。'],
    ['At the front desk.', '在櫃台。'],
    ["I'm a new member.", '我是新會員。'],
  ], 0, [
    '正確。How much 問價錢，回答金額。',
    '回答的是地點，不是價錢。',
    '重複 member 的陷阱，沒有回答價錢。',
  ]],
  ['wh', 'When is the sales report due?', '業績報告什麼時候要交？', [
    ['Sales went up last month.', '上個月業績上升了。'],
    ['Let me check the schedule.', '我查一下時程表。'],
    ['To the marketing team.', '交給行銷團隊。'],
  ], 1, [
    '重複 sales 的陷阱，沒有回答時間。',
    '正確。間接回答：「我查一下」也是合理回應。多益很常把這種回答當正解。',
    '回答的是交給誰，不是什麼時候。',
  ]],
  ['wh', "Where's the nearest post office?", '最近的郵局在哪裡？', [
    ['It opens at nine.', '九點開門。'],
    ['Please post the notice.', '請把公告貼出來。'],
    ["Sorry, I'm new here, too.", '抱歉，我也是剛來這裡。'],
  ], 2, [
    '回答的是時間，不是地點。',
    'post 在題目裡是「郵政」，這裡是動詞「張貼」，同字不同義的陷阱。',
    '正確。間接回答：說自己也不知道路，是合理回應。',
  ]],
  ['wh', "Who's going to train the new employees?", '誰要訓練新進員工？', [
    ['The train leaves at noon.', '火車中午出發。'],
    ["That hasn't been decided yet.", '還沒決定。'],
    ['For two weeks.', '為期兩週。'],
  ], 1, [
    'train 在題目裡是動詞「訓練」，這裡是名詞「火車」。',
    '正確。間接回答：「還沒決定」是很常見的正解。',
    '回答的是多久，不是誰。',
  ]],
  ['wh', 'Why is the elevator out of service?', '電梯為什麼停用？', [
    ["It's being inspected today.", '今天在做檢查。'],
    ['On the fifth floor.', '在五樓。'],
    ['Our service hours are nine to five.', '我們的服務時間是九點到五點。'],
  ], 0, [
    '正確。說明停用的原因：今天在檢查。不一定要用 Because 開頭。',
    '回答的是地點，不是原因。',
    '重複 service 的陷阱，沒有回答原因。',
  ]],
  ['yn', 'Did you send the invoice to Mr. Lopez?', '你把請款單寄給 Lopez 先生了嗎？', [
    ['He lives in Madrid.', '他住在馬德里。'],
    ['I lost my voice.', '我喉嚨啞了。'],
    ['Yes, this morning.', '寄了，今天早上。'],
  ], 2, [
    '提到 Mr. Lopez 但沒有回答有沒有寄。',
    'voice 和 invoice 發音相近的陷阱。',
    '正確。Yes 回答有寄，再補充時間。',
  ]],
  ['yn', 'Is there a restaurant in this building?', '這棟大樓裡有餐廳嗎？', [
    ['Yes, on the second floor.', '有，在二樓。'],
    ['The rest of the team.', '團隊其他人。'],
    ['It was built in 1990.', '它是 1990 年蓋的。'],
  ], 0, [
    '正確。Yes 回答有，再說明位置。',
    'rest 和 restaurant 開頭發音相近的陷阱。',
    'built 和 building 發音相近的陷阱，沒有回答有沒有餐廳。',
  ]],
  ['yn', 'Have you met our new director?', '你見過我們的新主任了嗎？', [
    ['The meeting room is full.', '會議室滿了。'],
    ['No, not yet.', '還沒有。'],
    ["You're going in the right direction.", '你走的方向是對的。'],
  ], 1, [
    'meeting 和 met 發音相近的陷阱。',
    '正確。No, not yet = 還沒見過。',
    'direction 和 director 發音相近的陷阱。',
  ]],
  ['yn', 'Are you coming to the training session tomorrow?', '你明天會來參加訓練課程嗎？', [
    ['By train.', '搭火車。'],
    ['It was very useful.', '那很有用。'],
    ['I have client meetings all day.', '我整天都要和客戶開會。'],
  ], 2, [
    'train 和 training 發音相近的陷阱。',
    '用過去式 was 談感想，但課程是明天，時間對不上。',
    '正確。沒有直接說 No，但「整天要開會」表示不能去。多益很愛這種間接回答。',
  ]],
  ['request', 'Can you help me move these boxes?', '你可以幫我搬這些箱子嗎？', [
    ['Sure, where do they go?', '當然，要搬到哪裡？'],
    ['A box of pens.', '一盒筆。'],
    ['I moved here last year.', '我去年搬來這裡。'],
  ], 0, [
    '正確。Sure 答應，再問要搬到哪裡，很自然。',
    '重複 box 的陷阱。',
    'moved 是「搬家」，重複 move 的陷阱。',
  ]],
  ['choice', 'Would you like coffee or tea?', '你想喝咖啡還是茶？', [
    ['Yes, I would.', '是的，我想。'],
    ['At the coffee shop.', '在咖啡店。'],
    ['Tea, please.', '請給我茶。'],
  ], 2, [
    '選擇問句（A or B）通常不能用 Yes / No 回答。',
    '重複 coffee 的陷阱，回答的是地點。',
    '正確。選擇問句直接選一個：茶。',
  ]],
  ['choice', 'Should we take a taxi or walk to the hotel?', '我們要搭計程車還是走路去飯店？', [
    ["It's only five minutes away.", '走路只要五分鐘。'],
    ['The hotel has a pool.', '那家飯店有游泳池。'],
    ['I took one yesterday.', '我昨天搭過一次。'],
  ], 0, [
    '正確。沒有直接說 walk，但「只要五分鐘」表示走路就好。',
    '重複 hotel 的陷阱。',
    'took 是 take 的過去式，談的是昨天，沒有回答這次怎麼去。',
  ]],
  ['choice', 'Do you want the report printed or sent by e-mail?', '報告你要印出來還是用電子郵件寄？', [
    ['Mr. Kim sent it.', 'Kim 先生寄的。'],
    ['E-mail is fine.', '電子郵件就可以。'],
    ['Yes, I read it.', '是的，我讀過了。'],
  ], 1, [
    '重複 sent 的陷阱，回答的是誰寄的。',
    '正確。選擇問句直接選一個：電子郵件。',
    '選擇問句不能用 Yes 回答。',
  ]],
  ['choice', 'Is the workshop on Tuesday or Wednesday?', '研習是在星期二還是星期三？', [
    ['Yes, it is.', '是的，沒錯。'],
    ['In the main hall.', '在大廳。'],
    ["Neither. It's been moved to Friday.", '都不是，改到星期五了。'],
  ], 2, [
    '選擇問句不能用 Yes 回答。',
    '回答的是地點，不是哪一天。',
    '正確。Neither（兩個都不是）也是選擇問句常見的正解。',
  ]],
  ['request', 'Could you close the window, please?', '可以請你把窗戶關起來嗎？', [
    ['Of course.', '當然。'],
    ["It's close to the station.", '它離車站很近。'],
    ["I'd like a window seat.", '我想要靠窗的座位。'],
  ], 0, [
    '正確。Of course 答應請求。',
    'close 在題目裡是「關」，這裡是「靠近」（唸法也不同：關 KLOHZ，近 KLOHSS）。',
    '重複 window 的陷阱。',
  ]],
  ['request', "Why don't we order lunch for the meeting?", '我們何不幫會議訂午餐？', [
    ['Because I was busy.', '因為我那時很忙。'],
    ["That's a good idea.", '好主意。'],
    ['They are in order of size.', '它們按照大小排列。'],
  ], 1, [
    'Why don\'t we…? 是「我們何不…」的提議，不是問原因，所以不用 Because 回答。',
    '正確。對提議表示同意。',
    'order 在題目裡是「訂購」，這裡是「順序」。',
  ]],
  ['request', 'Would you mind reviewing my presentation slides?', '你介意幫我看一下簡報投影片嗎？', [
    ['What a great view!', '景色真棒！'],
    ['He presented last week.', '他上週報告過了。'],
    ['Not at all. Send them to me.', '一點也不介意，寄給我吧。'],
  ], 2, [
    'view 和 review 發音相近的陷阱。',
    'presented 和 presentation 發音相近的陷阱。',
    '正確。Would you mind…? 問「你介意嗎」，Not at all（不介意）= 答應。',
  ]],
  ['request', "Let's go over the contract before the client arrives.", '我們在客戶到之前把合約看一遍吧。', [
    ["OK, I'll get a copy.", '好，我去拿一份。'],
    ['The client is from Toronto.', '那位客戶來自多倫多。'],
    ["It's over there.", '在那裡。'],
  ], 0, [
    '正確。對提議表示同意，並說明要去拿合約。',
    '重複 client 的陷阱。',
    '重複 over 的陷阱；go over 是「仔細看過」。',
  ]],
  ['request', 'Can I borrow your stapler for a minute?', '我可以借一下你的釘書機嗎？', [
    ["It's one minute past nine.", '現在九點一分。'],
    ['Sure, here you go.', '當然，給你。'],
    ['He borrowed my car.', '他借了我的車。'],
  ], 1, [
    '重複 minute 的陷阱。',
    '正確。答應借出，here you go = 拿去吧。',
    '重複 borrow 的陷阱，主詞也不對。',
  ]],
  ['request', 'How about meeting at the café on Fifth Street?', '我們約在第五街的咖啡店如何？', [
    ['About ten people.', '大約十個人。'],
    ['I met him there.', '我在那裡遇到他。'],
    ['Sure. What time works for you?', '好啊，你幾點方便？'],
  ], 2, [
    'How about…? 是提議，不是問數量；About 是重複發音的陷阱。',
    'met 和 meeting 發音相近的陷阱。',
    '正確。同意提議，再確認時間。',
  ]],
  ['request', 'Would you like me to print the agenda?', '要我幫你把議程印出來嗎？', [
    ['Thanks, that would be helpful.', '謝謝，那會很有幫助。'],
    ['He likes it a lot.', '他很喜歡。'],
    ["It's on page two.", '在第二頁。'],
  ], 0, [
    '正確。Would you like me to…? 是主動幫忙，用道謝接受。',
    '重複 like 的陷阱，主詞也不對。',
    '回答的是位置，沒有回應要不要幫忙。',
  ]],
  ['statement', "The projector in Room 5 isn't working.", '5 號會議室的投影機壞了。', [
    ["We're working late tonight.", '我們今晚要加班。'],
    ['It was a five-year project.', '那是一個五年的計畫。'],
    ["I'll call the technician.", '我來打電話給技師。'],
  ], 2, [
    '重複 working 的陷阱。',
    'project 和 projector 發音相近，five 也是重複的陷阱。',
    '正確。對問題提出解決辦法。',
  ]],
  ['statement', "I can't find my ID badge.", '我找不到我的識別證。', [
    ['Did you check your desk drawer?', '你找過書桌抽屜了嗎？'],
    ["That's a bad idea.", '那是個壞主意。'],
    ['Yes, I found the hotel.', '是的，我找到飯店了。'],
  ], 0, [
    '正確。用反問提出建議，是直述句常見的正解。',
    'bad、idea 和 badge、ID 發音相近的陷阱。',
    'found 是 find 的過去式，重複字的陷阱。',
  ]],
  ['statement', 'The client wants to change the delivery date.', '客戶想要更改交貨日期。', [
    ["Here's your change.", '這是找您的零錢。'],
    ['To which day?', '要改到哪一天？'],
    ['The delivery truck is blue.', '送貨卡車是藍色的。'],
  ], 1, [
    'change 在題目裡是「更改」，這裡是「零錢」。',
    '正確。追問細節：要改到哪一天。',
    '重複 delivery 的陷阱。',
  ]],
  ['statement', 'Our flight has been delayed by two hours.', '我們的班機延誤了兩個小時。', [
    ['It was a two-hour meeting.', '那是兩小時的會議。'],
    ["Let's get something to eat, then.", '那我們去吃點東西吧。'],
    ['On the flight to Seoul.', '在飛往首爾的班機上。'],
  ], 1, [
    '重複 two hours 的陷阱。',
    '正確。針對延誤提出接下來要做什麼。',
    '重複 flight 的陷阱。',
  ]],
  ['statement', 'I really enjoyed your presentation.', '我很喜歡你的簡報。', [
    ["Thank you. I'm glad it was useful.", '謝謝，很高興對你有幫助。'],
    ["It's a birthday present.", '這是生日禮物。'],
    ["I'll present it to the manager.", '我會把它呈給經理。'],
  ], 0, [
    '正確。被稱讚時道謝。',
    'present 是「禮物」，和 presentation 發音相近的陷阱。',
    'present 當動詞是「呈交」，也是發音相近的陷阱。',
  ]],
  ['statement', 'The quarterly sales figures are on your desk.', '這一季的業績數字放在你桌上了。', [
    ['A quarter past three.', '三點十五分。'],
    ['He sells cars.', '他賣車。'],
    ["Thanks, I'll look at them right away.", '謝謝，我馬上看。'],
  ], 2, [
    'quarter（十五分鐘）和 quarterly（每季的）發音相近的陷阱。',
    'sells 和 sales 發音相同的陷阱。',
    '正確。道謝並說明會馬上看。',
  ]],
  ['neg', "Isn't the conference room booked this afternoon?", '會議室今天下午不是已經被預約了嗎？', [
    ['Every afternoon at two.', '每天下午兩點。'],
    ['Yes, the sales team is using it.', '對，業務團隊在用。'],
    ['I read that book.', '我讀過那本書。'],
  ], 1, [
    '回答的是頻率，沒有回答有沒有被預約。',
    '正確。否定問句照「事實」回答：有被預約就說 Yes。',
    'book 和 booked 發音相近的陷阱。',
  ]],
  ['neg', "You've worked here for five years, haven't you?", '你在這裡工作五年了，對吧？', [
    ['The work is done.', '工作做完了。'],
    ['Five dollars each.', '每個五美元。'],
    ["Actually, it's been six.", '其實已經六年了。'],
  ], 2, [
    '重複 work 的陷阱。',
    '重複 five 的陷阱，回答的是價錢。',
    '正確。附加問句在確認事實，回答「其實是六年」是自然的更正。',
  ]],
  ['neg', "Didn't Ms. Rivera approve the budget?", 'Rivera 小姐不是核准預算了嗎？', [
    ["She's still reviewing it.", '她還在審。'],
    ['We stayed at a budget hotel.', '我們住在平價旅館。'],
    ['To the finance department.', '交給財務部。'],
  ], 0, [
    '正確。沒有說 Yes / No，但「還在審」表示還沒核准。',
    'budget 在這裡是「平價的」，重複字的陷阱。',
    '回答的是交給誰，沒有回答有沒有核准。',
  ]],
  ['neg', 'The store closes at nine, doesn\'t it?', '這家店九點關門，對吧？', [
    ['Close the door, please.', '請把門關上。'],
    ['Yes, but only on weekdays.', '對，但只有平日。'],
    ['About nine people.', '大約九個人。'],
  ], 1, [
    '重複 close 的陷阱。',
    '正確。確認是九點，再補充只有平日。',
    '重複 nine 的陷阱，回答的是人數。',
  ]],
  ['neg', "Shouldn't we hire more staff for the holiday season?", '我們不是應該為假期旺季多請一些人嗎？', [
    ['The prices are higher.', '價格比較高。'],
    ['The holiday was great.', '假期很棒。'],
    ["Yes, I'll talk to Human Resources.", '對，我會和人資部談。'],
  ], 2, [
    'higher 和 hire 發音相同的陷阱。',
    '重複 holiday 的陷阱，而且用過去式。',
    '正確。同意並說明下一步。',
  ]],
  ['wh', 'What did you think of the new logo design?', '你覺得新的標誌設計怎麼樣？', [
    ['I like the colors a lot.', '我很喜歡它的顏色。'],
    ['I think so, too.', '我也這麼認為。'],
    ['The design team is on the third floor.', '設計團隊在三樓。'],
  ], 0, [
    '正確。What did you think of…? 問意見，回答喜歡顏色。',
    '重複 think 的陷阱；I think so, too 是附和別人的意見，這裡沒有人先說意見。',
    '重複 design 的陷阱，回答的是地點。',
  ]],
  ['wh', 'Where should I send the signed contract?', '簽好的合約我應該寄到哪裡？', [
    ['He signed it yesterday.', '他昨天簽了。'],
    ['To the legal department.', '寄到法務部。'],
    ['A two-year contract.', '一份兩年的合約。'],
  ], 1, [
    '重複 signed 的陷阱，回答的是時間。',
    '正確。Where 問寄到哪裡，回答法務部。',
    '重複 contract 的陷阱。',
  ]],
  ['wh', 'When did Mr. Tanaka join the company?', '田中先生什麼時候進公司的？', [
    ["He's joining us for dinner.", '他會跟我們一起吃晚餐。'],
    ['In the marketing division.', '在行銷部門。'],
    ['About three years ago.', '大約三年前。'],
  ], 2, [
    '重複 join 的陷阱，談的是之後的晚餐。',
    '回答的是在哪個部門，不是時間。',
    '正確。When 問時間，用過去的時間回答。',
  ]],
  ['wh', 'Who should I call about the broken copier?', '影印機壞了我應該打給誰？', [
    ['The maintenance office, extension 204.', '維修室，分機 204。'],
    ['A copy of the receipt.', '一份收據影本。'],
    ['It broke this morning.', '今天早上壞的。'],
  ], 0, [
    '正確。Who 也可以用單位回答：打給維修室。',
    'copy 和 copier 發音相近的陷阱。',
    '重複 broke 的陷阱，回答的是時間。',
  ]],
  ['wh', 'How did the job interview go?', '面試結果怎麼樣？', [
    ['By subway.', '搭地鐵。'],
    ['Better than I expected.', '比我預期的好。'],
    ['At two o\'clock.', '兩點。'],
  ], 1, [
    'How did … go? 是問「進行得如何」，不是問怎麼去；go 是陷阱。',
    '正確。回答面試的結果。',
    '回答的是時間。',
  ]],
  ['request', "Why don't you take the day off tomorrow?", '你明天何不請一天假？', [
    ['Because I was sick.', '因為我那時生病了。'],
    ['Turn it off, please.', '請把它關掉。'],
    ['I have too much work to do.', '我工作太多了。'],
  ], 2, [
    'Why don\'t you…? 是建議，不是問原因；用 Because 回答是陷阱，而且 was 是過去式。',
    '重複 off 的陷阱。',
    '正確。用理由婉拒建議，是常見的正解。',
  ]],
  ['wh', 'Which of these chairs would you like for your office?', '這些椅子你想要哪一張放在辦公室？', [
    ['The office is on the tenth floor.', '辦公室在十樓。'],
    ['The black one looks comfortable.', '黑色那張看起來很舒服。'],
    ["Yes, I'd like that.", '好啊，我想要。'],
  ], 1, [
    '重複 office 的陷阱。',
    '正確。Which 問哪一個，the black one = 黑色那張椅子。',
    'Which 開頭的問句不能用 Yes 回答。',
  ]],
]

export const PART2: P2Item[] = RAW.map(([tag, q, qzh, opts, ans, why], i) => ({
  id: `l2:${i + 1}`,
  tag,
  q,
  qzh,
  opts: opts.map((o) => o[0]),
  optsZh: opts.map((o) => o[1]),
  ans,
  why,
}))

export const P2_BY_ID = new Map(PART2.map((x) => [x.id, x]))
