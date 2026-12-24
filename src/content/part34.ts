/**
 * Original Part 3 (conversations) and Part 4 (short talks) sets, written for this app.
 * Speakers: W / M (and W2 / M2 for a third speaker). Each set has three questions;
 * `ev` lists the transcript lines that give the answer.
 */
export type Level = 1 | 2 | 3
export const LEVEL_LABEL: Record<Level, string> = { 1: '基礎', 2: '中等', 3: '進階' }

export type Speaker = 'W' | 'M' | 'W2' | 'M2'
export interface Line { sp: Speaker; en: string; zh: string }

export interface SetQuestion {
  id: string
  q: string
  qzh: string
  opts: string[]
  ans: number
  why: string[]
  ev: number[]
}

export interface P34Set {
  id: string
  part: 3 | 4
  level: Level
  title: string
  kind: string
  lines: Line[]
  qs: SetQuestion[]
}

export const SPEAKER_LABEL: Record<Speaker, string> = { W: '女', M: '男', W2: '女 2', M2: '男 2' }

type RawQ = [q: string, qzh: string, opts: string[], ans: number, why: string[], ev: number[]]
type RawSet = [part: 3 | 4, level: Level, title: string, kind: string, lines: [Speaker, string, string][], qs: RawQ[]]

const RAW: RawSet[] = [
  [3, 1, '訂辦公用品', '同事對話', [
    ['W', "Hi, Tom. I'm placing the office supply order this afternoon. Do you need anything?", '嗨，Tom。我今天下午要訂辦公用品，你需要什麼嗎？'],
    ['M', "Yes, actually. We're almost out of printer paper, and I need a new desk lamp. Mine stopped working yesterday.", '有。我們的印表機紙快用完了，我也需要一盞新檯燈，我的昨天壞了。'],
    ['W', "OK, I'll add both. The supplier usually delivers on Thursdays.", '好，兩個我都加上。廠商通常星期四送貨。'],
    ['M', "Thursday? I'm preparing a big report for Wednesday's meeting. I might need paper before then.", '星期四？我在準備星期三開會要用的大報告，可能在那之前就需要紙。'],
    ['W', 'In that case, take a few packs from the storage room on the third floor. There should be some left.', '這樣的話，你去三樓儲藏室拿幾包吧，應該還有剩。'],
    ['M', "Great. I'll go there now.", '太好了，我現在就去。'],
  ], [
    ['What is the woman doing this afternoon?', '女子今天下午要做什麼？',
      ['Repairing a lamp', 'Placing an order', 'Leading a meeting', 'Cleaning a storage room'], 1, [
        '壞掉的是男子的檯燈，女子沒有說要修。',
        '正確。女子一開始就說 I\'m placing the office supply order this afternoon（今天下午要訂辦公用品）。',
        '星期三的會議是男子要報告，不是女子主持。',
        '儲藏室是女子建議男子去拿紙的地方，不是要打掃。',
      ], [0]],
    ['Why is the man concerned?', '男子為什麼擔心？',
      ['A report contains errors.', 'A lamp is too expensive.', 'A delivery may arrive too late.', 'A meeting has been canceled.'], 2, [
        '男子只說在準備報告，沒有說報告有錯。',
        '對話沒有提到價錢。',
        '正確。廠商星期四才送貨，但他星期三開會前就需要紙（I might need paper before then）。',
        '會議沒有取消，他正在為星期三的會議做準備。',
      ], [2, 3]],
    ['What does the woman suggest?', '女子建議什麼？',
      ['Calling the supplier', "Borrowing a coworker's lamp", 'Postponing the meeting', 'Getting paper from a storage room'], 3, [
        '女子沒有建議打給廠商。',
        '對話沒有提到借檯燈。',
        '對話沒有提到延期。',
        '正確。take a few packs from the storage room = 去儲藏室拿幾包紙。',
      ], [4]],
  ]],
  [3, 1, '餐廳訂位', '電話', [
    ['M', 'Good evening, Bella Cucina. How can I help you?', '晚安，這裡是 Bella Cucina 餐廳，有什麼可以為您服務的嗎？'],
    ['W', "Hi, I'd like to book a table for eight people this Friday at seven. It's for a colleague's retirement dinner.", '你好，我想訂這星期五晚上七點、八個人的位子，是同事的退休餐會。'],
    ['M', "I'm sorry, but we're fully booked at seven. We do have a table at eight thirty.", '很抱歉，七點已經訂滿了。八點半還有一桌。'],
    ['W', "Hmm, that's a little late. Some of my coworkers have to catch the last train home.", '嗯，有點晚，我有些同事要趕末班車回家。'],
    ['M', 'I understand. Our private room upstairs is free at six, if that works. It seats up to ten.', '我了解。如果可以的話，我們樓上的包廂六點有空，最多可以坐十個人。'],
    ['W', 'Six is perfect. Please reserve it under the name Grace Liu.', '六點很好，請用 Grace Liu 的名字預訂。'],
  ], [
    ['Why is the woman calling?', '女子為什麼打電話？',
      ['To make a reservation', 'To change an order', 'To complain about a meal', 'To apply for a job'], 0, [
        '正確。I\'d like to book a table = 我想訂位。book 在這裡是「預訂」。',
        '她是第一次打來訂位，沒有要更改。',
        '對話沒有抱怨餐點。',
        'retirement（退休）是餐會的原因，不是她要應徵工作。',
      ], [1]],
    ['What problem does the woman mention?', '女子提到什麼問題？',
      ['The restaurant is far away.', 'Some coworkers need to take a train.', 'The price is too high.', 'A coworker cannot come on Friday.'], 1, [
        '對話沒有提到距離。',
        '正確。八點半太晚，因為有些同事要趕末班車（catch the last train）。',
        '對話沒有提到價錢。',
        '她沒有說誰星期五不能來。',
      ], [3]],
    ['What does the man offer?', '男子提供什麼？',
      ['A discount', 'A free dessert', 'A private room', 'A table outdoors'], 2, [
        '對話沒有提到折扣。',
        '對話沒有提到甜點。',
        '正確。Our private room upstairs is free at six = 樓上的包廂六點有空。free 在這裡是「空著的」，不是免費。',
        '包廂在樓上（upstairs），不是戶外。',
      ], [4]],
  ]],
  [3, 2, '面試邀約', '電話', [
    ['W', 'Hello, Mr. Ahmed? This is Karen Wu from Brightline Logistics. We received your application for the warehouse supervisor position.', '喂，Ahmed 先生嗎？我是 Brightline 物流的 Karen Wu。我們收到您應徵倉庫主管的申請了。'],
    ['M', 'Oh, thank you for calling.', '喔，謝謝您打來。'],
    ['W', "We'd like to invite you for an interview. Would next Tuesday at ten work for you?", '我們想邀請您來面試。下星期二早上十點您方便嗎？'],
    ['M', "Unfortunately, I'm taking a training course all day on Tuesday. Is Wednesday possible?", '很不巧，我星期二整天都要上訓練課程。星期三可以嗎？'],
    ['W', 'Let me see... Yes, Wednesday at two is open. Please bring a copy of your forklift license.', '我看看……可以，星期三下午兩點有空。請帶一份您的堆高機執照影本。'],
    ['M', 'Sure. Should I come to your main office?', '好的。我要到總公司嗎？'],
    ['W', "No, the interview will be at our warehouse on Harbor Road. I'll e-mail you a map.", '不用，面試在我們港口路的倉庫。我會用電子郵件寄地圖給您。'],
  ], [
    ['Who most likely is the woman?', '女子最可能是誰？',
      ['A delivery driver', 'A training instructor', 'A warehouse customer', 'A recruiter'], 3, [
        '她是物流公司的人，但打來是談面試，不是送貨。',
        '訓練課程是男子要去上的，和女子無關。',
        '她代表公司邀請面試，不是客戶。',
        '正確。她收到應徵資料並邀請面試，最可能是負責招募的人（recruiter）。',
      ], [0, 2]],
    ["Why can't the man come on Tuesday?", '男子為什麼星期二不能來？',
      ['He will be taking a course.', 'He has another interview.', 'He will be out of town.', 'He has to work late.'], 0, [
        '正確。I\'m taking a training course all day on Tuesday = 星期二整天要上課。',
        '他沒有提到其他面試。',
        '他沒有說要出城。',
        '他沒有說要加班。',
      ], [3]],
    ['What will the woman send to the man?', '女子會寄什麼給男子？',
      ['A contract', 'A copy of a license', 'A map', 'A schedule'], 2, [
        '還在面試階段，沒有提到合約。',
        '執照影本是男子要帶去的，不是女子寄的。',
        '正確。I\'ll e-mail you a map = 我會用電子郵件寄地圖給您。',
        '對話沒有提到寄時程表。',
      ], [6]],
  ]],
  [3, 2, '新的排程軟體', '三人對話', [
    ['W', 'Daniel, Kevin, have you both tried the new scheduling software yet?', 'Daniel、Kevin，你們兩個試過新的排程軟體了嗎？'],
    ['M', "I have. It's much faster than the old system, but I can't figure out how to share my calendar.", '試過了，比舊系統快很多，但我搞不懂怎麼分享我的行事曆。'],
    ['M2', 'I had the same problem. The IT department is holding a short training session on Thursday morning.', '我也有同樣的問題。資訊部星期四早上有一場簡短的訓練課。'],
    ['W', 'Good. I want everyone on our team to attend. We need to start using shared calendars by the end of the month.', '很好。我希望我們團隊每個人都去。我們月底前就要開始用共享行事曆。'],
    ['M', "Thursday morning? I'm meeting a client then.", '星期四早上？那時我要見客戶。'],
    ['M2', "They're recording the session, so you can watch it later.", '他們會把課程錄下來，所以你可以之後再看。'],
  ], [
    ['What are the speakers mainly discussing?', '說話者主要在討論什麼？',
      ['An office move', 'A new software program', 'A client complaint', 'A computer repair'], 1, [
        '對話沒有提到搬辦公室。',
        '正確。第一句就問 the new scheduling software（新的排程軟體），整段都在談它。',
        '男子只說星期四要見客戶，沒有客訴。',
        '軟體只是不會用，沒有東西壞掉。',
      ], [0]],
    ['What does the woman want team members to do?', '女子希望團隊成員做什麼？',
      ['Update a client list', 'Buy new computers', 'Attend a training session', 'Work on Thursday evening'], 2, [
        '對話沒有提到客戶名單。',
        '對話沒有提到買電腦。',
        '正確。I want everyone on our team to attend = 希望大家都去參加訓練課。',
        '訓練課是星期四早上，不是晚上加班。',
      ], [3]],
    ['According to one of the men, what will be available later?', '根據其中一位男子，之後可以取得什麼？',
      ['A user manual', 'A new laptop', 'A meeting room', 'A recording of a session'], 3, [
        '對話沒有提到使用手冊。',
        '對話沒有提到筆電。',
        '對話沒有提到會議室。',
        '正確。They\'re recording the session, so you can watch it later = 課程會錄影，之後可以看。',
      ], [5]],
  ]],
  [3, 2, '飯店入住', '櫃台', [
    ['M', "Hi, I'm checking in. The reservation is under Lee, for three nights.", '你好，我要辦入住。訂房名字是 Lee，住三晚。'],
    ['W', 'Welcome, Mr. Lee. Hmm, I see a reservation for two nights, not three.', '歡迎，Lee 先生。嗯，我這邊看到的是兩晚，不是三晚。'],
    ['M', 'Really? I booked it on your Web site last week. I have the confirmation e-mail on my phone.', '真的嗎？我上週在你們網站上訂的，我手機裡有確認信。'],
    ['W', "Could I see it, please? ... Oh, you're right. Our system must have made an error. I'll correct it now.", '可以讓我看一下嗎？……喔，您說得對，一定是我們的系統出錯了。我現在就幫您更正。'],
    ['W', "And to apologize, I'll give you a voucher for a free breakfast each morning.", '另外，為了表示歉意，我會給您每天早上免費早餐的兌換券。'],
    ['M', "That's very kind. Thank you.", '你們真好，謝謝。'],
  ], [
    ['Where most likely are the speakers?', '說話者最可能在哪裡？',
      ['At a hotel', 'At an airport', 'At a restaurant', 'At a travel agency'], 0, [
        '正確。checking in、reservation for three nights（住三晚）→ 飯店櫃台。',
        '機場也有 check in，但「住三晚」只會是飯店。',
        '早餐券是補償，不代表他們在餐廳。',
        '他是在飯店網站自己訂的，不是在旅行社。',
      ], [0]],
    ['What does the man show the woman?', '男子給女子看什麼？',
      ['A credit card', 'A confirmation e-mail', 'A passport', 'A receipt'], 1, [
        '對話沒有提到信用卡。',
        '正確。I have the confirmation e-mail on my phone，女子接著說 Could I see it?',
        '對話沒有提到護照。',
        '對話沒有提到收據。',
      ], [2, 3]],
    ['What does the woman offer the man?', '女子提供男子什麼？',
      ['A room upgrade', 'A parking discount', 'A late checkout', 'Free breakfast'], 3, [
        '對話沒有提到升等房間。',
        '對話沒有提到停車。',
        '對話沒有提到延後退房。',
        '正確。a voucher for a free breakfast each morning = 每天早上免費早餐的兌換券。',
      ], [4]],
  ]],
  [3, 3, '新產品銷售不佳', '同事對話', [
    ['W', "The sales numbers for our new juice line came in. They're lower than we expected, especially in the northern region.", '我們新果汁系列的銷售數字出來了，比預期的低，尤其是北區。'],
    ['M', 'I saw that. I think the problem is the price. Our competitor just lowered theirs by fifteen percent.', '我看到了。我覺得問題出在價格，競爭對手剛降價百分之十五。'],
    ['W', 'Should we lower ours, too?', '我們也要降價嗎？'],
    ['M', "I'm not sure we can afford that.", '我不確定我們負擔得起。'],
    ['W', 'What if we offer free samples at supermarkets instead? Customers might buy it once they taste it.', '那改成在超市提供免費試喝呢？顧客喝過也許就會買。'],
    ['M', "That could work. I'll ask the finance team how much a sampling campaign would cost.", '那可能有用。我去問財務部，試喝活動要花多少錢。'],
  ], [
    ['What problem are the speakers discussing?', '說話者在討論什麼問題？',
      ['A shipping delay', 'A shortage of staff', 'Low sales of a product', 'A damaged shipment'], 2, [
        '對話沒有提到運送延誤。',
        '對話沒有提到人手不足。',
        '正確。sales numbers … lower than we expected = 銷售比預期低。',
        '對話沒有提到貨物損壞。',
      ], [0]],
    ['What does the man imply when he says, "I\'m not sure we can afford that"?', '男子說「我不確定我們負擔得起」，暗示什麼？',
      ['Lowering the price may cost the company too much.', 'He wants to hire more staff.', 'He thinks the sales figures are wrong.', 'He will cancel a contract.'], 0, [
        '正確。女子問要不要也降價，他回答負擔不起 → 降價對公司代價太大。這類題要看前一句在講什麼。',
        '對話沒有提到招人。',
        '他說「我看到了」，沒有懷疑數字。',
        '對話沒有提到合約。',
      ], [2, 3]],
    ['What will the man most likely do next?', '男子接下來最可能做什麼？',
      ['Visit a supermarket', 'Contact the finance team', 'Call a competitor', 'Design a new label'], 1, [
        '超市是試喝活動的地點，他沒有說要去。',
        '正確。I\'ll ask the finance team how much … would cost = 去問財務部要花多少錢。',
        '對話沒有說要聯絡競爭對手。',
        '對話沒有提到標籤設計。',
      ], [5]],
  ]],
  [3, 3, '選年會場地', '三人對話', [
    ['W', 'Thanks for joining the call. We need to choose a venue for the annual sales conference in May.', '謝謝大家參加這通電話。我們要為五月的年度業務大會選場地。'],
    ['W2', 'I visited the Harbor View Hotel last week. The ballroom is beautiful, but it only holds two hundred people.', '我上週去看了港景飯店，宴會廳很漂亮，但只能容納兩百人。'],
    ['M', "That won't be enough. We're expecting about two hundred fifty this year.", '那不夠。我們今年預計大約有兩百五十人。'],
    ['W', 'What about the Lakeside Convention Center?', '那湖畔會議中心呢？'],
    ['M', "It's big enough, and it's close to the airport, which is convenient for people flying in.", '它夠大，又離機場近，對搭飛機來的人很方便。'],
    ['W2', 'The only issue is that their May dates are filling up quickly.', '唯一的問題是，他們五月的檔期很快就要訂滿了。'],
    ['W', "Then let's not wait. Michael, could you call them today and reserve the second week of May?", '那我們別等了。Michael，你今天可以打給他們，訂五月的第二週嗎？'],
  ], [
    ['What event are the speakers planning?', '說話者在規劃什麼活動？',
      ['A product launch', 'A retirement party', 'A job fair', 'A sales conference'], 3, [
        '對話沒有提到新產品發表。',
        '對話沒有提到退休。',
        '對話沒有提到徵才。',
        '正確。the annual sales conference in May = 五月的年度業務大會。',
      ], [0]],
    ['Why is the Harbor View Hotel unsuitable?', '為什麼港景飯店不適合？',
      ['It is too small.', 'It is too expensive.', 'It is far from the airport.', 'It is being renovated.'], 0, [
        '正確。只能容納兩百人，但今年預計兩百五十人（That won\'t be enough）。',
        '對話沒有提到價錢。',
        '靠近機場的是湖畔會議中心，對話沒有說港景飯店遠不遠。',
        '對話沒有提到整修。',
      ], [1, 2]],
    ['What is the man asked to do?', '男子被要求做什麼？',
      ['Visit a hotel', 'Book a venue', 'Send invitations', 'Arrange flights'], 1, [
        '去看飯店的是另一位女子（上週已經去過了）。',
        '正確。Michael, could you call them today and reserve the second week of May? → 預訂場地。',
        '對話沒有提到寄邀請函。',
        'flying in 只是說明機場近很方便，沒有要他訂機票。',
      ], [6]],
  ]],
  [3, 2, '汽車保養', '電話', [
    ['W', 'Hi, I\'m calling to check on my car. I dropped it off this morning for an oil change.', '你好，我打來問我的車。我今天早上把車送去換機油。'],
    ['M', 'Yes, Ms. Grant. The oil change is done, but our mechanic noticed that your front tires are quite worn.', '是的，Grant 小姐。機油換好了，但我們的技師發現您的前輪磨損得很嚴重。'],
    ['W', 'Oh, really? How much would it cost to replace them?', '喔，真的嗎？換掉要多少錢？'],
    ['M', 'About two hundred dollars for both. We have them in stock, so we could do it this afternoon.', '兩個大約兩百美元。我們有現貨，今天下午就可以換。'],
    ['W', 'Hmm, I need the car to pick up my kids at four thirty. Would it be ready by then?', '嗯，我四點半要開車去接小孩，那時候來得及嗎？'],
    ['M', 'Yes, it should only take about an hour.', '可以，大概只要一個小時。'],
    ['W', 'OK, then please go ahead.', '好，那就麻煩你們換吧。'],
  ], [
    ['Why is the woman calling?', '女子為什麼打電話？',
      ['To book a rental car', 'To ask for directions', 'To check on her car', 'To cancel an appointment'], 2, [
        '對話沒有提到租車。',
        '對話沒有問路。',
        '正確。I\'m calling to check on my car = 打來問車子的狀況。',
        '她沒有要取消。',
      ], [0]],
    ['What did the mechanic notice?', '技師發現了什麼？',
      ['The engine is noisy.', 'The tires are worn.', 'A window is broken.', 'The oil was not changed.'], 1, [
        '對話沒有提到引擎。',
        '正確。your front tires are quite worn = 前輪磨損得很嚴重。',
        '對話沒有提到車窗。',
        '機油已經換好了（The oil change is done）。',
      ], [1]],
    ['What does the woman agree to do?', '女子同意做什麼？',
      ['Pick up the car tomorrow', 'Pay with a credit card', 'Rent another car', 'Have the tires replaced'], 3, [
        '她四點半就要用車，不是明天。',
        '對話沒有提到付款方式。',
        '對話沒有提到租車。',
        '正確。確認來得及之後說 please go ahead（請換吧）。',
      ], [4, 5, 6]],
  ]],
  [4, 1, '班機延誤廣播', '機場廣播', [
    ['M', 'Attention, passengers on Sky Air Flight 208 to Singapore.', '搭乘天空航空 208 班機前往新加坡的旅客請注意。'],
    ['M', 'Because of heavy rain, the departure has been delayed by about one hour.', '由於大雨，起飛時間延後大約一小時。'],
    ['M', 'The new departure time is ten fifteen.', '新的起飛時間是十點十五分。'],
    ['M', 'Please note that the flight will now leave from Gate 32 instead of Gate 25.', '另外請注意，班機改從 32 號登機門出發，不是 25 號。'],
    ['M', 'To thank you for your patience, passengers can pick up a meal coupon at the service desk next to Gate 30.', '為了感謝您耐心等候，旅客可以到 30 號登機門旁的服務台領取餐券。'],
  ], [
    ['Why has the flight been delayed?', '班機為什麼延誤？',
      ['A mechanical problem', 'Bad weather', 'A crew shortage', 'Late baggage'], 1, [
        '廣播沒有提到機械問題。',
        '正確。Because of heavy rain = 因為大雨。題目常把原文換句話說：heavy rain → bad weather。',
        '廣播沒有提到機組人員。',
        '廣播沒有提到行李。',
      ], [1]],
    ['What else has changed?', '還有什麼改變了？',
      ['The destination', 'The airline', 'The gate', 'The seat numbers'], 2, [
        '目的地還是新加坡。',
        '航空公司沒有改變。',
        '正確。leave from Gate 32 instead of Gate 25 = 登機門改了。',
        '廣播沒有提到座位。',
      ], [3]],
    ['What can passengers get at the service desk?', '旅客可以在服務台拿到什麼？',
      ['A meal coupon', 'A free ticket', 'A blanket', 'A map'], 0, [
        '正確。pick up a meal coupon at the service desk = 在服務台領餐券。',
        '廣播沒有提到免費機票。',
        '廣播沒有提到毯子。',
        '廣播沒有提到地圖。',
      ], [4]],
  ]],
  [4, 2, '家具缺貨', '電話留言', [
    ['W', 'Hello, this is Maria from Greenfield Furniture, calling for Mr. Jensen.', '你好，我是 Greenfield 家具的 Maria，找 Jensen 先生。'],
    ['W', "I'm calling about the twelve office chairs you ordered last week.", '我打來是關於您上週訂的十二張辦公椅。'],
    ['W', 'Unfortunately, the black model is out of stock until the end of the month.', '很遺憾，黑色款到月底前都缺貨。'],
    ['W', 'We do have the same chair in dark gray, and we could deliver it this Friday.', '我們有同款的深灰色，這星期五就可以送貨。'],
    ['W', "If you'd prefer to wait for the black ones, that's no problem either.", '如果您比較想等黑色的，也完全沒問題。'],
    ['W', "Please call me back at 555-0148 by Wednesday to let me know which you'd like.", '請在星期三前回電 555-0148，告訴我您要哪一種。'],
  ], [
    ['What did Mr. Jensen order?', 'Jensen 先生訂了什麼？',
      ['Desks', 'Computers', 'Lamps', 'Office chairs'], 3, [
        '留言沒有提到桌子。',
        '留言沒有提到電腦。',
        '留言沒有提到燈。',
        '正確。the twelve office chairs you ordered = 您訂的十二張辦公椅。',
      ], [1]],
    ['What problem does the speaker mention?', '說話者提到什麼問題？',
      ['An item is out of stock.', 'A delivery was damaged.', 'A price has increased.', 'An address is incorrect.'], 0, [
        '正確。the black model is out of stock = 黑色款缺貨。',
        '還沒送貨，沒有損壞。',
        '留言沒有提到漲價。',
        '留言沒有提到地址。',
      ], [2]],
    ['What does the speaker ask Mr. Jensen to do?', '說話者請 Jensen 先生做什麼？',
      ['Pay a deposit', 'Return her call', 'Visit the store', 'Cancel the order'], 1, [
        '留言沒有提到訂金。',
        '正確。Please call me back = 請回電。return a call = 回電話。',
        '留言沒有請他到店裡。',
        '她提供兩個選擇，沒有請他取消。',
      ], [5]],
  ]],
  [4, 2, '巧克力工廠導覽', '導覽', [
    ['W', 'Good morning, everyone, and welcome to the Maple Creek Chocolate Factory.', '大家早安，歡迎來到楓溪巧克力工廠。'],
    ['W', "My name is Olivia, and I'll be your guide today.", '我是 Olivia，今天由我為大家導覽。'],
    ['W', 'The tour will last about ninety minutes.', '導覽大約九十分鐘。'],
    ['W', "First, we'll see how cocoa beans are roasted, and then we'll visit the packaging area.", '我們先看可可豆怎麼烘焙，接著參觀包裝區。'],
    ['W', "For safety reasons, please don't touch any of the machines.", '為了安全，請不要碰任何機器。'],
    ['W', "Also, photography isn't allowed in the production area, but you're welcome to take pictures in the gift shop at the end of the tour.", '另外，生產區內不能拍照，但導覽最後在禮品店可以盡情拍照。'],
    ['W', 'And of course, everyone will get a free sample there!', '當然，每個人在那裡都會拿到免費試吃品！'],
  ], [
    ['Where is the talk taking place?', '這段話在哪裡說的？',
      ['At a farm', 'At a museum', 'At a factory', 'At a restaurant'], 2, [
        '可可豆來自農場，但導覽地點是工廠。',
        '導覽不一定在博物館，這裡明確說是工廠。',
        '正確。welcome to the Maple Creek Chocolate Factory。',
        '有試吃品，但不是餐廳。',
      ], [0]],
    ['What are listeners asked not to do?', '聽眾被要求不要做什麼？',
      ['Touch the machines', 'Eat during the tour', 'Leave the group', 'Use the elevator'], 0, [
        '正確。please don\'t touch any of the machines。',
        '最後還會發試吃品，沒有禁止吃東西。',
        '導覽員沒有提到離隊。',
        '導覽員沒有提到電梯。',
      ], [4]],
    ['According to the speaker, what can listeners do in the gift shop?', '根據說話者，聽眾在禮品店可以做什麼？',
      ['Watch a video', 'Join a cooking class', 'Meet the owner', 'Take photographs'], 3, [
        '導覽員沒有提到影片。',
        '導覽員沒有提到烹飪課。',
        '導覽員沒有提到老闆。',
        '正確。you\'re welcome to take pictures in the gift shop。生產區不能拍，禮品店可以。',
      ], [5]],
  ]],
  [4, 3, '新的差旅預訂系統', '會議宣布', [
    ['M', "Before we finish today's meeting, I have an announcement about our travel policy.", '今天會議結束前，我要宣布一件關於差旅規定的事。'],
    ['M', 'Starting next month, all business trips will need to be booked through our new online system, TravelDesk.', '從下個月開始，所有出差都要透過新的線上系統 TravelDesk 預訂。'],
    ['M', 'In the past, many of you booked flights on your own and then asked to be reimbursed.', '以前很多人自己訂機票，再申請報銷。'],
    ['M', 'That took a lot of time for the accounting team.', '那讓會計團隊花了很多時間。'],
    ['M', "With TravelDesk, the company pays the airline and hotel directly, so you won't have to wait to get your money back.", '用 TravelDesk 的話，公司會直接付錢給航空公司和飯店，所以你們不用再等錢退回來。'],
    ['M', "I know it's a big change, so Ji-woo from Accounting will give a short demonstration next Monday at two.", '我知道這是個不小的改變，所以會計部的 Ji-woo 下星期一兩點會做一個簡短的示範。'],
    ['M', "I'll send everyone a link to sign up after this meeting.", '會議結束後，我會寄報名連結給大家。'],
  ], [
    ['What is the announcement mainly about?', '這段宣布主要是關於什麼？',
      ['A change in office hours', 'A new system for booking business travel', 'A new client', 'A team-building trip'], 1, [
        '宣布沒有提到上班時間。',
        '正確。all business trips will need to be booked through our new online system = 出差要用新系統預訂。',
        '宣布沒有提到新客戶。',
        'business trips 是出差，不是團隊旅遊。',
      ], [0, 1]],
    ['According to the speaker, what is one benefit of the change?', '根據說話者，這個改變有什麼好處？',
      ['Flights will be cheaper.', 'Employees can fly business class.', 'Employees will not have to wait to be paid back.', 'Trips can be booked on weekends.'], 2, [
        '宣布沒有說機票會變便宜。',
        'business 是「出差」，不是「商務艙」，這是陷阱。',
        '正確。公司直接付款，you won\'t have to wait to get your money back = 不用等報銷。',
        '宣布沒有提到週末。',
      ], [4]],
    ['What will the speaker do after the meeting?', '說話者會議後要做什麼？',
      ['Call the airline', 'Meet with Ji-woo', 'Book a hotel', 'Send a sign-up link'], 3, [
        '公司會直接付款給航空公司，但他沒有說要打電話。',
        '示範是 Ji-woo 下星期一做，不是說話者會後要見她。',
        '宣布沒有提到他要訂飯店。',
        '正確。I\'ll send everyone a link to sign up after this meeting。',
      ], [6]],
  ]],
]

export const PART34: P34Set[] = RAW.map(([part, level, title, kind, lines, qs], i) => {
  const id = `l3:${i + 1}`
  return {
    id,
    part,
    level,
    title,
    kind,
    lines: lines.map(([sp, en, zh]) => ({ sp, en, zh })),
    qs: qs.map(([q, qzh, opts, ans, why, ev], j) => ({ id: `${id}:${j + 1}`, q, qzh, opts, ans, why, ev })),
  }
}).sort((a, b) => a.level - b.level || a.part - b.part)

export const P34_BY_ID = new Map(PART34.map((s) => [s.id, s]))
