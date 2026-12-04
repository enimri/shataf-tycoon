'use strict';
// ============================================================
//  TRANSLATIONS — [English, Arabic]
// ============================================================
const STR = {
  title: ['Shataf Tycoon 3D', 'إمبراطورية الشطافات ثلاثية الأبعاد'], title_short: ['Shataf Tycoon', 'إمبراطورية الشطافات'],
  day: ['Day', 'اليوم'], open: ['Store open', 'المحل مفتوح'], closed_until: ['Closed (opens {h}:00)', 'مغلق (يفتح {h}:00)'],
  wx_clear: ['Clear', 'صافٍ'], wx_rain: ['Rain', 'ممطر'], wx_sand: ['Sandstorm', 'عاصفة رملية'], d_short: ['d', 'ي'],
  loan: ['Loan', 'قرض'], sound: ['Sound', 'الصوت'], music: ['Music', 'الموسيقى'], new_game: ['New game', 'لعبة جديدة'],
  cam_all: ['Whole street', 'الشارع كله'], cam_store: ['Store', 'المحل'], cam_factory: ['Factories', 'المصانع'], cam_rival: ['Rival', 'المنافس'], cam_outlet: ['Outlet', 'المنفذ'],
  help3d: ['🖱️ Drag to rotate · right-drag to move · scroll to zoom · click the counter to serve', '🖱️ اسحب للتدوير · زر يمين للتحريك · العجلة للتكبير · اضغط على الكاونتر لخدمة الزبون'],
  t_dh: ['{d}d {h}h', '{d}ي {h}س'], t_h: ['{h}h', '{h}س'],
  tab_store: ['Store', 'المحل'], tab_factories: ['Factories', 'المصانع'], tab_logistics: ['Vans', 'الشاحنات'], tab_deals: ['Deals', 'الصفقات'],
  tab_city: ['City', 'المدينة'], tab_rival: ['Rival', 'المنافس'], tab_bank: ['Bank', 'البنك'], tab_decor: ['Decor', 'الديكور'], tab_awards: ['Awards', 'الإنجازات'],
  lvl: ['lvl', 'مستوى'], maxed: ['Max', 'الحد الأقصى'], on: ['ON', 'يعمل'], off: ['OFF', 'متوقف'],

  // products
  p_basic: ['Basic Shataf', 'شطافة عادية'], p_chrome: ['Chrome Shataf', 'شطافة كروم'], p_gold: ['Gold Shataf', 'شطافة ذهبية'], p_smart: ['Smart Shataf', 'شطافة ذكية'], p_hose: ['Spare hose', 'خرطوم احتياطي'],
  ps_basic: ['Basic', 'عادية'], ps_chrome: ['Chrome', 'كروم'], ps_gold: ['Gold', 'ذهبية'], ps_smart: ['Smart', 'ذكية'],
  f1: ['Factory One', 'المصنع الأول'], f2: ['Factory Two', 'المصنع الثاني'], f3: ['Factory Three', 'المصنع الثالث'],

  // 3D signs
  sold_out: ['SOLD OUT', 'نفدت الكمية'], sign_open: ['OPEN', 'مفتوح'], sign_closed: ['CLOSED', 'مغلق'], sign_cashier: ['CASHIER', 'الكاشير'], sign_click: ['CLICK TO SERVE', 'اضغط للخدمة'],
  billboard1: ['Best shataf in town!', 'أفضل شطافة في المدينة!'], billboard2: ['Best shataf in town! ⭐ Fair prices', 'أفضل شطافة! ⭐ أسعار عادلة'], billboard3: ['Clean living starts here! 🚿', 'النظافة تبدأ من هنا! 🚿'],
  rival_sign: ['RIVAL SHATAF CO.', 'شركة الشطافات المنافسة'], outlet_sign: ['SHATAF OUTLET · منفذ شطافة', 'منفذ شطافة · SHATAF OUTLET'], rival_deal: ['DEAL!', 'عرض!'], for_sale: ['FOR SALE', 'للبيع'],

  // thoughts
  th_settle: ['No luck… I\'ll take a cheaper one', 'ما في… آخذ الأرخص'], th_oos: ['Out of stock! 😞', 'نفدت الكمية! 😞'], th_ripoff: ['What a rip-off! 😡', 'هذا نصب! 😡'],
  th_rival: ['Cheaper across the street! 🏃', 'أرخص عند المحل الثاني! 🏃'], th_pricey: ['Too expensive 💸', 'غالي كثير 💸'], th_refunded: ['Fine… refunded. 😒', 'طيب… استرجعت فلوسي 😒'],
  th_plumber: ['Thanks! {n}× for my jobs 🔧', 'شكراً! {n} قطع لشغلي 🔧'], th_hose: ['Thanks! And a spare hose 😊', 'شكراً! ومعها خرطوم 😊'], th_thanks: ['Thanks! 😊', 'شكراً! 😊'],
  th_broken: ['It broke! I want a refund 😠', 'انكسرت! بدي فلوسي 😠'], th_review: ['1-star review! ⭐', 'تقييم نجمة وحدة! ⭐'], th_slow: ['Too slow! I\'m leaving 😤', 'بطيء كثير! أنا ماشي 😤'],
  defect: ['Defect ✗', 'معيبة ✗'], delivered: ['📦 +{n} delivered', '📦 تم توصيل {n}'],

  // store tab
  cost: ['cost', 'التكلفة'], needs_gold: ['Needs Factory Two machines lvl 2', 'يحتاج آلات المصنع الثاني مستوى 2'], needs_factory: ['Needs {f}', 'يحتاج {f}'],
  on_shelf: ['On shelf', 'على الرف'], market: ['Market', 'السوق'], rival_short: ['Rival', 'المنافس'], wholesale: ['wholesale $1.50', 'جملة 1.50$'],
  hose_desc: ['Customers may add one to their purchase', 'قد يضيفه الزبون لمشترياته'], order_hoses: ['Order 20 — $30', 'اطلب 20 — 30$'],
  serve: ['Serve next customer', 'خدمة الزبون التالي'], in_line: ['{n} in line', '{n} في الطابور'], nobody: ['No one waiting', 'لا أحد ينتظر'], returns_pending: ['{n} may come back with broken items', '{n} قد يرجعون بقطع مكسورة'],
  mood_bargain: ['😍 Bargain', '😍 لقطة'], mood_fair: ['🙂 Fair', '🙂 عادل'], mood_pricey: ['🤨 Pricey', '🤨 غالي شوي'], mood_exp: ['😠 Expensive', '😠 غالي'], mood_ripoff: ['😡 Rip-off', '😡 نصب'],
  up_shelves: ['Bigger shelves', 'رفوف أكبر'], up_marketing: ['Advertising', 'إعلانات'], up_cashier: ['Cashier', 'كاشير'], up_vansize: ['Bigger vans', 'شاحنات أكبر'], up_engine: ['Better engines', 'محركات أقوى'], up_vancount: ['Another van', 'شاحنة إضافية'],
  upd_shelves: ['Holds {a} of each type → {b}', 'يتسع لـ {a} من كل نوع ← {b}'], upd_marketing: ['{p}% of passers-by come in', '{p}% من المارة يدخلون'],
  upd_cashier: ['Serves customers for you ($30/day)', 'يخدم الزبائن بدلاً عنك (30$ يومياً)'], upd_cashier2: ['Serves every {s}s · wage {w}/day → train for speed', 'يخدم كل {s}ث · الأجر {w} يومياً ← درّبه ليصير أسرع'],
  upd_vansize: ['Carries {a} → {b} per trip', 'تحمل {a} ← {b} في الرحلة'], upd_engine: ['Speed {a} → {b}', 'السرعة {a} ← {b}'], upd_vancount: ['You have {n} van(s), max 3', 'عندك {n} شاحنة، الحد 3'],

  // factories
  makes: ['Makes', 'يصنع'], upkeep: ['upkeep', 'صيانة'], per_day: ['/day', ' يومياً'], wage: ['wage', 'الأجر'], buy_for: ['Buy — {p}', 'اشترِ — {p}'],
  productivity: ['Productivity', 'الإنتاجية'], producing: ['Producing', 'ينتج'], machines: ['Machines', 'الآلات'], warehouse: ['Warehouse', 'المستودع'], mood: ['Mood', 'المزاج'],
  st_sale: ['For sale', 'للبيع'], st_strike: ['✊ ON STRIKE today', '✊ إضراب اليوم'], st_power: ['⚡ Power cut', '⚡ انقطاع الكهرباء'], st_night: ['🌙 Closed for the night', '🌙 مغلق ليلاً'],
  st_full: ['⛔ Warehouse full', '⛔ المستودع ممتلئ'], st_cash: ['⛔ No cash for materials', '⛔ لا يوجد مال للمواد'], st_ok: ['✅ {r}/hour · {d}% defects', '✅ {r} بالساعة · {d}% عيوب'],
  hire: ['Hire', 'وظّف'], let_go: ['Let go', 'استغنِ'], bonus: ['Bonus', 'مكافأة'], raise: ['Raise', 'زيادة راتب'], night_shift: ['Night shift', 'وردية ليلية'], help_line: ['Help on the line', 'ساعد على الخط'],
  factory_tip: ['Happy workers produce up to 2× faster than unhappy ones. Moods drop every day (more on night shift) — bonuses and raises cheer them up. If the average mood falls below 25%, they strike for a day.',
    'العمال السعداء ينتجون حتى ضعف التعساء. المزاج ينخفض كل يوم (أكثر في الوردية الليلية) — المكافآت والزيادات ترفعه. إذا نزل متوسط المزاج تحت 25% يضربون يوماً كاملاً.'],

  // vans
  van: ['Van', 'شاحنة'], vs_idle: ['🅿️ Parked', '🅿️ متوقفة'], vs_drive: ['🚚 On the road', '🚚 على الطريق'], vs_wait: ['📦 Loading', '📦 تحميل'], vs_busy: ['📦 Loading', '📦 تحميل'],
  van_tip: ['Vans carry stock from the factories to your store shelves. Each trip costs {f} fuel. Sandstorms slow them down.', 'الشاحنات تنقل البضاعة من المصانع إلى رفوف المحل. كل رحلة تكلف {f} وقود. العواصف الرملية تبطئها.'],

  // deals
  offers: ['Contract offers', 'عروض العقود'], home_jobs: ['Home installation jobs', 'أعمال التركيب في البيوت'], active_contracts: ['Active contracts', 'العقود الجارية'],
  offer_expires: ['expires in', 'ينتهي خلال'], contract_line: ['{n} × {p} at {per} each, within {d} days', '{n} × {p} بسعر {per} للقطعة، خلال {d} أيام'],
  contract_total: ['Worth {tot} + {b} bonus on time · late = 25% penalty on the rest', 'القيمة {tot} + مكافأة {b} عند الالتزام · التأخير = غرامة 25% على الباقي'],
  accept: ['Accept', 'اقبل'], decline: ['Decline', 'ارفض'], no_offers: ['No offers right now. New ones arrive during the day.', 'لا عروض الآن. تصل عروض جديدة خلال النهار.'],
  each: ['each', 'للقطعة'], in_warehouse: ['{n} in the factory warehouse', '{n} في مستودع المصنع'], ship: ['Ship {n}', 'اشحن {n}'], no_active: ['No active contracts.', 'لا عقود جارية.'],
  contract_tip: ['Contracts ship straight from the factory warehouse ($5 per shipment).', 'العقود تُشحن مباشرة من مستودع المصنع (5$ لكل شحنة).'],
  job_title: ['Install a shataf for {c}', 'تركيب شطافة عند {c}'], job_desc: ['Takes one {p} from your shelf. Labor pay up to {l} + tip for a perfect job.', 'يأخذ {p} واحدة من الرف. أجرة التركيب حتى {l} + بقشيش للعمل المثالي.'],
  job_go: ['Go install it!', 'روح ركّبها!'], job_need: ['Not in stock', 'غير متوفرة'], no_job: ['No installation jobs right now.', 'لا أعمال تركيب الآن.'],
  mg_title: ['Installing at {c}\'s home', 'تركيب في بيت {c}'], mg_step: ['Step', 'الخطوة'], mg_s1: ['Shut off the water valve', 'سكّر محبس المي'], mg_s2: ['Fit the T-valve', 'ركّب المحبس الثلاثي'],
  mg_s3: ['Connect the hose', 'وصّل الخرطوم'], mg_s4: ['Mount the holder', 'ثبّت الحامل'], mg_go: ['🔧 Tighten! (Space)', '🔧 شدّ! (مسافة)'], mg_collect: ['Collect payment', 'استلم الأجرة'],
  mg_hint: ['Stop the white marker in the green zone.', 'أوقف المؤشر الأبيض في المنطقة الخضراء.'],
  mg_perfect: ['Perfect job! Not a single drop. 💯', 'شغل مثالي! ولا نقطة مي. 💯'], mg_good: ['Done — a bit wet, but working.', 'خلصنا — في شوية مي بس شغالة.'], mg_bad: ['Leaky mess… the customer is not happy.', 'تسريب في كل مكان… الزبون مش مبسوط.'],
  mg_paid: ['You earned {p} ({s}/4 steps clean).', 'ربحت {p} ({s}/4 خطوات نظيفة).'],

  // city
  br_souq: ['Old Souq', 'السوق القديم'], br_downtown: ['Downtown', 'وسط البلد'], br_newcity: ['New City', 'المدينة الجديدة'], br_outlet: ['Shataf Outlet', 'منفذ شطافة'],
  branch_open: ['Open', 'مفتوح'], main_street: ['Main Street', 'الشارع الرئيسي'], open_for: ['Open — {p}', 'افتح — {p}'], branch_desc: ['Sells ~{d}/day from your factory warehouses · rent {r}/day', 'يبيع حوالي {d} يومياً من مستودعات مصانعك · إيجار {r} يومياً'],
  city_tip: ['Branches sell at midnight, using stock left in your factory warehouses. You need trucks to supply them.', 'الفروع تبيع عند منتصف الليل من البضاعة الموجودة في مستودعات المصانع. تحتاج شاحنات نقل لتزويدها.'],
  trucks: ['Supply trucks', 'شاحنات التوزيع'], buy_truck: ['Buy truck — {p}', 'اشترِ شاحنة — {p}'], truck_desc: ['Each truck carries {c} units/day to branches · upkeep {u}/day', 'كل شاحنة تنقل {c} قطعة يومياً للفروع · صيانة {u} يومياً'],
  branch_capacity: ['Branch demand ~{d}/day · truck capacity {c}/day', 'طلب الفروع حوالي {d} يومياً · سعة الشاحنات {c} يومياً'],

  // rival
  rival_none: ['No competition yet… enjoy it while it lasts. (Someone is renting the empty shop down the street.)', 'لا منافسة حتى الآن… استمتع بها. (أحدهم يستأجر المحل الفارغ في آخر الشارع.)'],
  rival_bought: ['You bought out the rival! Their shop is now your Shataf Outlet.', 'اشتريت المنافس! محلهم صار منفذ شطافة الخاص بك.'],
  rival_bought_d: ['The outlet sells ~30/day as a branch (needs supply trucks).', 'المنفذ يبيع حوالي 30 يومياً كفرع (يحتاج شاحنات توزيع).'],
  rival_name: ['Rival Shataf Co.', 'شركة الشطافات المنافسة'], you: ['You', 'أنت'], them: ['Rival', 'المنافس'], rival_strength: ['Rival strength', 'قوة المنافس'], rival_steal: ['Shoppers they steal', 'الزبائن الذين يسرقهم'],
  rival_tip: ['They undercut the market every day. High reputation and fair prices weaken them over time.', 'يبيعون أرخص من السوق كل يوم. السمعة العالية والأسعار العادلة تضعفهم مع الوقت.'],
  counter_ad: ['Counter-advertising', 'حملة إعلانية مضادة'], counter_ad_d: ['TV ads about your quality. Rival strength −12%.', 'إعلانات تلفزيونية عن جودتك. قوة المنافس −12%.'],
  buyout: ['Buy them out', 'اشترِ المنافس'], buyout_d: ['Ends the competition for good and turns their shop into your outlet. Cheaper when they are weak.', 'ينهي المنافسة للأبد ويحول محلهم لمنفذ لك. أرخص عندما يكونون ضعفاء.'],
  price_war: ['Price war', 'حرب أسعار'], price_war_d: ['Set your Basic and Chrome prices 1¢ below theirs.', 'اجعل أسعار العادية والكروم أقل منهم بسنت.'], match_prices: ['Undercut them', 'اكسر أسعارهم'],

  // bank
  bank_title: ['City Bank', 'بنك المدينة'], max_loan: ['Credit limit', 'حد الائتمان'], interest: ['Interest', 'الفائدة'], repay: ['Repay', 'سدّد'], repay_all: ['Repay all', 'سدّد الكل'],
  daily_costs: ['Paid every midnight', 'يُدفع كل منتصف ليل'], wages: ['Wages', 'الرواتب'], rent_upkeep: ['Rent & upkeep', 'الإيجار والصيانة'], total: ['Total', 'المجموع'],
  bank_tip: ['Your credit limit grows as you earn more. If your cash goes below -$500 the bank closes you down.', 'حد الائتمان يزيد كلما ربحت أكثر. إذا نزل رصيدك تحت -500$ يغلق البنك شركتك.'],

  // decor
  dec_plant: ['🪴 Plant', '🪴 نبتة'], dec_poster: ['🪧 Poster', '🪧 بوستر'], dec_bench: ['🪑 Bench', '🪑 مقعد'], dec_lamp: ['💡 Floor lamp', '💡 أباجورة'], dec_carpet: ['🟥 Carpet', '🟥 سجادة'],
  dec_ac: ['❄️ Air conditioner', '❄️ مكيف'], dec_fountain: ['⛲ Fountain', '⛲ نافورة'], buy_place: ['Buy & place — {p}', 'اشترِ وضَع — {p}'],
  decor_count: ['{n}/{m} items · +{b}% more customers come in', '{n}/{m} قطعة · +{b}% زبائن أكثر'], stop_removing: ['Stop removing', 'إيقاف الإزالة'], remove_mode: ['Remove items (50% refund)', 'إزالة قطع (استرداد 50%)'],
  place_hint: ['Click on the store floor to place the {d}. Press R to rotate, Esc to cancel.', 'اضغط على أرضية المحل لوضع {d}. اضغط R للتدوير وEsc للإلغاء.'],
  remove_hint: ['Click a decoration in the store to remove it. Esc to stop.', 'اضغط على قطعة ديكور في المحل لإزالتها. Esc للإيقاف.'],
  decor_tip: ['Decorate your store! Every item makes passers-by more likely to come in.', 'زيّن محلك! كل قطعة تزيد احتمال دخول المارة.'],

  // awards
  ach_unlocked: ['Achievement', 'إنجاز'], ach_count: ['{n}/{m} unlocked', 'تم فتح {n}/{m}'], days_n: ['{n} days', '{n} يوم'], leaderboard: ['Fastest to $100,000', 'الأسرع إلى 100,000$'],
  board_desc: ['Saved on this computer.', 'محفوظ على هذا الجهاز.'], board_empty: ['No wins yet — be the first!', 'لا انتصارات بعد — كن الأول!'], this_game: ['This game', 'هذه اللعبة'],
  total_sold: ['Total sold', 'إجمالي المبيعات'], best_day: ['Best day profit', 'أفضل ربح يومي'], installs: ['Installations', 'التركيبات'], perfect: ['perfect', 'مثالية'], contracts_done: ['Contracts done', 'العقود المنجزة'], refunds: ['Refunds', 'المرتجعات'],
  ach_first: ['First sale', 'أول بيعة'], ach_first_d: ['Sell your first shataf', 'بِع أول شطافة'], ach_s100: ['Shataf seller', 'بائع شطافات'], ach_s100_d: ['Sell 100 shatafat', 'بِع 100 شطافة'],
  ach_s1000: ['Mass production', 'إنتاج ضخم'], ach_s1000_d: ['Sell 1,000 shatafat', 'بِع 1000 شطافة'], ach_f2: ['Going chrome', 'عصر الكروم'], ach_f2_d: ['Buy Factory Two', 'اشترِ المصنع الثاني'],
  ach_gold: ['Golden touch', 'اللمسة الذهبية'], ach_gold_d: ['Unlock Gold Shatafat', 'افتح الشطافات الذهبية'], ach_f3: ['The future is smart', 'المستقبل ذكي'], ach_f3_d: ['Buy Factory Three', 'اشترِ المصنع الثالث'],
  ach_contract: ['Deal!', 'صفقة!'], ach_contract_d: ['Complete a contract', 'أنجز عقداً'], ach_contract5: ['Trusted supplier', 'مورّد موثوق'], ach_contract5_d: ['Complete 5 contracts', 'أنجز 5 عقود'],
  ach_install: ['Handyman', 'معلّم صنعة'], ach_install_d: ['Do 5 home installations', 'نفّذ 5 تركيبات منزلية'], ach_perfect: ['Not a drop', 'ولا نقطة'], ach_perfect_d: ['A perfect installation', 'تركيب مثالي'],
  ach_stars5: ['Five stars', 'خمس نجوم'], ach_stars5_d: ['Reach a 5-star reputation', 'حقق سمعة خمس نجوم'], ach_branch: ['Expansion', 'توسّع'], ach_branch_d: ['Open a branch', 'افتح فرعاً'],
  ach_allbranches: ['City-wide', 'في كل المدينة'], ach_allbranches_d: ['Open every branch', 'افتح كل الفروع'], ach_rival: ['Shataf King', 'ملك الشطافات'], ach_rival_d: ['Buy out the rival', 'اشترِ المنافس'],
  ach_decor: ['Interior designer', 'مصمم ديكور'], ach_decor_d: ['Place 5 decorations', 'ضع 5 قطع ديكور'], ach_debtfree: ['Debt-free', 'بلا ديون'], ach_debtfree_d: ['30 days in a row with no debt', '30 يوماً متتالياً بلا ديون'],
  ach_goal: ['Shataf Empire', 'إمبراطورية الشطافات'], ach_goal_d: ['Earn $100,000', 'اربح 100,000$'], ach_millionaire: ['Millionaire', 'مليونير'], ach_millionaire_d: ['Earn $1,000,000', 'اربح 1,000,000$'],

  // side panel
  accounts: ['📒 Accounts', '📒 الحسابات'], today: ['Today so far', 'اليوم حتى الآن'], store_sales: ['Store sales', 'مبيعات المحل'], contract_sales: ['Contracts', 'العقود'],
  materials: ['Raw materials', 'المواد الخام'], fuel: ['Fuel', 'الوقود'], at_midnight: ['At midnight: wages, rent, interest', 'عند منتصف الليل: رواتب وإيجار وفوائد'],
  today_stats: ['Sold {s} · defects {d} · lost customers {l}', 'مباع {s} · معيب {d} · زبائن ضائعون {l}'], yesterday: ['Yesterday (day {d})', 'أمس (اليوم {d})'],
  income: ['Income', 'الدخل'], costs: ['Costs', 'المصاريف'], profit: ['Profit', 'الربح'], goal_label: ['🏆 Goal: earn $100,000', '🏆 الهدف: اربح 100,000$'],
  goal_txt: ['{e} so far ({p}%)', '{e} حتى الآن ({p}%)'], log_title: ['📜 Log', '📜 السجل'],
  win_title: ['🏆 Shataf Empire!', '🏆 إمبراطورية الشطافات!'], win_text: ['You earned $100,000 in {d} days! Your time is on the leaderboard.', 'ربحت 100,000$ في {d} يوم! وقتك مسجل في لوحة الشرف.'],
  keep_playing: ['Keep playing', 'تابع اللعب'], over_title: ['🏦 Bankrupt', '🏦 إفلاس'], over_text: ['The bank closed your business after your debt went past $500.', 'أغلق البنك شركتك بعد أن تجاوز دينك 500$.'],
  start_again: ['Start again', 'ابدأ من جديد'], loading: ['Loading the 3D engine…', 'جاري تحميل محرك ثلاثي الأبعاد…'],
  confirm_new: ['Start a new game? Your progress will be lost.', 'بدء لعبة جديدة؟ سيضيع تقدمك.'],

  // events
  ev_plastic: ['Plastic shortage! Basic shataf materials cost double for 2 days.', 'نقص في البلاستيك! تكلفة مواد الشطافة العادية مضاعفة لمدة يومين.'], ev_plastic_icon: ['🧪', '🧪'], ev_plastic_short: ['Plastic shortage', 'نقص بلاستيك'],
  ev_brass: ['Brass prices spike! Chrome & gold materials +50% for 2 days.', 'ارتفاع أسعار النحاس! مواد الكروم والذهب +50% لمدة يومين.'], ev_brass_icon: ['📈', '📈'], ev_brass_short: ['Brass spike', 'غلاء النحاس'],
  ev_heatwave: ['Heatwave! More people are out shopping today.', 'موجة حر! ناس أكثر في السوق اليوم.'], ev_heatwave_icon: ['🔥', '🔥'], ev_heatwave_short: ['Heatwave', 'موجة حر'],
  ev_viral: ['Your store went viral on TikTok! Reputation up and more visitors.', 'محلك انتشر على تيك توك! سمعة أعلى وزوار أكثر.'], ev_viral_icon: ['📱', '📱'], ev_viral_short: ['Viral!', 'ترند!'],
  ev_eid: ['Eid shopping rush! Lots of shoppers and plumbers for 3 days.', 'زحمة العيد! زبائن وسباكين كثير لمدة 3 أيام.'], ev_eid_icon: ['🌙', '🌙'], ev_eid_short: ['Eid rush', 'زحمة العيد'],
  ev_power: ['Power cut scheduled today from 10:00 to 15:00 — factories will stop.', 'انقطاع كهرباء اليوم من 10:00 حتى 15:00 — المصانع ستتوقف.'], ev_power_icon: ['⚡', '⚡'], ev_power_short: ['Power cut 10–15', 'قطع كهرباء 10–15'],
  ev_rain: ['Rainy day — fewer shoppers, and they hurry.', 'يوم ممطر — زبائن أقل ومستعجلين.'], ev_rain_icon: ['🌧️', '🌧️'], ev_rain_short: ['Rain', 'مطر'],
  ev_sand: ['Sandstorm! Very few shoppers, and the vans drive slowly.', 'عاصفة رملية! زبائن قليلون جداً والشاحنات بطيئة.'], ev_sand_icon: ['🌪️', '🌪️'], ev_sand_short: ['Sandstorm', 'عاصفة رملية'],
  ev_inspection_fail: ['Safety inspection: too many defects! Fined $150.', 'تفتيش السلامة: عيوب كثيرة! غرامة 150$.'], ev_inspection_pass: ['Safety inspection passed with flying colors. Reputation up!', 'نجحت في تفتيش السلامة بامتياز. السمعة ارتفعت!'],

  // log
  log_welcome: ['Welcome! Make shatafat, deliver them, sell them — and build an empire. Wages and rent are paid at midnight.', 'أهلاً! اصنع الشطافات ووصّلها وبِعها — وابنِ إمبراطوريتك. الرواتب والإيجار تُدفع عند منتصف الليل.'],
  log_badreview: ['An angry customer with a broken shataf left a 1-star review!', 'زبون غاضب بشطافة مكسورة ترك تقييم نجمة وحدة!'], log_gaveup: ['A customer gave up waiting. Hire a cashier!', 'زبون مل من الانتظار. وظّف كاشير!'],
  log_contract_acc: ['Contract accepted: {n} × {p} for {c}.', 'تم قبول العقد: {n} × {p} لـ {c}.'], log_contract_done: ['Contract for {c} complete! Bonus {b}.', 'اكتمل عقد {c}! مكافأة {b}.'],
  log_contract_fail: ['Missed the deadline for {c}. Penalty {p}.', 'فاتك موعد عقد {c}. غرامة {p}.'], log_new_offer: ['📄 New contract offer — see the Deals tab.', '📄 عرض عقد جديد — شوف تبويب الصفقات.'],
  log_new_job: ['🔧 {c} wants a shataf installed — see the Deals tab.', '🔧 {c} بدّه تركيب شطافة — شوف تبويب الصفقات.'], log_job_done: ['Installed at {c}\'s home: earned {p} ({s}/4).', 'تم التركيب عند {c}: ربحت {p} ({s}/4).'],
  log_borrow: ['Borrowed {a} from the bank.', 'استلفت {a} من البنك.'], log_repay: ['Repaid {a} to the bank.', 'سددت {a} للبنك.'], log_branch: ['New branch opened in {b}!', 'تم افتتاح فرع جديد في {b}!'],
  log_truck: ['Bought a supply truck.', 'اشتريت شاحنة توزيع.'], log_no_trucks: ['Your branches have no supply trucks — buy one in the City tab!', 'فروعك بدون شاحنات توزيع — اشترِ واحدة من تبويب المدينة!'],
  log_branch_sales: ['Branches sold {n} shatafat for {r}.', 'الفروع باعت {n} شطافة بـ {r}.'], log_counterad: ['Your counter-advertising hit the rival hard.', 'حملتك المضادة أضعفت المنافس.'],
  log_buyout: ['You bought out the rival! You are the Shataf King.', 'اشتريت المنافس! أنت ملك الشطافات.'], log_strike: ['Workers at {f} are on strike tomorrow!', 'عمال {f} مضربون غداً!'], log_strike_end: ['The strike at {f} is over.', 'انتهى الإضراب في {f}.'],
  log_day_closed: ['📒 Day {d} closed: income {s}, profit {p}.', '📒 انتهى اليوم {d}: الدخل {s}، الربح {p}.'], log_rival_open: ['A rival shataf shop just opened down the street!', 'افتتح محل شطافات منافس في آخر الشارع!'],
  log_debt: ['⚠️ You are in debt! Past -$500 the bank will close you down.', '⚠️ أنت مديون! تحت -500$ سيغلق البنك شركتك.'], log_matched: ['Price war! You undercut the rival.', 'حرب أسعار! كسرت أسعار المنافس.'],
  log_hired: ['Hired {n} at {f}.', 'تم توظيف {n} في {f}.'], log_fired: ['Let {n} go. The others are a bit worried.', 'تم الاستغناء عن {n}. الباقون قلقون قليلاً.'], log_bonus: ['Bonus paid at {f}. Everyone is happy!', 'تم دفع مكافأة في {f}. الكل مبسوط!'],
  log_raise: ['Raised wages at {f}.', 'تمت زيادة الرواتب في {f}.'], log_machine: ['{f} machines upgraded to level {l}.', 'تم تطوير آلات {f} إلى المستوى {l}.'], log_night: ['{f} now runs a night shift.', '{f} يعمل الآن بوردية ليلية.'],
  log_bought: ['You bought {f}!', 'اشتريت {f}!'], log_upgrade: ['Bought {u} (level {l}).', 'اشتريت {u} (المستوى {l}).'],
};
function t(key, vars = {}){
  const e = STR[key];
  let s = e ? (typeof S !== 'undefined' && S.lang === 'ar' ? e[1] : e[0]) : key;
  return s.replace(/\{(\w+)\}/g, (_, n) => vars[n] !== undefined ? vars[n] : '');
}
