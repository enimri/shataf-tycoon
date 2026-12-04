'use strict';
// Strings for extra systems 4 — [English, Arabic]
Object.assign(STR, {
  tab_stats: ['Stats', 'الإحصائيات'], next: ['Next', 'التالي'], skip: ['Skip', 'تخطي'], none: ['none', 'لا يوجد'], late: ['late', 'متأخر'],
  // 1. haggling
  haggle_q: ['A customer wants a deal on {p} ({x})', 'زبون بده يفاصل على {p} ({x})'], free_hose: ['Free hose', 'خرطوم ببلاش'], firm_no: ['Firm no', 'لا نهائياً'],
  th_haggle: ['Can you do a better price?', 'في مجال تنزّل السعر؟'], th_deal: ['Deal! 🤝', 'اتفقنا! 🤝'], th_nodeal: ['Forget it then.', 'خلص انسى.'],
  // 2. layout
  layout: ['Shelf layout', 'ترتيب الرفوف'], layout_d: ['Move shelves with ◀ ▶ ({p} each). The shelf nearest the door sells best — customers grab on impulse.', 'حرّك الرفوف بـ ◀ ▶ ({p} للحركة). الرف الأقرب للباب ببيع أكثر — الزباين بشتروا على الماشي.'],
  door: ['Door', 'الباب'], log_layout: ['Shelves rearranged.', 'تم ترتيب الرفوف.'],
  // 3. repairs
  repairs: ['Repair service', 'خدمة التصليح'], repairs_d: ['Customers bring broken shatafs. Fix them yourself for full pay, or quick-fix for half.', 'الزباين بجيبوا شطافات خربانة. صلّحها بنفسك بالأجرة كاملة، أو تصليح سريع بالنص.'],
  no_repairs: ['No repairs waiting.', 'ما في تصليحات.'], fix_it: ['Fix it', 'صلّحه'], quick_fix: ['Quick fix {p}', 'تصليح سريع {p}'],
  log_repair_in: ['Someone brought a broken {p} to fix!', 'حدا جاب {p} خربان للتصليح!'],
  repair_game: ['Find the leak!', 'لاقي التسريب!'], repair_help: ['Click the dripping joint 3 times to tighten it. Wrong joints cost 2 seconds.', 'اضغط على الوصلة اللي بتنقط 3 مرات لتشدها. الوصلة الغلط بتخسرك ثانيتين.'],
  repair_ok: ['Fixed! The customer paid {p}.', 'انصلح! الزبون دفع {p}.'], repair_fail: ['Time\'s up — the customer left unhappy.', 'خلص الوقت — الزبون طلع زعلان.'],
  // 4. trade-ins
  tradein: ['Trade-in program', 'برنامج الاستبدال'], tradein_d: ['Customers can swap their old shataf for $2 off. Old ones become scrap.', 'الزبون بقدر يبدل شطافه القديم بخصم 2$. القديم بصير خردة.'],
  th_tradein: ['Here\'s my old one!', 'هاي القديمة تبعتي!'], scrap: ['Scrap', 'خردة'], sell_scrap: ['Sell for {p}', 'بيع بـ {p}'],
  buy_recycler: ['Build recycler {p}', 'ابني مصنع تدوير {p}'], recycler_on: ['Recycler: 10 scrap/day → 15% cheaper materials', 'التدوير: 10 خردة/يوم ← مواد أرخص 15%'],
  log_scrap: ['Sold {n} scrap for {p}.', 'بعت {n} خردة بـ {p}.'], log_recycler: ['Recycling plant built!', 'انبنى مصنع التدوير!'],
  // 5. night shop
  night_shop: ['Night shop', 'محل ليلي'], night_d: ['Stay open all night (+{w}/day). Night customers pay more, but thieves love the dark — a night guard costs {g}/day.', 'افتح طول الليل (+{w}/يوم). زباين الليل بدفعوا أكثر، بس الحرامية بحبوا العتمة — حارس ليلي {g}/يوم.'],
  night_guard: ['Night guard', 'حارس ليلي'], open_24h: ['OPEN 24H', 'مفتوح 24 ساعة'], night_open: ['Open (night)', 'مفتوح (ليلاً)'],
  // 7. materials
  materials: ['Materials', 'المواد'], materials_d: ['Choose the material grade for each product.', 'اختار نوع المادة لكل منتج.'],
  gr_eco: ['Eco plastic', 'بلاستيك اقتصادي'], gr_eco_d: ['cheap but breaks more', 'رخيص بس بخرب أكثر'], gr_std: ['Standard', 'عادي'], gr_std_d: ['balanced', 'متوازن'],
  gr_brass: ['Brass', 'نحاس'], gr_brass_d: ['pricier, lasts longer, customers like it', 'أغلى، بعيش أكثر، الزباين بحبوه'], gr_steel: ['Stainless steel', 'ستانلس ستيل'], gr_steel_d: ['premium: almost never breaks', 'فاخر: نادراً ما بخرب'],
  breaks: ['breaks', 'الأعطال'], appeal: ['appeal', 'الجاذبية'],
  // 8. patents
  patents: ['Patents', 'براءات الاختراع'], patents_d: ['Protect your designs. A patent makes winning in court much easier.', 'احمِ تصاميمك. البراءة بتسهّل الربح بالمحكمة كثير.'], patented: ['patented', 'محمي'],
  log_patent: ['{p} is now patented.', '{p} صار محمي ببراءة.'], log_copied_k: ['CopyCat copied your {p}!', 'كوبي كات قلّد {p} تبعك!'],
  case_title: ['CopyCat copied your {p}', 'كوبي كات قلّد {p}'], case_patent: ['You hold the patent — strong case.', 'معك البراءة — قضيتك قوية.'], case_nopatent: ['No patent… hard to win.', 'ما في براءة… صعب تربح.'],
  case_won: ['You won the case!', 'ربحت القضية!'], case_lost: ['You lost the case.', 'خسرت القضية.'], go_court: ['Sue them', 'ارفع قضية'],
  courtroom: ['Courtroom', 'قاعة المحكمة'], court_intro: ['Shataf Tycoon vs. CopyCat: who designed the {p} first?', 'شطاف تايكون ضد كوبي كات: مين صمّم {p} أول؟'],
  pick_lawyer: ['Pick your lawyer', 'اختار محاميك'], lawyer_cheap: ['Cousin Ziad', 'ابن عمك زياد'], lawyer_top: ['Top law firm', 'مكتب محاماة كبير'],
  pick_evidence: ['Pick your evidence', 'اختار دليلك'], ev_receipts: ['🧾 Sales receipts', '🧾 فواتير المبيعات'], ev_receipts_d: ['safe, small boost', 'آمن، دفعة صغيرة'],
  ev_drawings: ['📐 Design drawings', '📐 رسومات التصميم'], ev_drawings_d: ['strong if patented', 'قوي إذا معك براءة'], ev_witness: ['🧔 A witness', '🧔 شاهد'], ev_witness_d: ['risky: could help or hurt', 'مخاطرة: بفيد أو بضر'],
  start_trial: ['Start the trial', 'ابدأ المحاكمة'], verdict: ['The verdict', 'الحكم'], verdict_won: ['CopyCat must pay you {p} and loses customers.', 'كوبي كات لازم يدفعلك {p} وبخسر زباين.'], verdict_lost: ['The judge sided with CopyCat. Better luck next time.', 'القاضي وقف مع كوبي كات. حظ أوفر المرة الجاي.'],
  log_case_won: ['Won the lawsuit: +{p}', 'ربحت القضية: +{p}'], log_case_lost: ['Lost the lawsuit ({p} in fees).', 'خسرت القضية ({p} أتعاب).'],
  // 9. unions
  union_title: ['The workers at {f} formed a union!', 'عمال {f} عملوا نقابة!'], union_d_raise: ['They demand a pay raise.', 'بطالبوا بزيادة رواتب.'], union_d_room: ['They demand a proper break room.', 'بطالبوا بغرفة استراحة محترمة.'],
  union_raise: ['Give a raise', 'أعطِ زيادة'], union_room: ['Build break room {p}', 'ابني غرفة استراحة {p}'], union_refuse: ['Refuse', 'ارفض'], breakrooms: ['Break rooms', 'غرف الاستراحة'],
  log_union: ['Workers at {f} formed a union and have demands!', 'عمال {f} عملوا نقابة وعندهم مطالب!'], log_union_raise: ['{f}: raise agreed. Workers are happy.', '{f}: وافقت على الزيادة. العمال مبسوطين.'],
  log_union_room: ['{f}: new break room built.', '{f}: انبنت غرفة استراحة.'], log_union_refuse: ['{f}: you refused — the workers walk out!', '{f}: رفضت — العمال أضربوا!'],
  // 10. Eid rush
  eid_rush: ['Eid rush!', 'زحمة العيد!'], rush_d: ['Huge crowds! Hire a temporary cashier to keep the queue moving.', 'زحمة كبيرة! شغّل كاشير مؤقت عشان الدور يمشي.'],
  temp_cashier: ['Temp cashier today {p}', 'كاشير مؤقت اليوم {p}'], temp_hired: ['Temp cashier working', 'الكاشير المؤقت شغّال'], eid_mubarak: ['EID MUBARAK', 'عيد مبارك'],
  log_rush: ['Eid al-Adha is coming — expect huge crowds for 2 days!', 'عيد الأضحى جاي — زحمة كبيرة ليومين!'],
  // 11. council
  council: ['City council', 'مجلس البلدية'], council_d: ['Elections every 14 days. The winning policy changes the rules for everyone.', 'انتخابات كل 14 يوم. السياسة الفائزة بتغير القوانين للكل.'],
  current_policy: ['Current policy', 'السياسة الحالية'], election_on: ['Election on day {d}!', 'الانتخابات يوم {d}!'], next_election: ['Next election campaign starts before day {d}.', 'حملة الانتخابات الجاية قبل يوم {d}.'],
  odds: ['Chance', 'الفرصة'], sponsor: ['Sponsor {p}', 'ادعم {p}'], log_election: ['Election result: {p} wins!', 'نتيجة الانتخابات: {p} فازت!'],
  pol_tax: ['Business tax', 'ضريبة تجارية'], pol_tax_d: ['5% of daily sales', '5% من المبيعات اليومية'], pol_rentcap: ['Rent cap', 'سقف الإيجارات'], pol_rentcap_d: ['rent & upkeep −20%', 'الإيجار والصيانة −20%'],
  pol_parking: ['Parking ban', 'منع الوقوف'], pol_parking_d: ['−8% customers', '−8% زباين'], pol_tourism: ['Tourism boost', 'تنشيط السياحة'], pol_tourism_d: ['+15% people on the street', '+15% ناس بالشارع'],
  pol_smallbiz: ['Small business aid', 'دعم المشاريع الصغيرة'], pol_smallbiz_d: ['materials −10%', 'المواد −10%'],
  // 12. disasters
  dis_quake: ['Earthquake damage', 'أضرار زلزال'], dis_quake_icon: ['🏚️', '🏚️'], dis_flood: ['Flood', 'فيضان'], dis_flood_icon: ['🌊', '🌊'], dis_blackout: ['Blackout', 'انقطاع كهرباء'], dis_blackout_icon: ['🔌', '🔌'],
  log_dis_quake: ['An earthquake cracked your store! Customers are nervous (−30%).', 'زلزال شقق المحل! الزباين خايفين (−30%).'], log_dis_flood: ['A flood soaked the store — 30% of shelf stock ruined!', 'فيضان غرّق المحل — 30% من البضاعة راحت!'],
  log_dis_blackout: ['City-wide blackout: factories stop unless you have a generator!', 'انقطاع كهرباء بكل المدينة: المصانع بتوقف إلا إذا عندك مولد!'],
  quake_d: ['Cracked walls scare customers away until repaired.', 'الحيطان المشققة بتخوّف الزباين لحتى تتصلح.'], repair_for: ['Repair {p}', 'صلّح {p}'], log_quake_fixed: ['Store repaired after the earthquake.', 'انصلح المحل بعد الزلزال.'],
  generator: ['Backup generator', 'مولد احتياطي'], generator_d: ['Keeps factories running at 80% during blackouts.', 'بخلي المصانع تشتغل 80% وقت انقطاع الكهرباء.'],
  // 13. delivery app
  delivery_app: ['Delivery app', 'تطبيق التوصيل'], app_d: ['Online orders, delivered by motorbike couriers ({w}/day each). Late deliveries hurt your rating.', 'طلبات أونلاين، بتوصلها موتورات ({w}/يوم لكل واحد). التأخير بنزّل تقييمك.'],
  hire_courier: ['+Courier ({n}) {p}', '+موصّل ({n}) {p}'],
  // 14. Dubai
  dubai: ['Dubai store', 'محل دبي'], dubai_d: ['Open a flagship store in Dubai: rich customers, higher prices. Rent {r}/day.', 'افتح فرع رئيسي بدبي: زباين أغنياء، أسعار أعلى. إيجار {r}/يوم.'],
  dubai_d2: ['Air-ship stock from your factories ($150 per shipment). Sells every day.', 'اشحن بضاعة جوي من مصانعك (150$ للشحنة). ببيع كل يوم.'], price_level: ['Price level', 'مستوى السعر'],
  dubai_yday: ['Yesterday: {p} · total sold {n}', 'مبارح: {p} · مجموع المبيع {n}'], dubai_rent: ['FOR RENT · للإيجار', 'FOR RENT · للإيجار'], log_dubai: ['Your Dubai store is open!', 'محلك بدبي افتتح!'],
  // 15. mascot
  mascot: ['Shataf mascot', 'تميمة الشطاف'], mascot_d: ['A guy in a giant shataf costume dances outside: +6% customers ({w}/day). Careful on hot afternoons!', 'شب لابس بدلة شطاف عملاقة برقص برا: +6% زباين ({w}/يوم). انتبه بعد الظهر بالحر!'],
  mascot_sign: ['COME IN!', 'تفضلوا!'], mascot_down: ['fainted from the heat', 'أغمي عليه من الحر'], dancing: ['dancing', 'برقص'], log_mascot_faint: ['The mascot fainted from the heat!', 'التميمة أغمي عليها من الحر!'],
  // 16/17. stats & replay
  chart_income: ['Daily income', 'الدخل اليومي'], chart_profit: ['Daily profit', 'الربح اليومي'], chart_rep: ['Reputation', 'السمعة'], chart_hours: ['Sales by hour (today)', 'المبيعات حسب الساعة (اليوم)'],
  chart_hours_d: ['Find your busiest hours to plan staff and stock.', 'اعرف أكثر الساعات زحمة عشان ترتب الموظفين والبضاعة.'], need_days: ['Play 2+ days to see a chart.', 'العب يومين أو أكثر لتشوف الرسم.'],
  summary_30: ['Last 30 days', 'آخر 30 يوم'], lost_customers: ['Lost customers', 'زباين ضايعين'],
  replay: ['Day replay', 'إعادة اليوم'], replay_d: ['Watch day {d} again as a timelapse ({n} highlights).', 'شوف يوم {d} مرة ثانية بسرعة ({n} لقطات).'], watch_replay: ['Watch replay', 'شوف الإعادة'],
  replay_none: ['Finish a day to unlock its replay.', 'خلّص يوم لتفتح إعادته.'], replay_title: ['Day {d} replay', 'إعادة يوم {d}'],
  hl_first: ['First sale of the day ({p})', 'أول بيعة باليوم ({p})'], hl_big: ['Biggest sale: {p}', 'أكبر بيعة: {p}'], hl_repair: ['Repair job done (+{p})', 'تصليح خلص (+{p})'],
  hl_flood: ['Flood ruined {n} items', 'الفيضان خرّب {n} قطعة'], hl_case_won: ['Won in court (+{p})', 'ربحت بالمحكمة (+{p})'], hl_mascot: ['Mascot fainted!', 'التميمة أغمي عليها!'],
  // 18. tutorial
  tutorial: ['Tutorial', 'الشرح'], skip_tut: ['Skip tutorial', 'تخطي الشرح'], restart_tut: ['Restart tutorial', 'أعد الشرح'],
  tut_welcome: ['Welcome, shataf boss! 🚿', 'أهلاً يا معلم الشطافات! 🚿'], tut_welcome_d: ['You own a tiny bathroom shop and a factory. Let\'s learn the basics in a minute.', 'عندك محل أدوات صحية صغير ومصنع. خلينا نتعلم الأساسيات بدقيقة.'],
  tut_speed: ['Start the clock', 'شغّل الوقت'], tut_speed_d: ['Press 1× (top right) so time moves.', 'اضغط 1× (فوق) عشان الوقت يمشي.'],
  tut_store: ['Open the Store tab', 'افتح تبويب المحل'], tut_store_d: ['Click 🏪 Store in the tabs below.', 'اضغط 🏪 المحل بالتبويبات تحت.'],
  tut_price: ['Set a price', 'حط سعر'], tut_price_d: ['Use + / − on a product. Cheaper sells more, pricier earns more per sale.', 'استعمل + / − على منتج. الأرخص ببيع أكثر، الأغلى بربح أكثر بالقطعة.'],
  tut_serve: ['Serve a customer', 'خدّم زبون'], tut_serve_d: ['After 8:00 customers come in. Click the counter (or the serve button) to sell.', 'بعد الساعة 8 بيجوا الزباين. اضغط على الكاونتر (أو زر الخدمة) لتبيع.'],
  tut_factory: ['Check your factory', 'شوف مصنعك'], tut_factory_d: ['Open 🏭 Factories: workers make shatafs, vans bring them to the store.', 'افتح 🏭 المصانع: العمال بصنعوا شطافات، والفانات بتجيبها للمحل.'],
  tut_goals: ['Your goals', 'أهدافك'], tut_goals_d: ['Open 🎯 Goals for daily challenges and play modes.', 'افتح 🎯 الأهداف للتحديات اليومية وأنماط اللعب.'],
  tut_done: ['You\'re ready! 🎉', 'جاهز! 🎉'], tut_done_d: ['Grow from a tiny shop to a shataf empire. Press ? for shortcuts.', 'كبّر من محل صغير لإمبراطورية شطافات. اضغط ? للاختصارات.'],
  // 19. voices
  vo_thanks: ['Thank you!', 'يسلموا!'], vo_pricey: ['Too expensive!', 'غالي كثير!'], vo_ripoff: ['What a rip-off!', 'هاي سرقة!'], vo_slow: ['Too slow, I\'m leaving.', 'بطيئين، أنا طالع.'],
  vo_haggle: ['How much? Can you do better?', 'قديش؟ في مجال تنزّل؟'], vo_deal: ['Deal!', 'اتفقنا!'], vo_oos: ['Sold out? Seriously?', 'خلصان؟ بجد؟'],
  // 20. settings
  settings: ['Settings', 'الإعدادات'], shortcuts: ['Keyboard shortcuts', 'اختصارات الكيبورد'],
  set_big: ['Large text', 'خط كبير'], set_big_d: ['easier to read', 'أسهل للقراءة'], set_cb: ['Colour-blind mode', 'وضع عمى الألوان'], set_cb_d: ['blue/orange instead of green/red', 'أزرق/برتقالي بدل أخضر/أحمر'],
  set_voices: ['Customer voices', 'أصوات الزباين'], set_voices_d: ['spoken lines (uses your browser\'s voices)', 'جمل منطوقة (من أصوات المتصفح)'],
  key_tabs: ['switch tabs', 'تبديل التبويبات'], key_pause: ['pause / resume', 'إيقاف / متابعة'], key_close: ['close window', 'إغلاق النافذة'],
});
