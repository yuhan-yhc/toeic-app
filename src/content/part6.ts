/**
 * Original Part 6 (text completion) passages, written for this app.
 * Each passage has exactly four blanks {1}…{4}; one of them is a sentence-insertion blank.
 */
import type { Level } from './part34'
import type { Passage } from './reading'

type RawQ = [opts: string[], ans: number, why: string[]]
type RawP6 = [level: Level, title: string, kind: string, head: string[], paras: [string, string][], qs: RawQ[]]

const RAW: RawP6[] = [
  [1, '電梯保養通知', '電子郵件', ['To: All staff', 'From: Building Management', 'Subject: Elevator maintenance'], [
    ['Please be aware that the elevators in the north wing will be closed for maintenance this Saturday, June 8. The work {1} at 8:00 A.M. and should be finished by 4:00 P.M.',
      '請注意，北棟的電梯將於本週六 6 月 8 日關閉保養。工程將在上午 8 點開始，預計下午 4 點前完成。'],
    ['During this time, employees who need to come in may use the elevators in the south wing. {2} We apologize for any {3} this may cause.',
      '這段期間，需要進公司的員工可以搭南棟的電梯。南棟電梯會照常運作。造成任何不便，我們深感抱歉。'],
    ['If you have any questions, please call the front desk at extension 100. Thank you for your {4}.',
      '如有任何問題，請撥分機 100 給櫃台。感謝您的體諒。'],
  ], [
    [['began', 'has begun', 'will begin', 'beginning'], 2, [
      'began 是過去式，但工程是「本週六」才要做。',
      'has begun 表示已經開始，但工程還沒發生。',
      '正確。this Saturday 是未來的時間，用 will begin；後面的 should be finished 也是未來。',
      'beginning 是 -ing 形，句子缺少動詞。',
    ]],
    [['The south wing elevators will operate as usual.', 'The new elevators were installed last year.', 'Parking is free on weekends.', 'Please submit your timesheets by Friday.'], 0, [
      '正確。前一句說可以改搭南棟電梯，這句補充南棟電梯照常運作，前後連貫。',
      '去年裝新電梯和這次保養的安排無關。',
      '停車和電梯保養無關。',
      '交工時表和電梯保養無關。',
    ]],
    [['convenient', 'inconvenience', 'inconveniently', 'convenience'], 1, [
      'convenient 是形容詞，any 後面要接名詞。',
      '正確。any + 名詞；apologize for any inconvenience = 對造成的不便致歉，是固定說法。',
      'inconveniently 是副詞，any 後面要接名詞。',
      'convenience 是名詞，但意思是「方便」，道歉時要用「不便」。',
    ]],
    [['understand', 'understood', 'understandable', 'understanding'], 3, [
      'understand 是動詞，your 後面要接名詞。',
      'understood 是過去分詞，your 後面要接名詞。',
      'understandable 是形容詞「可以理解的」，your 後面要接名詞。',
      '正確。your + 名詞；Thank you for your understanding = 感謝您的體諒。',
    ]],
  ]],
  [1, '圖書館延長開放', '公告', ['Riverside Public Library', 'New Weekday Hours'], [
    ['Starting March 1, Riverside Public Library will stay open three hours {1} on weekdays. The library will now close at 9:00 P.M. instead of 6:00 P.M.',
      '從 3 月 1 日起，河濱公共圖書館平日將延長開放三小時，改為晚上 9 點閉館，不再是 6 點。'],
    ['This change was made in response to requests from local residents. Many people told us that they could not visit the library {2} working hours.',
      '這項改變是回應當地居民的要求。很多人告訴我們，他們在上班時間沒辦法來圖書館。'],
    ['{3} The study rooms on the second floor can now be reserved online through our Web site. Reservations {4} up to one week in advance.',
      '此外，我們也在改善討論室的預約方式。二樓的討論室現在可以在網站上預約，最早可以在一週前預約。'],
  ], [
    [['long', 'longer', 'lengthy', 'length'], 1, [
      'three hours long 是「長度三小時」，不是「多開三小時」。',
      '正確。從 6 點改到 9 點，比原本「更久」，用比較級 longer。',
      'lengthy 是「冗長的」，是形容詞，不能這樣放在 three hours 後面。',
      'length 是名詞「長度」。',
    ]],
    [['while', 'during', 'until', 'among'], 1, [
      'while 是連接詞，後面要接子句（while they are working）。',
      '正確。during + 名詞（working hours）= 在上班時間內。',
      'until 是「直到」，意思不對。',
      'among 是「在…之中」，用在三者以上的人或物，不是時間。',
    ]],
    [['The library was built more than fifty years ago.', 'Unfortunately, we must close the library on weekends.', 'In addition, we are improving the way rooms are booked.', 'Late fees will double next month.'], 2, [
      '建館歷史和後面的討論室預約無關。',
      '前面說延長開放，這句說週末要關，和整篇的方向相反，也接不上討論室。',
      '正確。In addition 帶出第二項改變，後面接著說明討論室可以線上預約。',
      '逾期罰款和後面的討論室預約無關。',
    ]],
    [['can make', 'making', 'can be made', 'has made'], 2, [
      'can make 是主動，但 reservations（預約）是被做的，要用被動。',
      'making 是 -ing 形，句子缺少動詞。',
      '正確。主詞 reservations 是被預約的 → 被動 can be made。',
      'has made 是主動，而且時態不對。',
    ]],
  ]],
  [2, '商品損壞的回覆', '信件', ['Dear Ms. Patel,'], [
    ['Thank you for contacting us about your recent order. We are sorry to hear that the coffee maker you purchased {1} damaged.',
      '感謝您來信告知最近的訂單問題。很抱歉得知您購買的咖啡機送到時已經損壞。'],
    ['We have already sent a {2} to your home address. It should reach you within three business days. You do not need to return the damaged item. {3}',
      '我們已經把替換品寄到您家，三個工作天內應該會送達。損壞的商品不需要退回，您可以留著或拿去回收。'],
    ['We value your business and hope you will continue to shop with us. {4}, we have added a 20% discount coupon to your account.',
      '我們很重視您這位顧客，希望您繼續在我們這裡購物。此外，我們已經在您的帳戶加了一張八折優惠券。'],
    ['Sincerely,\nCustomer Service, HomeGoods Direct', '客服部 HomeGoods Direct 敬上'],
  ], [
    [['arriving', 'will arrive', 'arrives', 'arrived'], 3, [
      'arriving 是 -ing 形，that 子句缺少動詞。',
      '商品已經送到了（顧客已經在抱怨），不是未來。',
      'arrives 是現在式，但送達是過去發生的事。',
      '正確。商品已經送到、而且壞了 → 過去式 arrived。arrive damaged = 送到時是壞的。',
    ]],
    [['replace', 'replacement', 'replaceable', 'replaced'], 1, [
      'replace 是動詞，a 後面要接名詞。',
      '正確。a + 名詞；replacement = 替換品。',
      'replaceable 是形容詞「可替換的」，後面沒有名詞可以修飾。',
      'replaced 是過去分詞，a 後面要接名詞。',
    ]],
    [['Our store opens at 9:00 A.M. on weekdays.', 'Please feel free to keep it or recycle it.', 'The coffee maker comes in three colors.', 'Please pay the remaining balance by Friday.'], 1, [
      '營業時間和退貨的安排無關。',
      '正確。前一句說不用退回壞掉的商品，這句接著說可以留著或回收，前後連貫。',
      '顏色選擇和這次的處理無關。',
      '這封信在補償顧客，要求付款和內容不符。',
    ]],
    [['As a result', 'Otherwise', 'In addition', 'For example'], 2, [
      'As a result 表示因果，但「希望您繼續購物」不是送優惠券的結果。',
      'Otherwise 是「否則」，意思不對。',
      '正確。In addition（此外）帶出另一項補償：優惠券。',
      'For example 是舉例，但優惠券不是前一句的例子。',
    ]],
  ]],
  [2, '辦公室回收計畫', '備忘錄', ['To: All employees', 'From: Facilities Department', 'Re: New recycling program'], [
    ['Next Monday, we will launch a new recycling program in the office. Blue bins for paper and green bins for plastic {1} in every kitchen area.',
      '下星期一，我們將在辦公室推出新的回收計畫。每個茶水間都會放置裝紙類的藍色回收桶和裝塑膠的綠色回收桶。'],
    ['Please do not put food waste in either bin. {2} In past years, mixed waste meant that much of our recycling had to be thrown away.',
      '請不要把廚餘丟進任何一個回收桶。廚餘會讓其他材料無法回收。過去幾年，因為垃圾混在一起，很多回收物最後只能丟掉。'],
    ['We hope to reduce the amount of waste the office produces by 30 percent this year. To reach this goal, we need everyone\'s {3}. Facilities staff will check the bins {4} to make sure the program is working.',
      '我們希望今年把辦公室產生的垃圾減少三成。要達到這個目標，需要每個人的配合。總務人員會定期檢查回收桶，確認計畫有在運作。'],
  ], [
    [['placed', 'are placing', 'will be placed', 'have placed'], 2, [
      'placed 單獨用是過去式，主詞是回收桶，而且時間是下星期一。',
      'are placing 是主動，回收桶不會自己放東西。',
      '正確。回收桶是「被放置」的，而且是下星期一 → 未來被動 will be placed。',
      'have placed 是主動的完成式，主詞和時間都不對。',
    ]],
    [['The kitchen will be painted next month.', 'Food waste can make the other materials impossible to recycle.', 'Employees should bring their own lunch.', 'Bins are available in three sizes.'], 1, [
      '粉刷茶水間和回收規定無關。',
      '正確。說明為什麼不能丟廚餘，下一句再用過去的例子補充，前後連貫。',
      '帶便當和回收規定無關。',
      '回收桶的尺寸和「不要丟廚餘」接不上。',
    ]],
    [['cooperation', 'cooperate', 'cooperative', 'cooperatively'], 0, [
      '正確。everyone\'s（所有格）+ 名詞；cooperation = 配合、合作。',
      'cooperate 是動詞，所有格後面要接名詞。',
      'cooperative 是形容詞，後面沒有名詞。',
      'cooperatively 是副詞，所有格後面要接名詞。',
    ]],
    [['regular', 'regularity', 'regulate', 'regularly'], 3, [
      'regular 是形容詞，不能修飾動詞 check。',
      'regularity 是名詞「規律性」，放在這裡不合文法。',
      'regulate 是動詞「管理」，句子已經有動詞 check。',
      '正確。修飾動詞 check 要用副詞；check … regularly = 定期檢查。',
    ]],
  ]],
  [2, '健身房開幕廣告', '廣告', ['FitLife Gym'], [
    ['Are you looking for a convenient place to exercise? Next month, FitLife Gym {1} its third location on Elm Street.',
      '你在找方便運動的地方嗎？下個月，FitLife 健身房將在榆樹街開第三間分店。'],
    ['The new gym features modern equipment, a swimming pool, and group classes {2} yoga and cycling.',
      '新分店有新式器材、游泳池，以及瑜伽、飛輪等團體課程。'],
    ['To celebrate the opening, we are offering a special deal. Anyone who signs up before April 30 will receive their first month {3}. {4}',
      '為了慶祝開幕，我們推出特別優惠：4 月 30 日前報名的人，第一個月免費。請上我們的網站查看完整的課表。'],
  ], [
    [['opened', 'will open', 'has opened', 'had opened'], 1, [
      'opened 是過去式，但時間是 next month（下個月）。',
      '正確。next month 是未來 → will open。',
      'has opened 是完成式，表示已經開了，和下個月矛盾。',
      'had opened 是過去完成式，時間不對。',
    ]],
    [['so that', 'as well', 'such as', 'in case'], 2, [
      'so that 是「以便」，後面要接子句。',
      'as well 是「也」，放在句尾，不能接名詞舉例。',
      '正確。such as + 名詞 = 例如；瑜伽和飛輪是團體課的例子。',
      'in case 是「以防」，後面要接子句，意思也不對。',
    ]],
    [['freely', 'free', 'freedom', 'freeing'], 1, [
      'freely 是「自由地」，意思不對。',
      '正確。receive … free = 免費得到；free 在這裡表示「免費的」。',
      'freedom 是名詞「自由」，意思不對。',
      'freeing 是 -ing 形，意思和文法都不對。',
    ]],
    [['The gym was closed for repairs last year.', 'Swimming is the best way to lose weight.', 'Our Elm Street location will close soon.', 'Visit our Web site to see the full class schedule.'], 3, [
      '新分店還沒開幕，不可能去年在整修。',
      '這句是一般意見，和報名優惠接不上。',
      '榆樹街分店是下個月才要開，說很快要關門前後矛盾。',
      '正確。廣告最後請讀者上網看課表，是很自然的結尾。',
    ]],
  ]],
  [3, '截止日提前', '電子郵件', ['To: Design team', 'From: Laura Kim', 'Subject: Brochure deadline'], [
    ['Hi everyone, I just spoke with the client, and they have asked us to finish the brochure a week earlier than planned. The new deadline is May 10. I know this is short notice, {1} I believe we can do it if we work together.',
      '大家好，我剛和客戶談過，他們要我們比原計畫提早一週完成宣傳冊，新的截止日是 5 月 10 日。我知道這很臨時，但我相信只要大家一起努力，我們做得到。'],
    ['To save time, we will skip the second round of internal reviews. {2} Instead, I will review each section myself as soon as it {3}.',
      '為了節省時間，我們會跳過第二輪內部審稿。這個步驟通常要花大約四天。我會改成在每個部分完成後，馬上親自審閱。'],
    ['Please let me know by tomorrow if you have any concerns about the new {4}.',
      '如果對新的時程有任何疑慮，請在明天前告訴我。'],
  ], [
    [['so', 'but', 'or', 'because'], 1, [
      'so 是「所以」，但「很臨時」不會導致「我們做得到」。',
      '正確。「很臨時」和「我相信做得到」是轉折關係 → but。',
      'or 是「或者」，意思不對。',
      'because 是「因為」，前後不是因果關係。',
    ]],
    [['The client loved our last brochure.', 'Please book your vacation days early.', 'The printer has been repaired.', 'This step usually takes about four days.'], 3, [
      '客戶喜歡上一本宣傳冊，和「跳過審稿」接不上。',
      '請假和這段在說的審稿安排無關。',
      '印表機修好了，和審稿無關。',
      '正確。說明為什麼跳過審稿能省時間（這個步驟要四天），下一句再說改用什麼方式。',
    ]],
    [['completes', 'will complete', 'is completed', 'completing'], 2, [
      'completes 是主動，但各部分是「被完成」的，不會自己完成。',
      'as soon as 引導的時間子句，要用現在式表示未來，不能用 will。',
      '正確。時間子句用現在式，而且是被動 → is completed。',
      'completing 是 -ing 形，子句缺少動詞。',
    ]],
    [['scheduled', 'to schedule', 'schedulable', 'schedule'], 3, [
      'scheduled 是過去分詞，the new 後面要接名詞。',
      'to schedule 是不定詞，不能放在 the new 後面。',
      'schedulable 是形容詞，後面沒有名詞。',
      '正確。the new + 名詞；the new schedule = 新的時程。',
    ]],
  ]],
  [3, '麵包店擴店', '報導', ['Local Bakery Expands'], [
    ['Sunrise Bakery, a family-owned business on Main Street, {1} a second shop in the Westfield Mall next month. The bakery has been popular since it opened in 2015.',
      '大街上的家族企業「日出麵包店」下個月將在 Westfield 購物中心開第二間店。這家麵包店從 2015 年開幕以來就很受歡迎。'],
    ['Owner Rosa Martinez said the expansion was made possible by strong online sales. "Many of our customers live outside the city," she explained. "{2}" The new shop will make it easier for these customers to visit.',
      '老闆 Rosa Martinez 說，這次擴店要歸功於很好的網路銷售。「我們很多顧客住在市區外，」她解釋，「他們常常訂我們的蛋糕宅配。」新店能讓這些顧客更方便來店。'],
    ['The Westfield location will be larger than the original shop and will include a small café area. Ms. Martinez plans to hire ten new employees, {3} of whom will work in the café. Applications {4} on the bakery\'s Web site.',
      'Westfield 分店會比原本的店大，還會有一個小咖啡區。Martinez 小姐打算聘請十位新員工，其中一些人會在咖啡區工作。目前在麵包店的網站上受理應徵。'],
  ], [
    [['will open', 'opened', 'has been opened', 'opening'], 0, [
      '正確。next month 是未來 → will open。',
      'opened 是過去式，和 next month 矛盾。',
      'has been opened 是被動，但主詞麵包店是「開店的人」，要用主動。',
      'opening 是 -ing 形，句子缺少動詞。',
    ]],
    [['We plan to close the Main Street shop.', 'They often order our cakes for delivery.', 'Our prices will increase next year.', 'Baking is a difficult business.'], 1, [
      '文章沒有說要關大街的店，而且和「住在市區外的顧客」接不上。',
      '正確。前一句說顧客住在市區外，這句說他們常訂宅配，呼應「網路銷售很好」，也帶出新店讓他們更方便。',
      '漲價和網路銷售、擴店無關。',
      '這句太籠統，接不上「住在市區外的顧客」。',
    ]],
    [['any', 'those', 'some', 'them'], 2, [
      'any of whom 是「其中任何一位」，這裡要說的是「其中一部分人」，意思不對。',
      'those of whom 不是正確的說法。',
      '正確。some of whom = 其中一些人（whom 指前面的 ten new employees）。',
      'them 是受格代名詞，不能用來連接兩個子句；要用關係代名詞 whom。',
    ]],
    [['are accepting', 'are being accepted', 'accepted', 'have accepted'], 1, [
      'are accepting 是主動，但應徵資料是「被受理」的。',
      '正確。主詞 applications 是被受理的，現在正在進行 → are being accepted。',
      'accepted 單獨用是過去式，主詞和語態都不對。',
      'have accepted 是主動的完成式，語態不對。',
    ]],
  ]],
  [1, '公司野餐', '公告', ['Annual Company Picnic'], [
    ['This year\'s company picnic will be held on Saturday, July 20, at Green Lake Park. All employees and their families are {1} to attend.',
      '今年的公司野餐將於 7 月 20 日星期六在綠湖公園舉行。歡迎全體員工和家人參加。'],
    ['Lunch and drinks will be provided. There will also be games for children and a volleyball tournament {2} the afternoon.',
      '會提供午餐和飲料。下午還有兒童遊戲和排球比賽。'],
    ['{3} Buses will leave from the main office at 10:00 A.M. If you would like to take the bus, please sign up with Lisa in Human Resources {4} July 12.',
      '我們會提供免費接駁。巴士上午 10 點從總公司出發。如果想搭巴士，請在 7 月 12 日前向人資部的 Lisa 登記。'],
  ], [
    [['inviting', 'invited', 'invitation', 'invite'], 1, [
      'are inviting 是主動，表示員工去邀請別人，意思不對。',
      '正確。員工是「被邀請」的 → be invited to + V。',
      'invitation 是名詞，are 後面這裡要接過去分詞。',
      'invite 是原形動詞，不能接在 are 後面。',
    ]],
    [['at', 'on', 'in', 'to'], 2, [
      'at 用在時間點（at noon），不是一段時間。',
      'on 用在日期、星期（on Saturday）。',
      '正確。in the afternoon = 在下午。',
      'to 不能表示時間點。',
    ]],
    [['The park is closed on weekends.', 'Last year\'s picnic was canceled because of rain.', 'Please bring your own lunch.', 'Free transportation will be available.'], 3, [
      '野餐就在星期六，說公園週末不開放前後矛盾。',
      '去年的事和下一句的巴士接不上。',
      '前面說會提供午餐，前後矛盾。',
      '正確。先說有免費接駁，下一句再說明巴士的時間地點。',
    ]],
    [['by', 'until', 'since', 'during'], 0, [
      '正確。by + 日期 = 在某天之前（截止）；登記是做一次就完成的動作。',
      'until 是「一直持續到」，登記不是持續的動作。',
      'since 是「自從」，要搭配完成式。',
      'during 後面接一段期間，不是截止日。',
    ]],
  ]],
]

export const PART6: Passage[] = RAW.map(([level, title, kind, head, paras, qs], i) => {
  const id = `r6:${i + 1}`
  const ps = paras.map(([en, zh]) => ({ en, zh }))
  const blankPara = (n: number) => ps.findIndex((p) => p.en.includes(`{${n}}`))
  return {
    id,
    part: 6 as const,
    level,
    title,
    docs: [{ kind, head, paras: ps }],
    qs: qs.map(([opts, ans, why], j) => ({
      id: `${id}:${j + 1}`,
      q: '',
      qzh: '',
      opts,
      ans,
      why,
      ev: [{ d: 0, p: blankPara(j + 1) }],
    })),
  }
})
