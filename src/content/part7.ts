/**
 * Original Part 7 (reading comprehension) passages, written for this app:
 * single passages and double passages. Evidence `ev`: a paragraph index in the first
 * document, or 'd.p' for document d, paragraph p.
 */
import type { Level } from './part34'
import { balance, parseEv, type Passage } from './reading'

type RawQ = [q: string, qzh: string, opts: string[], ans: number, why: string[], ev: (number | string)[]]
type RawDoc = [kind: string, head: string[], paras: [string, string][]]
type RawP7 = [level: Level, title: string, docs: RawDoc[], qs: RawQ[]]

const POS_Q = 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?'
const POS_QZH = '下面這句話放在 [1]～[4] 哪個位置最適合？'
const POS_OPTS = ['[1]', '[2]', '[3]', '[4]']

const RAW: RawP7[] = [
  [1, '停車場關閉', [['公告', ['NOTICE', 'Parking Lot B Closed'], [
    ['Parking Lot B will be closed from Monday, October 7, to Friday, October 11, so that the surface can be repaved.',
      'B 停車場將從 10 月 7 日星期一到 10 月 11 日星期五關閉，以便重鋪路面。'],
    ['During this time, employees may park in Lot C, next to the warehouse. A free shuttle bus will run between Lot C and the main entrance every ten minutes from 7:00 A.M. to 7:00 P.M.',
      '這段期間，員工可以停在倉庫旁的 C 停車場。上午 7 點到晚上 7 點，每十分鐘會有一班免費接駁車往返 C 停車場和正門。'],
    ['We apologize for the inconvenience.', '造成不便，敬請見諒。'],
  ]]], [
    ['Why will Parking Lot B be closed?', 'B 停車場為什麼要關閉？',
      ['To build a new warehouse', 'To repave the surface', 'To add more parking spaces', 'To install new lights'], 1, [
        '倉庫是 C 停車場旁的地標，不是要蓋新倉庫。',
        '正確。so that the surface can be repaved = 為了重鋪路面。',
        '公告沒有說要增加車位。',
        '公告沒有提到燈。',
      ], [0]],
    ['What is offered to employees?', '公告提供員工什麼？',
      ['A parking discount', 'A free shuttle service', 'Permission to work from home', 'A later start time'], 1, [
        '公告沒有提到停車折扣。',
        '正確。A free shuttle bus will run … = 有免費接駁車。',
        '公告沒有提到在家工作。',
        '公告沒有提到上班時間。',
      ], [1]],
  ]],
  [1, '塞車簡訊', [['簡訊', [], [
    ['Ken Ito [9:12 A.M.]: Hi Amy, I\'m stuck in traffic on the highway. There was an accident.', 'Ken Ito【上午 9:12】：嗨 Amy，我在高速公路上塞車，前面發生車禍。'],
    ['Amy Ross [9:13 A.M.]: Oh no. The client meeting starts at 10.', 'Amy Ross【上午 9:13】：糟糕，客戶會議 10 點就開始了。'],
    ['Ken Ito [9:14 A.M.]: I know. Could you set up the projector and print the handouts?', 'Ken Ito【上午 9:14】：我知道。你可以幫我架好投影機、印講義嗎？'],
    ['Amy Ross [9:15 A.M.]: No problem. Where are the handout files?', 'Amy Ross【上午 9:15】：沒問題。講義檔案在哪裡？'],
    ['Ken Ito [9:16 A.M.]: In the shared folder, under "Client Presentations."', 'Ken Ito【上午 9:16】：在共用資料夾的「客戶簡報」裡。'],
    ['Amy Ross [9:17 A.M.]: Got it. Drive safely.', 'Amy Ross【上午 9:17】：了解，開車小心。'],
  ]]], [
    ['Why is Mr. Ito late?', 'Ito 先生為什麼會遲到？',
      ['He missed his train.', 'He is in heavy traffic.', 'His car broke down.', 'He went to the wrong office.'], 1, [
        '他在高速公路上開車，不是搭火車。',
        '正確。I\'m stuck in traffic = 塞在車陣中。',
        '車禍是別人的，他的車沒有壞。',
        '簡訊沒有提到走錯地方。',
      ], [0]],
    ['At 9:15 A.M., what does Ms. Ross mean when she writes, "No problem"?', '上午 9:15 Ross 小姐寫「沒問題」，是什麼意思？',
      ['She agrees to help Mr. Ito.', 'She thinks the meeting will be short.', 'She has already printed the handouts.', 'She is not worried about the client.'], 0, [
        '正確。Ito 先生請她架投影機、印講義，她回 No problem = 答應幫忙。',
        '簡訊沒有提到會議長短。',
        '她接著問檔案在哪裡，表示還沒印。',
        '這句是回應前一句的請求，不是在說客戶。',
      ], [2, 3]],
    ['Where are the files for the handouts?', '講義檔案在哪裡？',
      ['On Mr. Ito\'s laptop', 'In a shared folder', 'In an e-mail', 'At the client\'s office'], 1, [
        '簡訊沒有說在他的筆電裡。',
        '正確。In the shared folder = 在共用資料夾。',
        '簡訊沒有提到電子郵件。',
        '簡訊沒有說在客戶那裡。',
      ], [4]],
  ]],
  [1, '居家清潔服務', [['廣告', ['Clean Home Services', 'Too busy to clean? Let us do it for you!'], [
    ['• Weekly, every-other-week, or one-time cleaning', '• 每週、隔週或單次清潔'],
    ['• All cleaning products are environmentally friendly', '• 所有清潔用品都很環保'],
    ['• Our staff are fully trained and insured', '• 員工都受過完整訓練並有保險'],
    ['New customers get 25% off their first cleaning. Call 555-0199 or book online at www.cleanhome.com. Available Monday through Saturday.',
      '新客戶第一次清潔打七五折。請撥 555-0199 或上 www.cleanhome.com 預約。服務時間為星期一到星期六。'],
  ]]], [
    ['What is being advertised?', '這是什麼的廣告？',
      ['A store that sells cleaning products', 'A training course', 'A cleaning service', 'An insurance company'], 2, [
        '清潔用品是服務時用的，廣告不是在賣用品。',
        'trained 是在說員工受過訓練，不是在賣課程。',
        '正確。Let us do it for you（讓我們幫你打掃），提供定期或單次清潔。',
        'insured 是說員工有保險，不是保險公司的廣告。',
      ], [0]],
    ['What is NOT mentioned about the company?', '關於這家公司，哪一項「沒有」提到？',
      ['It uses eco-friendly products.', 'Its staff are trained.', 'It offers a discount to new customers.', 'It works on Sundays.'], 3, [
        '有提到：environmentally friendly = 環保。',
        '有提到：fully trained。',
        '有提到：New customers get 25% off。',
        '正確。服務時間是 Monday through Saturday，沒有星期天。NOT 題要找「沒提到」或「不符合」的選項。',
      ], [3]],
  ]],
  [1, '美術館資訊', [['公告', ['Westbrook Art Museum'], [
    ['Hours: Tuesday–Sunday, 10:00 A.M.–5:00 P.M. Closed Mondays.', '開放時間：星期二到星期日，上午 10 點到下午 5 點。星期一休館。'],
    ['Admission: Adults $12; Students and seniors $8; Children under 12 free.', '門票：成人 12 美元；學生和長者 8 美元；12 歲以下兒童免費。'],
    ['Free guided tours start at 11:00 A.M. and 2:00 P.M. daily. No reservation is needed.', '每天上午 11 點和下午 2 點有免費導覽，不需要預約。'],
    ['Please note: The East Gallery will be closed for renovation until May 31.', '請注意：東展廳整修中，關閉到 5 月 31 日。'],
  ]]], [
    ['What is true about the guided tours?', '關於導覽，哪一項是正確的？',
      ['They require a reservation.', 'They are free of charge.', 'They are offered only on weekends.', 'They start at 10:00 A.M.'], 1, [
        'No reservation is needed = 不需要預約。',
        '正確。Free guided tours = 免費導覽。',
        '導覽是 daily（每天）。',
        '導覽是 11 點和 2 點；10 點是開館時間。',
      ], [2]],
    ['How much would a ten-year-old child pay for admission?', '一個十歲的小孩門票要多少錢？',
      ['Nothing', '$8', '$10', '$12'], 0, [
        '正確。Children under 12 free = 12 歲以下免費。',
        '$8 是學生和長者的票價。',
        '公告沒有 $10 的票價。',
        '$12 是成人票價。',
      ], [1]],
    ['What is indicated about the East Gallery?', '關於東展廳，公告說了什麼？',
      ['It is temporarily closed.', 'It has a new exhibit.', 'It is open only on Mondays.', 'It requires a separate ticket.'], 0, [
        '正確。closed for renovation until May 31 = 整修中，暫時關閉。',
        '公告沒有提到新展覽。',
        '整個美術館星期一都休館。',
        '公告沒有提到另外買票。',
      ], [3]],
  ]],
  [2, '新進員工歡迎信', [['電子郵件', ['To: Sam Carter', 'From: Jenna Ortiz, Office Manager', 'Subject: Your first day', 'Dear Sam,'], [
    ['Welcome to Northbridge Consulting! We\'re excited to have you join the team on Monday.', '歡迎加入 Northbridge 顧問公司！很高興你星期一就要加入團隊。'],
    ['Your desk is on the fourth floor, in Room 412. Your laptop and ID badge will be ready when you arrive. Please come to the reception desk at 8:45 A.M., and I will show you around.',
      '你的座位在四樓 412 室。你到的時候，筆電和識別證都會準備好。請在上午 8:45 到櫃台，我會帶你四處看看。'],
    ['On your first day, you will also attend an orientation session from 10:00 A.M. to noon. Lunch will be provided. In the afternoon, your manager, Ms. Hill, will go over your first assignment with you.',
      '第一天你還要參加上午 10 點到中午的新人說明會，會提供午餐。下午，你的主管 Hill 小姐會和你一起看你的第一份工作。'],
    ['If you have any questions before Monday, feel free to call me at 555-0123.', '星期一之前有任何問題，歡迎打 555-0123 給我。'],
    ['Best regards,\nJenna', 'Jenna 敬上'],
  ]]], [
    ['What is the purpose of the e-mail?', '這封電子郵件的目的是什麼？',
      ['To schedule a job interview', 'To welcome a new employee', 'To announce an office move', 'To request a new laptop'], 1, [
        '他已經被錄取，星期一就要上班，不是安排面試。',
        '正確。Welcome to Northbridge Consulting! 並說明第一天的安排。',
        '412 室是他的座位，不是公司要搬家。',
        '筆電是公司幫他準備好的，不是在申請。',
      ], [0]],
    ['What will Mr. Carter do at 8:45 A.M. on Monday?', 'Carter 先生星期一上午 8:45 要做什麼？',
      ['Attend an orientation session', 'Meet Ms. Hill', 'Go to the reception desk', 'Pick up his lunch'], 2, [
        '說明會是 10 點開始。',
        '和 Hill 小姐見面是下午。',
        '正確。Please come to the reception desk at 8:45 A.M.',
        '午餐是說明會時提供的。',
      ], [1]],
    ['In paragraph 3, line 2, the phrase "go over" is closest in meaning to', '第三段第二行的 go over，意思最接近哪一個？',
      ['cross', 'review', 'visit', 'pass'], 1, [
        'go over a bridge 才是「越過」，這裡的受詞是工作內容。',
        '正確。go over an assignment = 一起看過、說明工作內容 → review。',
        'visit 是「拜訪」，意思不對。',
        'pass 是「經過、通過」，意思不對。',
      ], [2]],
  ]],
  [2, '辦公用品請款單', [['請款單', ['Brightway Office Supplies — INVOICE', 'Customer: Harper & Lane Law Firm', 'Invoice date: March 3 · Order number: 58821'], [
    ['Copy paper (box) × 10 ... $250.00', '影印紙（箱）× 10 …… 250 美元'],
    ['Black ink cartridges × 6 ... $180.00', '黑色墨水匣 × 6 …… 180 美元'],
    ['Desk organizers × 4 ... $60.00', '桌上收納盒 × 4 …… 60 美元'],
    ['Subtotal: $490.00 · Delivery: Free (orders over $300) · Total: $490.00', '小計：490 美元・運費：免費（訂單滿 300 美元）・總計：490 美元'],
    ['Payment is due within 30 days of the invoice date. Please note: Desk organizers are currently back-ordered and will be shipped separately by March 15.',
      '請在請款日起 30 天內付款。請注意：桌上收納盒目前缺貨待補，會在 3 月 15 日前另外寄出。'],
  ]]], [
    ['What is indicated about the delivery?', '關於運費，哪一項是正確的？',
      ['It cost $30.', 'It was free because of the order amount.', 'It will be paid by the customer later.', 'It is included in the price of the paper.'], 1, [
        '請款單上的運費是免費。',
        '正確。Delivery: Free (orders over $300)，這筆訂單 490 美元，超過 300。',
        '運費是免費，不用另外付。',
        '請款單沒有說運費算在紙的價錢裡。',
      ], [3]],
    ['Which item will arrive later than the others?', '哪一項商品會比其他商品晚到？',
      ['Copy paper', 'Black ink cartridges', 'Desk organizers', 'Printer paper trays'], 2, [
        '影印紙沒有提到延後。',
        '墨水匣沒有提到延後。',
        '正確。Desk organizers are currently back-ordered and will be shipped separately。back-ordered = 缺貨待補。',
        '請款單上沒有這項商品。',
      ], [4]],
    ['When must the payment be made?', '什麼時候之前要付款？',
      ['On March 3', 'By March 15', 'Within 30 days of the invoice date', 'When the desk organizers arrive'], 2, [
        'March 3 是開立請款單的日期。',
        'March 15 是收納盒寄出的期限。',
        '正確。Payment is due within 30 days of the invoice date。',
        '請款單沒有說收到收納盒才付款。',
      ], [4]],
  ]],
  [2, '外燴問題討論', [['線上聊天', [], [
    ['Lena Park [2:03 P.M.]: Has anyone heard back from the caterer about Friday\'s lunch?', 'Lena Park【下午 2:03】：有人收到外燴廠商回覆星期五午餐的事嗎？'],
    ['Raj Mehta [2:05 P.M.]: They called this morning. They can\'t provide vegetarian meals this time.', 'Raj Mehta【下午 2:05】：他們早上打來了，說這次沒辦法提供素食餐。'],
    ['Lena Park [2:06 P.M.]: That\'s a problem. At least five people on the guest list don\'t eat meat.', 'Lena Park【下午 2:06】：那就麻煩了，賓客名單上至少有五個人不吃肉。'],
    ['Tom Bell [2:08 P.M.]: What about Green Table? They did our holiday party last year.', 'Tom Bell【下午 2:08】：那 Green Table 呢？他們去年辦過我們的年末派對。'],
    ['Lena Park [2:09 P.M.]: Good thinking. Their food was excellent.', 'Lena Park【下午 2:09】：好主意，他們的菜很棒。'],
    ['Raj Mehta [2:10 P.M.]: I\'ll call them right now and ask if they\'re available on Friday.', 'Raj Mehta【下午 2:10】：我現在就打給他們，問星期五有沒有空。'],
    ['Tom Bell [2:12 P.M.]: They usually need three days\' notice, so we should hurry.', 'Tom Bell【下午 2:12】：他們通常要三天前通知，所以我們要快一點。'],
  ]]], [
    ['What problem is being discussed?', '他們在討論什麼問題？',
      ['A lunch was canceled.', 'A caterer cannot provide some meals.', 'A guest list was lost.', 'A party room is not available.'], 1, [
        '午餐沒有取消，是廠商不能提供素食。',
        '正確。They can\'t provide vegetarian meals this time。',
        '賓客名單沒有遺失。',
        '聊天沒有提到場地。',
      ], [1]],
    ['At 2:09 P.M., what does Ms. Park mean when she writes, "Good thinking"?', '下午 2:09 Park 小姐寫「好主意」，是什麼意思？',
      ['She likes Mr. Bell\'s suggestion.', 'She thinks the party went well.', 'She wants Mr. Mehta to make a list.', 'She agrees that the problem is serious.'], 0, [
        '正確。Bell 先生建議找 Green Table，她回 Good thinking = 贊成這個建議。',
        '她接著說他們的菜很棒，是在支持找這家廠商，不是單純評論派對。',
        '她沒有要誰列清單。',
        '問題嚴不嚴重是 2:06 那句；這句是在回應 2:08 的建議。',
      ], [3, 4]],
    ['What is suggested about Green Table?', '關於 Green Table，可以推測什麼？',
      ['It only serves vegetarian food.', 'It has worked for the company before.', 'It is closed on Fridays.', 'It is the cheapest caterer in town.'], 1, [
        '聊天沒有說他們只做素食。',
        '正確。They did our holiday party last year = 去年幫公司辦過派對。',
        '還不知道星期五有沒有空，沒有說公休。',
        '聊天沒有提到價錢。',
      ], [3]],
    ['What will Mr. Mehta most likely do next?', 'Mehta 先生接下來最可能做什麼？',
      ['Update the guest list', 'Cancel the lunch', 'Contact a business', 'Plan a holiday party'], 2, [
        '他沒有說要改名單。',
        '他們在找新廠商，不是取消。',
        '正確。I\'ll call them right now = 馬上打給 Green Table。',
        '年末派對是去年的事。',
      ], [5]],
  ]],
  [2, '自行車道計畫', [['報導', ['City to Add Bike Lanes'], [
    ['The city of Fairview announced on Tuesday that it will add 20 kilometers of bike lanes over the next two years. [1] The project is part of a plan to reduce traffic and improve air quality downtown.',
      'Fairview 市星期二宣布，未來兩年將增加 20 公里的自行車道。這項工程是減少市區車流、改善空氣品質計畫的一部分。'],
    ['According to Mayor Linda Shaw, the first lanes will be built along Market Street, where traffic is heaviest. [2] Construction is expected to begin in June.',
      '市長 Linda Shaw 表示，第一批車道會沿著車流量最大的市場街興建，預計六月動工。'],
    ['Some local business owners have expressed concern that the lanes will remove parking spaces. [3] In response, the city plans to open a new parking garage on Fifth Avenue next year. [4]',
      '一些當地商家擔心車道會占用停車位，他們擔心顧客沒地方停車。對此，市政府計畫明年在第五大道開一座新的停車場。'],
  ]]], [
    ['What is the article mainly about?', '這篇報導主要在講什麼？',
      ['A new parking garage', 'A plan to build bike lanes', 'An election for mayor', 'A problem with air quality'], 1, [
        '停車場是回應商家疑慮的配套，不是主題。',
        '正確。第一句就說要增加 20 公里自行車道，整篇都在談這個計畫。',
        '市長只是發言人，沒有選舉。',
        '空氣品質是計畫的目的之一，不是主題。',
      ], [0]],
    ['Why are some business owners worried?', '為什麼有些商家擔心？',
      ['Their rent will increase.', 'Construction will be noisy.', 'They may lose parking spaces.', 'Market Street will be closed.'], 2, [
        '報導沒有提到房租。',
        '報導沒有提到噪音。',
        '正確。concern that the lanes will remove parking spaces = 擔心停車位被拿掉。',
        '報導沒有說市場街要封路。',
      ], [2]],
    [`${POS_Q} "They worry that customers will have nowhere to leave their cars."`, `${POS_QZH}「他們擔心顧客沒地方停車。」`,
      POS_OPTS, 2, [
        '[1] 前面在講增加車道，還沒有提到誰在擔心，They 沒有可以指的人。',
        '[2] 前面在講市場街，接「他們擔心顧客」不連貫。',
        '正確。[3] 前面說商家擔心停車位被拿掉，They = 商家，再補充擔心顧客沒地方停車，後面接市政府的回應。',
        '[4] 是文章最後，市政府已經提出解決辦法，再說擔心就接不上了。',
      ], [2]],
  ]],
  [2, '商品頁面與評論', [['網頁', ['Traveler Pro Backpack — $89.99'], [
    ['Designed for business travelers, the Traveler Pro has a padded compartment that fits laptops up to 15 inches. Its water-resistant material keeps your belongings dry, and a hidden back pocket keeps your passport safe.',
      'Traveler Pro 專為出差旅客設計，有一個可以放 15 吋以下筆電的防護夾層。防水材質能讓物品保持乾燥，背面的隱藏口袋可以安全收納護照。'],
    ['Customer review ★★★★☆ "I\'ve used this backpack on five business trips. It\'s comfortable and fits under airplane seats. My only complaint is that the side pockets are too small for a water bottle." — Daniel F.',
      '顧客評論 ★★★★☆「我出差用過這個背包五次，背起來很舒服，也放得進飛機座位底下。唯一的缺點是側袋太小，放不下水瓶。」── Daniel F.'],
  ]]], [
    ['Who is the product mainly designed for?', '這個商品主要是為誰設計的？',
      ['Students', 'Hikers', 'People who travel for work', 'Professional photographers'], 2, [
        '網頁沒有提到學生。',
        '網頁沒有提到登山。',
        '正確。Designed for business travelers = 為出差的人設計。',
        '網頁沒有提到攝影。',
      ], [0]],
    ['What is NOT mentioned as a feature of the backpack?', '哪一項「不是」網頁提到的背包特色？',
      ['A laptop compartment', 'Water-resistant material', 'A hidden pocket', 'A built-in phone charger'], 3, [
        '有提到：padded compartment that fits laptops。',
        '有提到：water-resistant material。',
        '有提到：a hidden back pocket。',
        '正確。網頁沒有提到充電功能。',
      ], [0]],
    ['What does Daniel F. dislike about the backpack?', 'Daniel F. 不喜歡背包的哪一點？',
      ['Its price', 'The size of its side pockets', 'Its weight', 'Its color'], 1, [
        '評論沒有提到價錢。',
        '正確。My only complaint is that the side pockets are too small。',
        '他說背起來很舒服，沒有抱怨重量。',
        '評論沒有提到顏色。',
      ], [1]],
  ]],
  [2, '報帳規定變更', [['備忘錄', ['MEMO', 'To: All Sales Staff', 'From: Peter Grant, Sales Director', 'Date: August 2', 'Subject: Expense reports'], [
    ['Starting this month, all expense reports must be submitted through the new online form instead of on paper. The form can be found on the company intranet under "Finance."',
      '從這個月開始，所有費用報告都要用新的線上表單提交，不再用紙本。表單在公司內部網站的「財務」區。'],
    ['Please attach photos of your receipts to each report. Reports without receipts will not be approved.',
      '每份報告都請附上收據照片。沒有收據的報告不會核准。'],
    ['Reports must be submitted within two weeks of the end of each business trip. If you have trouble using the form, contact Nina in the Finance Department.',
      '報告必須在每次出差結束後兩週內提交。如果表單用起來有問題，請聯絡財務部的 Nina。'],
  ]]], [
    ['What is the purpose of the memo?', '這份備忘錄的目的是什麼？',
      ['To announce a change in a procedure', 'To introduce a new sales director', 'To explain a new travel destination', 'To ask staff to reduce expenses'], 0, [
        '正確。報帳從紙本改成線上表單（instead of on paper），是在宣布流程改變。',
        'Peter Grant 是發文的人，備忘錄不是在介紹他。',
        '備忘錄沒有提到出差地點。',
        '備忘錄是在說怎麼報帳，沒有要求省錢。',
      ], [0]],
    ['What must be included with each report?', '每份報告都必須附上什麼？',
      ['A manager\'s signature', 'Images of receipts', 'A travel schedule', 'A paper copy'], 1, [
        '備忘錄沒有提到主管簽名。',
        '正確。attach photos of your receipts。photos → images 是換句話說。',
        '備忘錄沒有提到行程表。',
        '現在改用線上表單，不用紙本。',
      ], [1]],
    ['According to the memo, why might someone contact Nina?', '根據備忘錄，什麼情況下要聯絡 Nina？',
      ['To get help with the online form', 'To book a business trip', 'To get a copy of the memo', 'To return a receipt'], 0, [
        '正確。If you have trouble using the form, contact Nina。',
        '備忘錄沒有說訂出差要找她。',
        '備忘錄沒有提到這件事。',
        '收據是拍照附在報告裡，不用交給她。',
      ], [2]],
  ]],
  [3, '辦公室租賃回覆信', [['信件', ['Dear Mr. Novak,'], [
    ['Thank you for your interest in renting space at the Harborview Business Center. As requested, I have enclosed a floor plan of the two offices currently available.',
      '感謝您有意租用港景商務中心的空間。依照您的要求，隨信附上目前兩間空辦公室的平面圖。'],
    ['Suite 210 is 45 square meters and faces the harbor. It is ideal for a small team of three to four people. Suite 305 is slightly larger and includes a private meeting room, but it does not have a window view. Both suites come with high-speed Internet and access to the shared kitchen.',
      '210 室有 45 平方公尺，面向港口，很適合三到四人的小團隊。305 室稍大一點，有一間獨立會議室，但沒有窗景。兩間都附高速網路，也可以使用共用廚房。'],
    ['Leases are for a minimum of one year. A deposit equal to two months\' rent is required when the lease is signed. If you would like to see the offices in person, please contact me to arrange a tour. Tours are available Monday through Friday.',
      '租約最少一年。簽約時需要付相當於兩個月租金的押金。如果您想親自看辦公室，請和我聯絡安排參觀，參觀時間是星期一到星期五。'],
    ['Sincerely,\nHelen Brooks, Leasing Manager', '租賃經理 Helen Brooks 敬上'],
  ]]], [
    ['Why did Ms. Brooks write the letter?', 'Brooks 小姐為什麼寫這封信？',
      ['To respond to a request for information', 'To remind Mr. Novak about a payment', 'To announce a new building', 'To cancel a tour'], 0, [
        '正確。Thank you for your interest … As requested, I have enclosed … = 回應對方索取資料的要求。',
        '他還沒簽約，信中沒有催繳。',
        '信中介紹的是現有的空辦公室。',
        '信中是邀請他安排參觀，不是取消。',
      ], [0]],
    ['What is indicated about Suite 305?', '關於 305 室，哪一項是正確的？',
      ['It faces the harbor.', 'It has a meeting room.', 'It is smaller than Suite 210.', 'It does not have Internet access.'], 1, [
        '面向港口的是 210 室；305 室沒有窗景。',
        '正確。Suite 305 … includes a private meeting room。',
        '305 室是 slightly larger（稍大一點）。',
        'Both suites come with high-speed Internet = 兩間都有網路。',
      ], [1]],
    ['What is required when the lease is signed?', '簽約時需要什麼？',
      ['A letter of reference', 'A deposit', 'A tour of the building', 'Six months\' rent'], 1, [
        '信中沒有提到推薦信。',
        '正確。A deposit equal to two months\' rent is required when the lease is signed。',
        '參觀是可選的，不是簽約條件。',
        '押金是兩個月租金，不是六個月。',
      ], [2]],
    ['In paragraph 2, line 1, the word "faces" is closest in meaning to', '第二段第一行的 faces，意思最接近哪一個？',
      ['meets', 'accepts', 'looks toward', 'covers'], 2, [
        'face a problem 的 face 是「面對（困難）」，這裡是在說房間的方向。',
        'accepts 是「接受」，意思不對。',
        '正確。faces the harbor = 面向港口 → looks toward。',
        'covers 是「覆蓋」，意思不對。',
      ], [1]],
  ]],
  [3, '電子公司創紀錄', [['報導', ['Kinsley Electronics Reports Record Year'], [
    ['Kinsley Electronics announced yesterday that its profits rose 18 percent last year, the highest increase in the company\'s 30-year history. [1] The growth was driven mainly by strong sales of its new line of wireless headphones.',
      'Kinsley 電子昨天宣布，去年獲利成長 18%，是公司 30 年來最高的成長幅度。成長主要來自新系列無線耳機的熱賣。'],
    ['"Our engineers spent two years developing these headphones," said CEO Marcus Dale. "We\'re very pleased that customers have responded so positively." [2]',
      '執行長 Marcus Dale 說：「我們的工程師花了兩年開發這款耳機，很高興顧客的反應這麼好。」這款耳機上市頭六個月就賣出超過兩百萬副。'],
    ['The company also expanded into three new markets last year: Brazil, Mexico, and Chile. [3] Sales in these countries made up nearly 10 percent of its total revenue.',
      '公司去年也打進了巴西、墨西哥和智利三個新市場，這些國家的銷售額占總營收將近一成。'],
    ['Looking ahead, Kinsley plans to open a research center in Singapore next spring. [4] The center will focus on developing longer-lasting batteries.',
      '展望未來，Kinsley 計畫明年春天在新加坡設立研發中心，重點是開發更耐用的電池。'],
  ]]], [
    ['What is the article mainly about?', '這篇報導主要在講什麼？',
      ['A company\'s financial success', 'A new CEO', 'A problem with a product', 'A company moving to Singapore'], 0, [
        '正確。標題和第一句都在說創紀錄的獲利成長。',
        'Marcus Dale 是執行長，報導沒有說他是新上任的。',
        '耳機賣得很好，沒有問題。',
        '只是要在新加坡設研發中心，不是搬遷。',
      ], [0]],
    ['What is NOT stated about Kinsley Electronics?', '關於 Kinsley 電子，哪一項「不是」報導的內容？',
      ['It has been in business for 30 years.', 'It sells wireless headphones.', 'It opened a research center last year.', 'It entered new markets last year.'], 2, [
        '有提到：the company\'s 30-year history。',
        '有提到：its new line of wireless headphones。',
        '正確。研發中心是 next spring（明年春天）才要開，不是去年。',
        '有提到：expanded into three new markets last year。',
      ], [3]],
    ['What will the research center focus on?', '研發中心的重點是什麼？',
      ['Headphone design', 'Batteries', 'Marketing in South America', 'Customer service'], 1, [
        '耳機是已經推出的產品，研發中心的重點不是它。',
        '正確。The center will focus on developing longer-lasting batteries。',
        '南美洲是新市場，不是研發重點。',
        '報導沒有提到客服。',
      ], [3]],
    [`${POS_Q} "The headphones sold more than two million units in their first six months."`, `${POS_QZH}「這款耳機上市頭六個月就賣出超過兩百萬副。」`,
      POS_OPTS, 1, [
        '[1] 在耳機第一次被提到之前，The headphones 還沒有可以指的東西。',
        '正確。[2] 接在執行長說「顧客反應很好」之後，用銷售數字支持這句話。',
        '[3] 在講新市場，插入耳機銷量會打斷「三個新市場」和「占營收一成」的連結。',
        '[4] 在講研發中心和電池，和耳機銷量接不上。',
      ], [1]],
  ]],
  [3, '延遲到貨客訴', [['電子郵件', ['To: Customer Service <service@quickship.com>', 'From: Ana Silva', 'Subject: Order #44710'], [
    ['Hello,', '您好：'],
    ['I ordered a desk chair from your Web site on June 2, and the confirmation said it would arrive within five business days. It is now June 14, and I still haven\'t received it. The tracking number in my confirmation e-mail doesn\'t show any information.',
      '我 6 月 2 日在你們網站訂了一張辦公椅，確認信說五個工作天內會到。現在已經 6 月 14 日了，我還沒收到。確認信裡的追蹤號碼也查不到任何資訊。'],
    ['I need the chair for my new home office, which I\'m setting up this week. If the chair cannot be delivered by Friday, I would like to cancel the order and receive a full refund.',
      '我這週在布置新的居家辦公室，需要這張椅子。如果星期五前沒辦法送到，我想取消訂單並全額退款。'],
    ['Thank you,\nAna Silva', 'Ana Silva 敬上'],
  ]]], [
    ['Why did Ms. Silva write the e-mail?', 'Silva 小姐為什麼寫這封信？',
      ['To order a different chair', 'To complain about a late delivery', 'To change her address', 'To ask about a discount'], 1, [
        '她沒有要換別張椅子。',
        '正確。說好五個工作天會到，到 6 月 14 日還沒收到 → 抱怨延遲到貨。',
        '信中沒有提到改地址。',
        '信中沒有提到折扣。',
      ], [1]],
    ['What is suggested about the tracking number?', '關於追蹤號碼，可以推測什麼？',
      ['It was sent to the wrong person.', 'It is not working properly.', 'It shows that the chair was delivered.', 'It was printed on the chair.'], 1, [
        '信中沒有說寄錯人。',
        '正確。doesn\'t show any information = 查不到資訊，表示有問題。',
        '查不到任何資訊，不可能顯示已送達。',
        '號碼在確認信裡，不在椅子上。',
      ], [1]],
    ['What does Ms. Silva request?', 'Silva 小姐要求什麼？',
      ['A free desk', 'Faster shipping on future orders', 'A refund if the chair does not arrive by Friday', 'Help setting up her office'], 2, [
        '信中沒有要求送桌子。',
        '信中沒有提到以後的訂單。',
        '正確。If the chair cannot be delivered by Friday, I would like to cancel the order and receive a full refund。',
        '布置辦公室是她自己要做的事，不是請對方幫忙。',
      ], [2]],
  ]],
  [3, '客服人員徵才', [['徵才廣告', ['Now Hiring: Customer Service Representative'], [
    ['Lakeside Telecom is looking for a friendly, organized person to join our customer service team in Denver.', 'Lakeside 電信正在徵求親切、有條理的人，加入我們丹佛的客服團隊。'],
    ['Responsibilities: • Answer customer calls and e-mails • Help customers choose the right phone and Internet plans • Record customer feedback in our database',
      '工作內容：・接聽顧客電話、回覆電子郵件・協助顧客選擇合適的電話和網路方案・把顧客意見記錄到資料庫'],
    ['Requirements: • At least one year of experience in customer service • Excellent communication skills • Ability to work some weekends',
      '條件：・至少一年客服經驗・溝通能力優秀・可以配合部分週末上班'],
    ['Knowledge of Spanish is a plus but not required. To apply, send your résumé and a cover letter to jobs@lakesidetelecom.com by September 30.',
      '會西班牙語是加分條件，但不是必要條件。應徵請在 9 月 30 日前把履歷和求職信寄到 jobs@lakesidetelecom.com。'],
  ]]], [
    ['What is one responsibility of the position?', '這個職位的工作內容之一是什麼？',
      ['Repairing phones', 'Recording customer comments', 'Training new employees', 'Designing Internet plans'], 1, [
        '是協助顧客選方案，不是修手機。',
        '正確。Record customer feedback in our database。feedback → comments 是換句話說。',
        '廣告沒有提到訓練新人。',
        '是幫顧客「選擇」方案，不是設計方案。',
      ], [1]],
    ['What is a requirement for the job?', '這份工作的必要條件是什麼？',
      ['A university degree', 'Experience in customer service', 'The ability to speak Spanish', 'Living in Denver'], 1, [
        '廣告沒有提到學歷。',
        '正確。At least one year of experience in customer service。',
        '西班牙語是加分，不是必要（not required）。',
        '工作地點在丹佛，但廣告沒有說必須住在那裡。',
      ], [2]],
    ['In the last paragraph, line 1, the word "plus" is closest in meaning to', '最後一段第一行的 plus，意思最接近哪一個？',
      ['extra cost', 'total', 'advantage', 'requirement'], 2, [
        'plus 不是指額外費用。',
        'plus 在數學是「加」，但這裡不是在算總數。',
        '正確。a plus = 加分的地方、優勢 → advantage。',
        '後面說 but not required（不是必要的），所以不是 requirement。',
      ], [3]],
  ]],
  [2, '烹飪課與報名信', [
    ['廣告', ['Taste of Italy Cooking Classes', 'Join chef Marco Bellini for hands-on cooking classes at the Community Kitchen.'], [
      ['Class schedule (each class is three hours):', '課程時間（每堂課三小時）：'],
      ['• Pasta Basics — Tuesdays, 6:00 P.M.', '・義大利麵基礎 ── 每週二晚上 6 點'],
      ['• Pizza from Scratch — Thursdays, 6:00 P.M.', '・從頭做披薩 ── 每週四晚上 6 點'],
      ['• Italian Desserts — Saturdays, 10:00 A.M.', '・義式甜點 ── 每週六上午 10 點'],
      ['Price: $45 per class, or $120 for all three. All ingredients are included. Class size is limited to 12 people.', '費用：每堂 45 美元，三堂一起報名 120 美元。含所有食材。每班限 12 人。'],
    ]],
    ['電子郵件', ['To: Marco Bellini', 'From: Hannah Cho', 'Subject: Class registration'], [
      ['Hi Chef Bellini,', 'Bellini 主廚您好：'],
      ['I\'d like to sign up for one of your classes. I work until 7:00 P.M. on weekdays, so I can only attend the weekend class. My sister would also like to join me. Could you tell me if there are still two spots available?',
        '我想報名您的一堂課。我平日工作到晚上 7 點，所以只能上週末的課。我妹妹也想和我一起上。可以告訴我還有兩個名額嗎？'],
      ['Also, I\'m allergic to nuts. Will that be a problem?', '另外，我對堅果過敏，這會有問題嗎？'],
      ['Thank you,\nHannah', 'Hannah 敬上'],
    ]],
  ], [
    ['What is indicated about the classes?', '關於這些課程，哪一項是正確的？',
      ['They are held online.', 'Ingredients are included in the price.', 'They last two hours.', 'They are taught by different chefs.'], 1, [
        '課程在社區廚房上，是 hands-on（動手做）的實體課。',
        '正確。All ingredients are included。',
        '每堂課是三小時。',
        '都是 Marco Bellini 主廚教的。',
      ], ['0.4']],
    ['Which class will Ms. Cho most likely take?', 'Cho 小姐最可能上哪一堂課？',
      ['Pasta Basics', 'Pizza from Scratch', 'Italian Desserts', 'All three classes'], 2, [
        '義大利麵課是星期二晚上 6 點，她平日工作到 7 點。',
        '披薩課是星期四晚上 6 點，她來不及。',
        '正確。她只能上週末的課（第二篇），而週六的課是義式甜點（第一篇）。這題要兩篇一起看。',
        '她平日不能上課，而且她說只報名一堂。',
      ], ['1.1', '0.3']],
    ['How much will Ms. Cho most likely pay for herself?', 'Cho 小姐自己最可能付多少錢？',
      ['$12', '$45', '$90', '$120'], 1, [
        '12 是每班的人數上限，不是價錢。',
        '正確。她只上一堂課，每堂 45 美元。',
        '90 是兩個人各上一堂的總額，題目問的是她自己。',
        '120 是三堂一起報名的價錢。',
      ], ['1.1', '0.4']],
    ['Why does Ms. Cho most likely ask about available spots?', 'Cho 小姐為什麼要問還有沒有名額？',
      ['The classes are free for family members.', 'The number of students in each class is limited.', 'The weekend class has been canceled.', 'Her sister is a chef.'], 1, [
        '廣告沒有說家人免費。',
        '正確。廣告說 Class size is limited to 12 people，所以她要確認還有兩個位子。',
        '沒有提到課程取消。',
        '信中沒有說她妹妹是廚師。',
      ], ['0.4', '1.1']],
    ['What does Ms. Cho ask about in the e-mail?', 'Cho 小姐在信中詢問什麼？',
      ['A food allergy', 'A refund', 'Parking at the Community Kitchen', 'A private lesson'], 0, [
        '正確。I\'m allergic to nuts. Will that be a problem?',
        '她還沒報名，沒有談退款。',
        '信中沒有提到停車。',
        '她要和妹妹一起上一般的課，不是私人課。',
      ], ['1.2']],
  ]],
  [3, '辦公室整修與調整請求', [
    ['公告', ['Renovation Schedule — Fulton Building, Third Floor'], [
      ['Our third-floor offices will be renovated in three stages. During each stage, staff in that area will work from the second-floor conference rooms.', '三樓辦公室會分三個階段整修。每個階段期間，該區的員工會改到二樓的會議室辦公。'],
      ['Stage 1 (June 3–14): Marketing and Sales · Stage 2 (June 17–28): Accounting · Stage 3 (July 1–12): Human Resources', '第一階段（6 月 3 日到 14 日）：行銷部和業務部・第二階段（6 月 17 日到 28 日）：會計部・第三階段（7 月 1 日到 12 日）：人資部'],
      ['New carpets, lighting, and desks will be installed. Please pack your personal items in the boxes provided by the Friday before your stage begins.', '將會換上新的地毯、照明和辦公桌。請在你的階段開始前的那個星期五之前，把個人物品裝進提供的箱子裡。'],
    ]],
    ['電子郵件', ['To: Facilities Team', 'From: Grace Kim', 'Date: June 10', 'Subject: Request'], [
      ['Hello,', '您好：'],
      ['I\'m in the Accounting Department. Next week, our team will be preparing quarterly reports for an important client, and we\'ll need a quiet space with a large table. The second-floor conference rooms are often noisy.',
        '我是會計部的人。下週我們團隊要為一位重要客戶準備季報，需要一個安靜、有大桌子的地方。二樓的會議室常常很吵。'],
      ['Would it be possible to move our stage to after the reports are finished, around the end of June? Also, I haven\'t received any boxes yet.',
        '我們的階段可以延到季報完成之後，大約六月底嗎？另外，我還沒收到任何箱子。'],
      ['Thank you,\nGrace Kim', 'Grace Kim 敬上'],
    ]],
  ], [
    ['What is the purpose of the notice?', '這份公告的目的是什麼？',
      ['To explain a renovation plan', 'To introduce new staff', 'To announce an office party', 'To ask for volunteers'], 0, [
        '正確。說明三樓分三階段整修的時程和注意事項。',
        '公告沒有介紹新員工。',
        '公告沒有提到派對。',
        '公告沒有徵求志工。',
      ], ['0.0']],
    ['What will be installed during the renovation?', '整修期間會安裝什麼？',
      ['New computers', 'New lighting', 'A new kitchen', 'New conference rooms'], 1, [
        '公告沒有提到電腦。',
        '正確。New carpets, lighting, and desks will be installed。',
        '公告沒有提到廚房。',
        '會議室是暫時辦公的地方，不是新裝的。',
      ], ['0.2']],
    ['When is Ms. Kim\'s team scheduled to move to the second floor?', 'Kim 小姐的團隊原本排定什麼時候搬到二樓？',
      ['June 3', 'June 14', 'June 17', 'July 1'], 2, [
        '6 月 3 日是行銷部和業務部的階段。',
        '6 月 14 日是第一階段結束的日子。',
        '正確。她在會計部（第二篇），會計部是第二階段 6 月 17 日開始（第一篇）。',
        '7 月 1 日是人資部的階段。',
      ], ['1.1', '0.1']],
    ['By when should Ms. Kim pack her personal items?', 'Kim 小姐應該在什麼時候之前打包個人物品？',
      ['June 10', 'June 14', 'June 28', 'July 12'], 1, [
        '6 月 10 日是她寫信的日期。',
        '正確。會計部 6 月 17 日（星期一）開始，要在前一個星期五打包 → 6 月 14 日。第一階段 6 月 3 日到 14 日，可以看出 14 日是星期五。',
        '6 月 28 日是會計部階段結束的日子。',
        '7 月 12 日是第三階段結束的日子。',
      ], ['0.2', '0.1', '1.1']],
    ['What does Ms. Kim request?', 'Kim 小姐提出什麼要求？',
      ['A larger office', 'A change to the schedule', 'New furniture for the second floor', 'Help writing reports'], 1, [
        '她要的是安靜的地方，不是更大的辦公室。',
        '正確。Would it be possible to move our stage to after the reports are finished? = 延後他們的階段。',
        '她沒有要二樓的新家具。',
        '季報是她們團隊自己要做的。',
      ], ['1.2']],
  ]],
  [3, '研討會議程與講者來信', [
    ['議程', ['Northwest Marketing Conference — Day 2 (Saturday, November 9)'], [
      ['9:00–10:00 Keynote: The Future of Online Advertising — Rachel Green (Hall A)', '9:00–10:00 主題演講：網路廣告的未來 ── Rachel Green（A 廳）'],
      ['10:15–11:15 Building a Brand on Social Media — Omar Haddad (Room 3)', '10:15–11:15 在社群媒體上建立品牌 ── Omar Haddad（3 號室）'],
      ['11:30–12:30 Writing E-mails That Customers Read — Julia Stein (Room 5)', '11:30–12:30 寫出顧客會讀的電子郵件 ── Julia Stein（5 號室）'],
      ['12:30–1:30 Lunch (Main Lobby)', '12:30–1:30 午餐（大廳）'],
      ['1:30–2:30 Panel Discussion: Small Business Marketing (Hall A)', '1:30–2:30 座談：小型企業行銷（A 廳）'],
      ['All sessions are included with registration. Seating in Rooms 3 and 5 is limited to 40 people.', '所有場次都包含在報名費內。3 號室和 5 號室限 40 個座位。'],
    ]],
    ['電子郵件', ['To: Conference Organizers', 'From: Omar Haddad', 'Date: November 4', 'Subject: My session'], [
      ['Dear organizers,', '主辦單位您好：'],
      ['I\'m afraid my flight to the conference has been changed, and I won\'t arrive until noon on Saturday. Would it be possible to switch my session with the one after lunch? I\'m happy to join the panel discussion at another time if needed.',
        '很抱歉，我去研討會的班機改了，星期六中午才會到。我的場次可以和午餐後的場次對調嗎？如果需要的話，我很樂意改在其他時間參加座談。'],
      ['Also, my session usually attracts a large audience, so a bigger room might be a good idea.', '另外，我的場次通常吸引很多聽眾，換大一點的場地可能比較好。'],
      ['Best regards,\nOmar Haddad', 'Omar Haddad 敬上'],
    ]],
  ], [
    ['What is indicated about the conference sessions?', '關於研討會的場次，哪一項是正確的？',
      ['They require an extra fee.', 'They are included in the registration.', 'They are all held in Hall A.', 'They are open to the public for free.'], 1, [
        '議程寫 All sessions are included，不用另外付費。',
        '正確。All sessions are included with registration。',
        '場地有 A 廳、3 號室、5 號室。',
        '要報名才能參加，不是免費開放。',
      ], ['0.5']],
    ['What is Mr. Haddad\'s session about?', 'Haddad 先生的場次主題是什麼？',
      ['Online advertising', 'Social media branding', 'E-mail writing', 'Small business marketing'], 1, [
        '網路廣告是 Rachel Green 的主題演講。',
        '正確。Building a Brand on Social Media — Omar Haddad。',
        '寫電子郵件是 Julia Stein 的場次。',
        '小型企業行銷是座談的主題。',
      ], ['0.1']],
    ['Why does Mr. Haddad want to change the time of his session?', 'Haddad 先生為什麼想改場次時間？',
      ['His travel plans have changed.', 'He has another meeting.', 'He wants a longer session.', 'He is sick.'], 0, [
        '正確。my flight … has been changed, and I won\'t arrive until noon = 班機改了，中午才到。',
        '信中沒有提到其他會議。',
        '信中沒有要求延長時間。',
        '信中沒有說生病。',
      ], ['1.1']],
    ['What time would Mr. Haddad\'s session start if his request is accepted?', '如果他的要求被接受，他的場次會幾點開始？',
      ['10:15 A.M.', '11:30 A.M.', '12:30 P.M.', '1:30 P.M.'], 3, [
        '10:15 是原本的時間，他中午才到。',
        '11:30 他還沒到。',
        '12:30 是午餐時間。',
        '正確。他想和午餐後的場次對調（第二篇），議程上午餐後是 1:30 開始（第一篇）。',
      ], ['1.1', '0.4']],
    ['What is suggested about Room 3?', '關於 3 號室，可以推測什麼？',
      ['It is next to the Main Lobby.', 'It may be too small for Mr. Haddad\'s session.', 'It is being renovated.', 'It has the best equipment.'], 1, [
        '議程沒有說它的位置。',
        '正確。3 號室只有 40 個座位（第一篇），而他說自己的場次通常聽眾很多，想換大場地（第二篇）。',
        '沒有提到整修。',
        '沒有提到設備。',
      ], ['0.5', '1.2']],
  ]],
]

export const PART7: Passage[] = RAW.map(([level, title, docs, qs], i) => {
  const id = `r7:${i + 1}`
  return {
    id,
    part: 7 as const,
    level,
    title,
    docs: docs.map(([kind, head, paras]) => ({ kind, head, paras: paras.map(([en, zh]) => ({ en, zh })) })),
    qs: qs.map(([q, qzh, opts, ans, why, ev], j) =>
      balance({ id: `${id}:${j + 1}`, q, qzh, opts, ans, why, ev: parseEv(ev) }, i * 3 + j),
    ),
  }
})
