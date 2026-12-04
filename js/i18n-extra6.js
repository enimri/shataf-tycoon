'use strict';
// Round 7 strings: [English, Arabic]
Object.assign(STR, {
  tab_counter: ['Counter', 'الكاونتر'], build: ['Build', 'ابني'], goal: ['goal', 'الهدف'], tab_events: ['Events', 'الفعاليات'],
  from_grandpa: ['Grandpa', 'جدّو'], from_port: ['Port authority', 'إدارة الميناء'], from_hr: ['HR', 'شؤون الموظفين'], from_oly: ['Olympics committee', 'اللجنة الأولمبية'], from_gov: ['Government', 'الحكومة'], from_kids: ['Party booking', 'حجز حفلة'],
  chip_ship: ['Cruise ship in port', 'سفينة سياحية بالميناء'], chip_cup: ['Tournament', 'البطولة'], chip_oly: ['Olympics', 'الأولمبياد'], chip_metro: ['Metro works', 'أشغال المترو'], chip_pigeons: ['Pigeons!', 'حمام!'], chip_memory: ['Grandpa has a story', 'جدّو عنده قصة'],
  in_stock_n: ['{n} in stock', '{n} بالمخزن'], day_short: ['day', 'يوم'], due_day: ['due day {d}', 'موعده يوم {d}'], discount: ['Discount', 'خصم'],
  choose: ['Choose', 'اختار'], deliver: ['Deliver', 'سلّم'], clean: ['Clean', 'نظّف'], bid: ['Bid', 'قدّم'], spray: ['Spray', 'رشّ'], copy: ['Copy', 'نسخ'], share: ['Share', 'شارك'],

  // 4. accessories
  acc_title: ['Accessories at the counter', 'إكسسوارات عالكاونتر'], acc_d: ['Small add-ons your cashier offers with every sale. Cheap to stock, nice margin.', 'إضافات صغيرة بيعرضها الكاشير مع كل بيعة. رخيصة وربحها حلو.'],
  acc_filter: ['Water filter', 'فلتر مي'], acc_holder: ['Hose holder', 'حامل خرطوم'], acc_hook: ['Wall hook', 'علّاقة حيط'],
  upsell: ['Upsell skill', 'مهارة البيع الإضافي'], upsell_d: ['base chance {p}% per item', 'فرصة أساسية {p}% لكل قطعة'], train: ['Train lvl {l}', 'درّب مستوى {l}'],
  acc_sold: ['Accessories sold: {n}', 'إكسسوارات مبيوعة: {n}'], log_upsell: ['Cashier upsell training level {l}!', 'تدريب البيع الإضافي مستوى {l}!'],
  // 14. bundles
  bundle_title: ['Combo bundle', 'عرض كومبو'], bundle_d: ['Pick a shataf and accessories to sell together at a discount. Combo buyers grab the add-ons far more often.', 'اختار شطاف وإكسسوارات تنباع مع بعض بخصم. زباين الكومبو بياخدوا الإضافات أكثر بكثير.'],
  bundle_sold: ['Full combos sold: {n}', 'كومبو كامل مبيوع: {n}'],
  // 13. gift wrap
  wrap_title: ['Gift wrapping', 'تغليف هدايا'], wrap_d: ['Wrap shatafs as wedding and Eid gifts. Buy paper rolls, set the price.', 'غلّف الشطافات كهدايا أعراس وعيد. اشتري لفّات ورق وحدد السعر.'],
  wrap_price: ['Wrapping', 'تغليف'], wrap_done: ['{n} gifts wrapped', '{n} هدية مغلّفة'], wrap_eid: ['Eid: everyone wants gift wrap!', 'العيد: الكل بدو تغليف!'],
  // 5. trade-in
  trade_title: ['Trade-in programme', 'برنامج الاستبدال'], tradein_d: ['Customers hand in their old shataf for a discount. More people come in, and you collect scrap metal to sell.', 'الزباين بيجيبوا شطافهم القديم مقابل خصم. بيجي ناس أكثر وبتجمع خردة تبيعها.'],
  trade_disc: ['Trade-in discount', 'خصم الاستبدال'], scrap_n: ['Scrap: {n} old shatafs', 'خردة: {n} شطاف قديم'], sell_scrap6: ['Sell scrap {p}', 'بيع الخردة {p}'], tradein_sign: ['TRADE-IN', 'استبدال'],
  log_scrap6: ['Sold {n} pieces of scrap for {p}.', 'بعت {n} قطعة خردة بـ {p}.'], nw_trade: ['{n} old shatafs recycled by the trade-in programme!', '{n} شطاف قديم انعاد تدويرهم ببرنامج الاستبدال!'],
  // 12. pre-orders
  pre_title: ['Pre-orders', 'طلبات مسبقة'], pre_d: ['Out of stock? Customers pay a 30% deposit and pick it up within 3 days. Miss it and you refund them.', 'خالص من المخزن؟ الزبون بيدفع عربون 30% وبيستلم خلال 3 أيام. إذا تأخرت بترجعله.'],
  pre_stats: ['{a} picked up · {b} missed', '{a} استلموا · {b} فاتوا'], pre_none: ['No pre-orders waiting.', 'ما في طلبات مسبقة.'], th_preorder: ['I\'ll pre-order!', 'رح أحجز مسبقاً!'],
  log_pre_done: ['Pre-order picked up: {p} (+{m})', 'طلب مسبق انستلم: {p} (+{m})'], log_pre_fail: ['A pre-order for {p} expired — deposit refunded.', 'طلب مسبق لـ {p} انتهى — رجّعنا العربون.'],
  // 7. ship & souvenirs
  souv_title: ['Souvenirs', 'تذكارات'], souv_d: ['Golden shataf keychains. Tourists from cruise ships love them.', 'ميداليات شطاف ذهبية. سياح السفن بيحبوها.'], souv_item: ['Keychain', 'ميدالية'], souv_sold: ['{n} sold', '{n} انباعت'],
  ship_title: ['Cruise ships', 'السفن السياحية'], ship_d: ['Every week or two a cruise ship docks for a day. The street fills with tourists who buy souvenirs.', 'كل أسبوع أو أسبوعين بترسى سفينة سياحية ليوم. الشارع بيتعبى سياح بيشتروا تذكارات.'],
  ship_here: ['A cruise ship is in port today!', 'في سفينة سياحية بالميناء اليوم!'], ship_soon: ['Ship on the horizon…', 'سفينة بالأفق…'], ship_next: ['Next ship around day {d}', 'السفينة الجاية حوالي يوم {d}'], ship_visits: ['{n} ship visits so far', '{n} زيارة سفن لهلأ'],
  port_sign: ['PORT · الميناء', 'الميناء · PORT'], pt_ship: ['A cruise ship arrives in two days. Stock up on souvenirs!', 'سفينة سياحية جاية بعد يومين. عبّي تذكارات!'],
  log_ship: ['The cruise ship has docked — tourists everywhere!', 'السفينة رست — سياح بكل مكان!'], nw_ship: ['Cruise ship "Shataf Star" docks with 2,000 tourists', 'سفينة "نجمة الشطاف" ترسو ومعها 2000 سائح'], nw_ship_soon: ['Cruise ship expected in port this week', 'سفينة سياحية متوقعة بالميناء هالأسبوع'],
  // 8. football
  cup_title: ['City football tournament', 'بطولة كرة القدم'], cup_d: ['Every few weeks the city goes football crazy. Back a team, sell fan-edition shatafs and sponsor them for glory.', 'كل كم أسبوع المدينة بتجنّ بالكورة. شجّع فريق، بيع شطافات المشجعين وارعاه للمجد.'],
  cup_on: ['The tournament is on! Round {d} of 4.', 'البطولة شغّالة! الجولة {d} من 4.'], cup_pick: ['Pick a team to back:', 'اختار فريق تشجعه:'], cup_first: ['First match at 9:00 tomorrow.', 'أول مباراة الساعة 9 بكرا.'],
  cup_next: ['Next tournament around day {d}', 'البطولة الجاية حوالي يوم {d}'], cup_group: ['Group', 'المجموعات'], cup_semi: ['Semi-final', 'نصف النهائي'], cup_final: ['Final', 'النهائي'],
  team_falcons: ['Falcons', 'الصقور'], team_camels: ['Camels', 'الجمال'], team_lions: ['Lions', 'الأسود'], team_sharks: ['Sharks', 'القروش'],
  sponsor_btn: ['Sponsor', 'ارعى'], sponsored: ['Sponsored', 'برعايتك'], fan_stock: ['Fan shatafs: {n}', 'شطافات المشجعين: {n}'], cup_banner: ['TOURNAMENT · البطولة', 'البطولة · TOURNAMENT'],
  log_sponsor: ['Your shop now sponsors the {t}!', 'محلك صار راعي {t}!'], log_cup_start: ['Football tournament starts! Pick a team in Events.', 'بدأت بطولة الكورة! اختار فريق بالفعاليات.'], nw_cup_start: ['Football fever: the city tournament kicks off', 'حمّى الكورة: انطلاق بطولة المدينة'],
  nw_cup_win: ['{t} win their {s} match!', '{t} فازوا بمباراة {s}!'], nw_cup_out: ['Heartbreak: the {t} are knocked out', 'حسرة: {t} طلعوا من البطولة'], nw_cup_won: ['CHAMPIONS! The {t} win the cup!', 'أبطال! {t} فازوا بالكأس!'],
  log_cup_won: ['Your team won the tournament!', 'فريقك ربح البطولة!'], log_cup_over: ['The tournament is over.', 'خلصت البطولة.'], log_fan_left: ['{n} unsold fan shatafs went to the charity shop.', '{n} شطاف مشجعين ما انباعوا راحوا للجمعية الخيرية.'],
  // 9. employee of the month
  eotm_title: ['Employee of the month', 'موظف الشهر'], eotm_pick: ['Pick this month\'s winner — their photo goes on the shop front and everyone gets a mood boost.', 'اختار فايز هالشهر — صورته بتنحط على واجهة المحل والكل بينبسط.'],
  eotm_d: ['Next vote on day {d}.', 'التصويت الجاي يوم {d}.'], eotm_last: ['Last winner: {n} (day {d})', 'آخر فايز: {n} (يوم {d})'], eotm_short: ['EMPLOYEE OF THE MONTH', 'موظف الشهر'],
  hr_eotm: ['Time to pick the employee of the month! Open Events.', 'وقت نختار موظف الشهر! افتح الفعاليات.'], log_eotm: ['{n} is employee of the month! 🏅', '{n} موظف الشهر! 🏅'],
  // 10. grandpa
  mem_title: ['Grandpa\'s memories', 'ذكريات جدّو'], mem_d: ['The old founder remembers how it all began. Reach milestones to unlock his stories.', 'المؤسس الكبير بيتذكر كيف بلّش كل شي. حقق إنجازات لتفتح قصصه.'],
  mem_new: ['New!', 'جديد!'], mem_toast: ['Grandpa has a memory to share — tap the 👴 chip!', 'جدّو عنده ذكرى بدو يحكيها — اكبس على 👴!'], mem_year: ['Photo from {y}', 'صورة من سنة {y}'],
  thanks_grandpa: ['Thank you, grandpa ❤️', 'شكراً يا جدّو ❤️'], gp_new: ['Come sit with me, I remembered something…', 'تعال اقعد جنبي، تذكرت إشي…'], log_memory: ['Grandpa\'s gift: {p}', 'هدية جدّو: {p}'],
  mem_first_sale_t: ['The first sale', 'أول بيعة'], mem_first_sale: ['My very first customer was a fisherman. He paid in coins that smelled of the sea, and I kept one in my pocket for forty years. Never forget your first customer, habibi.', 'أول زبون إلي كان صياد. دفعلي فراطة ريحتها بحر، وخبيت وحدة بجيبتي أربعين سنة. لا تنسى أول زبون يا حبيبي.'],
  mem_k1_t: ['The first thousand', 'أول ألف'], mem_k1: ['When I made my first thousand, I bought your grandmother a gold bracelet. She said a shataf seller would never afford it. She wore it until the end.', 'لما عملت أول ألف، اشتريت لستك إسوارة ذهب. قالتلي بياع الشطافات عمره ما بيقدر. لبستها لآخر يوم.'],
  mem_factory2_t: ['Two chimneys', 'مدخنتين'], mem_factory2: ['The day we opened the second factory, the whole street came out to watch the smoke. Two chimneys! We thought we were kings.', 'يوم فتحنا المصنع الثاني، كل الحارة طلعت تتفرج عالدخان. مدخنتين! حسبنا حالنا ملوك.'],
  mem_day30_t: ['One month in', 'شهر كامل'], mem_day30: ['After my first month I sat on this same step with a glass of tea and thought: maybe this will work. It did.', 'بعد أول شهر قعدت على نفس هالدرجة مع كاسة شاي وقلت: يمكن تزبط. وزبطت.'],
  mem_k25_t: ['The first van', 'أول فان'], mem_k25: ['Our first van had no doors. In winter the shatafs got wet and in summer I got sunburnt. Best years of my life.', 'أول فان إلنا ما كان إله أبواب. بالشتا تتبلل الشطافات وبالصيف أنا أنحرق. أحلى سنين عمري.'],
  mem_rep5_t: ['Five stars', 'خمس نجوم'], mem_rep5: ['People started saying "go to the shataf man, he never cheats." That is worth more than any money. Keep it that way.', 'صاروا الناس يقولوا "روح لأبو الشطافات، عمره ما بغش." هاد أغلى من أي مصاري. حافظ عليه.'],
  mem_k100_t: ['The big dream', 'الحلم الكبير'], mem_k100: ['One hundred thousand… when I started I had one shelf and a broom. Look at you now. I am proud of you.', 'مية ألف… لما بلشت كان عندي رف واحد ومكنسة. شوف حالك هلأ. أنا فخور فيك.'],
  mem_olympic_t: ['A gold medal', 'ميدالية ذهبية'], mem_olympic: ['In 1990 I came last in the shataf assembly race because my hands were shaking. Gold! You did what I could not.', 'سنة 1990 طلعت آخر واحد بسباق تركيب الشطاف لأن إيدي كانت ترجف. ذهبية! عملت اللي ما قدرت أعمله.'],
  // 11. Olympics
  oly_title: ['Shataf Olympics', 'أولمبياد الشطاف'], oly_d: ['Every 4 weeks the city holds the Shataf Olympics against the rival bosses. Medals bring money and fame.', 'كل 4 أسابيع المدينة بتعمل أولمبياد الشطاف ضد المنافسين. الميداليات بتجيب مصاري وشهرة.'],
  oly_assembly: ['Assembly race', 'سباق التركيب'], oly_spray: ['Spray accuracy', 'دقة الرش'], oly_design: ['Design contest', 'مسابقة التصميم'],
  oly_until: ['Events close after day {d}.', 'الفعاليات بتسكّر بعد يوم {d}.'], oly_next: ['Next Olympics around day {d}.', 'الأولمبياد الجاي حوالي يوم {d}.'], oly_banner: ['SHATAF OLYMPICS', 'أولمبياد الشطاف'],
  oly_assembly_help: ['Click the parts in the right order, as fast as you can!', 'اكبس عالقطع بالترتيب الصح، بأسرع ما يمكن!'], oly_spray_help: ['Spray when the marker is inside the green zone. 5 tries.', 'رشّ لما المؤشر يكون بالمنطقة الخضرا. 5 محاولات.'],
  oly_design_help: ['Pick the colour for your entry. The judges love what\'s trending.', 'اختار لون مشاركتك. الحكام بحبوا الموضة.'], oly_result: ['Score {s} — place #{p}', 'النتيجة {s} — المركز {p}'],
  part_hose: ['Hose', 'خرطوم'], part_valve: ['Valve', 'محبس'], part_body: ['Body', 'الجسم'], part_nozzle: ['Nozzle', 'الرأس'], part_seal: ['Seal', 'جلدة'], part_test: ['Test', 'فحص'],
  log_oly: ['Olympics — {e}: place #{p}', 'الأولمبياد — {e}: المركز {p}'], log_oly_start: ['The Shataf Olympics begin! Play the events in Events.', 'بدأ أولمبياد الشطاف! العب الفعاليات بتبويب الفعاليات.'],
  nw_oly: ['Shataf Olympics open with three events', 'افتتاح أولمبياد الشطاف بثلاث فعاليات'], nw_oly_end: ['Shataf Olympics close — see you next month', 'اختتام أولمبياد الشطاف — منشوفكم الشهر الجاي'], ol_invite: ['You are invited to compete! Three events, medals and prize money.', 'إنت مدعو تشارك! ثلاث فعاليات، ميداليات وجوائز.'],
  // 15. tenders
  tender_title: ['Government tenders', 'مناقصات حكومية'], tender_d: ['Sealed bids for big public orders. Lowest bid wins — a better reputation counts as a discount.', 'عروض مختومة لطلبيات حكومية كبيرة. أرخص عرض بيربح — والسمعة الأحسن بتنحسب كخصم.'],
  tender_ref: ['budget {p}/unit', 'الميزانية {p}/قطعة'], tender_none: ['No open tender right now.', 'ما في مناقصة مفتوحة هلأ.'], tender_stats: ['{a} won · {b} lost', '{a} ربحت · {b} خسرت'],
  tc_school: ['Public schools', 'المدارس الحكومية'], tc_hospital: ['City hospital', 'مستشفى المدينة'], tc_ministry: ['Ministry building', 'مبنى الوزارة'], tc_airport: ['New airport', 'المطار الجديد'], tc_army: ['Army barracks', 'ثكنات الجيش'],
  gv_tender: ['New tender: {c} need {n} × {p}. Send your sealed bid!', 'مناقصة جديدة: {c} بدهم {n} × {p}. ابعت عرضك المختوم!'],
  log_tender_won: ['Tender won: {c}! Deliver within 5 days.', 'ربحت المناقصة: {c}! سلّم خلال 5 أيام.'], log_tender_lost: ['Tender lost: someone bid lower for {c}.', 'خسرت المناقصة: حدا قدّم أرخص لـ {c}.'],
  log_tender_done: ['Tender delivered to {c}. Great reference!', 'المناقصة انسلمت لـ {c}. مرجع ممتاز!'], log_tender_fine: ['Late tender delivery — fined {p}.', 'تأخير بتسليم المناقصة — غرامة {p}.'],
  // 16. metro
  metro_title: ['Metro station', 'محطة المترو'], metro_rumour: ['Rumour: the city plans a metro line under your street…', 'إشاعة: البلدية ناوية تعمل خط مترو تحت شارعك…'],
  metro_building: ['Construction! Dust and fences scare away walkers (−20%) until day {d}.', 'أشغال! الغبرة والسياج بيبعدوا المارة (−20%) لحد يوم {d}.'], metro_open_d: ['The station is open: +25% people on the street, forever.', 'المحطة فتحت: +25% ناس بالشارع، للأبد.'],
  metro_sponsor: ['Name the station after your shop', 'سمّي المحطة على اسم محلك'], metro_name: ['CENTRAL STATION', 'المحطة المركزية'], metro_named: ['SHATAF STATION', 'محطة الشطّاف'], metro_works: ['METRO WORKS', 'أشغال مترو'],
  nw_metro_build: ['Metro construction starts on Shataf Street', 'بدء أشغال المترو بشارع الشطافات'], nw_metro_open: ['The new metro station opens to crowds', 'افتتاح محطة المترو الجديدة وسط زحمة'], nw_metro_name: ['Metro station renamed "Shataf Station"!', 'تغيير اسم المحطة لـ"محطة الشطّاف"!'],
  log_metro_build: ['Metro works began on your street.', 'بلشت أشغال المترو بشارعك.'], log_metro_open: ['The metro station is open!', 'محطة المترو فتحت!'],
  // 17. mural
  mural_title: ['Street-art mural', 'جدارية فنية'], mural_d: ['Commission artists to paint the side wall of your shop. People stop to take photos.', 'جيب فنانين يرسموا عالحيط الجانبي لمحلك. الناس بتوقف تتصور.'],
  mu_calligraphy: ['Calligraphy', 'خط عربي'], mu_sea: ['Sea & dolphins', 'بحر ودلافين'], mu_retro: ['Retro 1987', 'ريترو 1987'],
  tag_on: ['Someone tagged your mural!', 'حدا خربش على جداريتك!'], log_mural: ['New mural painted: {s}!', 'جدارية جديدة: {s}!'], log_tag: ['Vandals sprayed graffiti over your mural!', 'مخربين رشّوا على جداريتك!'],
  // 18. pigeons
  pig_title: ['Pigeons', 'الحمام'], pig_on: ['A flock of pigeons lives on your sign. Customers dodge the mess (−10% visitors).', 'سرب حمام ساكن على يافطتك. الزباين بيتجنبوا الوساخة (−10% زوار).'],
  pig_off: ['No pigeons right now. They come back now and then…', 'ما في حمام هلأ. بيرجعوا كل فترة…'], spikes: ['Anti-bird spikes', 'مسامير ضد الطيور'], falconer: ['Falconer', 'صقّار'], feed: ['Feed them', 'طعميهم'],
  log_pigeons: ['Pigeons have moved onto your shop sign!', 'الحمام سكن على يافطة محلك!'],
  // 19. crowdfunding
  crowd_title: ['Crowdfunding', 'تمويل جماعي'], crowd_d: ['Pitch a crazy invention. If backers reach the goal in 7 days you get the money — then you must deliver within 10 days.', 'اعرض اختراع مجنون. إذا الداعمين وصلوا الهدف خلال 7 أيام بتاخد المصاري — وبعدها لازم تسلّم خلال 10 أيام.'],
  cf_music: ['Musical shataf 🎵', 'شطاف موسيقي 🎵'], cf_heated: ['Heated shataf 🔥', 'شطاف مدفّى 🔥'], cf_glow: ['Glow-in-the-dark shataf ✨', 'شطاف بيضوي بالعتمة ✨'],
  crowd_prog: ['{r} of {g} · {n} backers · ends day {d}', '{r} من {g} · {n} داعم · بينتهي يوم {d}'], crowd_funded: ['Funded! Deliver to backers by day {d}.', 'انموّل! سلّم للداعمين قبل يوم {d}.'],
  crowd_ship: ['Make & ship', 'صنّع وابعت'], crowd_cost: ['Launching a campaign costs $200 for the video.', 'إطلاق الحملة بيكلف $200 للفيديو.'],
  nw_crowd: ['Local shop pitches the {i} online', 'محل محلي بيعرض {i} أونلاين'], nw_crowd_ship: ['Backers receive their {i} — reviews are glowing', 'الداعمين استلموا {i} — والمراجعات رائعة'], nw_crowd_angry: ['Angry backers: "where is my shataf?"', 'داعمين غاضبين: "وين شطافي؟"'],
  log_crowd_ok: ['Crowdfunding success: {p} raised!', 'نجح التمويل الجماعي: جمعت {p}!'], log_crowd_fail: ['Crowdfunding missed its goal. Backers were refunded.', 'التمويل ما وصل الهدف. رجعنا المصاري للداعمين.'],
  log_crowd_angry: ['You never delivered the crowdfunded product. Reputation crashed!', 'ما سلّمت المنتج الممول. السمعة انهارت!'], log_crowd_ship: ['{i} delivered to all backers!', '{i} انسلم لكل الداعمين!'],
  // 20. kids' corner
  kids_title: ['Kids\' corner', 'ركن الأطفال'], kids_d: ['A play area next to the shop: parents wait 30% longer in the queue, and families book birthday parties.', 'منطقة لعب جنب المحل: الأهالي بيستنوا 30% أطول بالدور، والعائلات بتحجز حفلات أعياد ميلاد.'],
  kids_on: ['Kids play while parents shop: patience +30%.', 'الأولاد بيلعبوا والأهل بيتسوقوا: صبر +30%.'], kids_sign: ['KIDS CORNER', 'ركن الأطفال'],
  party_offer: ['{n}\'s birthday party pays {p}', 'حفلة عيد ميلاد {n} بتدفع {p}'], party_tonight: ['Booked for today', 'محجوز لليوم'], party_none: ['No party bookings today.', 'ما في حجوزات حفلات اليوم.'], parties_n: ['{n} parties hosted', '{n} حفلة استضفنا'],
  kd_party: ['Can we book your kids\' corner for a birthday party? We pay {p}.', 'فينا نحجز ركن الأطفال لحفلة عيد ميلاد؟ منندفع {p}.'], log_party: ['Birthday party hosted: +{p} 🎈', 'استضفنا حفلة عيد ميلاد: +{p} 🎈'], nw_kids: ['New kids\' corner makes Shataf Street family-friendly', 'ركن أطفال جديد بيخلي شارع الشطافات مناسب للعائلات'],
  // 6. insurance
  ins_title: ['Property insurance', 'تأمين الممتلكات'], ins_d: ['Covers earthquakes, floods and blackouts. Basic pays half the damage, full pays all of it.', 'بيغطي الزلازل والفيضانات وانقطاع الكهربا. الأساسي بيدفع نص الضرر، والشامل بيدفع كله.'],
  ins_basic: ['Basic', 'أساسي'], ins_full: ['Full', 'شامل'], ins_stats: ['{n} claims paid · {p} total', '{n} مطالبة مدفوعة · {p} مجموع'], log_ins_paid: ['Insurance paid {p} for the {w}.', 'التأمين دفع {p} عن {w}.'],
  // install / save code / brag
  install_app: ['Install as app', 'ثبّت كتطبيق'], app_installed: ['Installed as an app', 'مثبّت كتطبيق'],
  install_ios: ['On iPhone: tap Share, then "Add to Home Screen".', 'عالآيفون: اكبس مشاركة، وبعدين "إضافة للشاشة الرئيسية".'], install_menu: ['Use your browser menu → "Install app" or "Add to Home screen".', 'استعمل قائمة المتصفح ← "تثبيت التطبيق" أو "إضافة للشاشة الرئيسية".'],
  savecode_title: ['Save code', 'كود الحفظ'], savecode_d: ['Copy this code (or download the file) and load it on any other device to continue your game.', 'انسخ هالكود (أو نزّل الملف) وحمّله على أي جهاز ثاني لتكمل لعبتك.'],
  download_file: ['Download', 'تنزيل'], load_code: ['Load a save code', 'تحميل كود حفظ'], open_file: ['Open file', 'افتح ملف'], copied: ['Copied!', 'انتسخ!'],
  load_confirm: ['Replace your current game with the saved game from day {d}?', 'بدك تستبدل لعبتك الحالية باللعبة المحفوظة من يوم {d}؟'], bad_code: ['That code doesn\'t look right.', 'هالكود مش مزبوط.'],
  brag_title: ['Brag card', 'بطاقة تفاخر'], brag_sub: ['My empire on day {d}', 'إمبراطوريتي بيوم {d}'], brag_earned: ['total earned', 'مجموع الأرباح'], brag_rating: ['rating', 'التقييم'], brag_sold: ['shatafs sold', 'شطاف مبيوع'],
  brag_factories: ['factories', 'مصانع'], brag_best: ['best day', 'أحسن يوم'], brag_text: ['My shataf empire has earned {p}! Can you beat it?', 'إمبراطورية الشطافات تبعتي ربحت {p}! بتقدر تغلبني؟'],
});
