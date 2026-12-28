'use strict';
// ============================================================
//  ROUND 10
//  • local names: workers, kids, clients and regulars get names from the player's language
//  • "suggest a translation" mode: click any text, send a fix as a GitHub issue
//  • money while you were away (up to 8 hours)
//  • New Game+: start over with an inherited perk, tougher rivals each time
//  • holidays: Ramadan iftar rush, Bayram sweets, Christmas market (with street decorations)
//  • this week's city: same city for everyone, 14 days, shareable score code
//  • screen reader announcements, labelled buttons and dialogs
//  • controller menus: D-pad ▲▼ jumps between buttons, bigger buttons with a pad
// ============================================================
(function(){
  Object.assign(STR, {
    wn2_1: ['🌐 New languages: Urdu, Indonesian, Malay and Bengali — pick yours from the 🌐 button', '🌐 لغات جديدة: الأردية والإندونيسية والملايوية والبنغالية — اختار لغتك من زر 🌐'],
    wn2_2: ['💵 Money and numbers are written the way your language writes them', '💵 المصاري والأرقام بتنكتب على طريقة لغتك'],
    wn2_3: ['🧑 Workers, kids and customers get names from your language', '🧑 العمال والأولاد والزباين بياخدوا أسامي من لغتك'],
    wn2_4: ['🌙 While you were away: your staff earn money for up to 8 hours', '🌙 وإنت غايب: موظفينك بيكسبوا مصاري لحد 8 ساعات'],
    wn2_5: ['⭐ New Game+: start over with an inherited perk — and tougher rivals', '⭐ لعبة جديدة+: ابدأ من جديد بميزة موروثة — ومنافسين أقوى'],
    wn2_6: ['🎄 Holidays: Ramadan iftar rush, Bayram sweets and a Christmas market on your street', '🎄 مناسبات: زحمة الإفطار برمضان، حلو العيد، وسوق الميلاد بشارعك'],
    wn2_7: ['📅 This week\'s city: everyone plays the same city — share your score code', '📅 مدينة الأسبوع: الكل بيلعب نفس المدينة — شارك كود نتيجتك'],
    wn2_8: ['♿ Screen reader support, and 🎮 D-pad ▲▼ jumps between buttons with bigger buttons on a controller', '♿ دعم قارئ الشاشة، و🎮 الأسهم ▲▼ بتنقل بين الأزرار وأزرار أكبر مع يد التحكم'],
    wn3_1: ["🚶 People move like real people: bending knees and elbows, smooth shapes, and workers who reach over the belt", "🚶 الناس بيتحركوا متل الناس الحقيقيين: ركب وكواع بتنتني، وأشكال ناعمة، وعمال بيمدوا إيديهم فوق السير"],
    wn3_2: ["🧥 People dress for the weather: raincoats, puffer jackets, summer clothes and sandstorm wraps. Rain, snow and sand stay outside", "🧥 الناس بيلبسوا حسب الطقس: معاطف مطر، جاكيتات شتوية، أواعي صيف، ولفحات للعاصفة الرملية. والمطر والثلج والرمل بيضلوا برا"],
    wn3_3: ["🪞 Wet streets, floors, glass and metal reflect your city", "🪞 الشوارع المبلولة والأرضيات والزجاج والمعدن بيعكسوا مدينتك"],
    wn3_4: ["🌅 A new sky: blue at noon, golden at sunset, with sunbeams and city windows that switch on and off", "🌅 سما جديدة: زرقا الظهر وذهبية وقت الغروب، مع أشعة شمس وشبابيك بتضوي وبتطفي"],
    wn3_5: ["💡 Calmer night lights, and signs that are easy to read after dark", "💡 أضواء ليل أهدى، ولوحات سهلة القراءة بالعتمة"],
    wn3_6: ["⚙️ Reflections, light beams and motion blur each have a switch in Settings", "⚙️ الانعكاسات وأشعة الضوء وضبابية الحركة، كل وحدة إلها زر بالإعدادات"],
    wn4_1: ["👀 See the shop through your own eyes: press the POV button and walk around in first person", "👀 شوف المحل بعيونك: اكبس زر POV وتمشّى من منظور الشخص الأول"],
    wn4_2: ["📱 A phone in your hand shows your money, the time and everything that needs you. Press Q or tap it", "📱 موبايل بإيدك بيعرض مصرياتك والوقت وكل شي محتاجك. اكبس Q أو المسه"],
    wn4_3: ["🔔 Notifications for Grandpa's stories, missing materials money, full factories and empty shelves", "🔔 إشعارات لقصص جدّو، ونقص مصاري المواد، والمصانع المليانة، والرفوف الفاضية"],
    wn4_4: ["🚶 Walking feels better: left and right are correct, and nothing covers the buttons on phones", "🚶 المشي صار أحسن: اليمين والشمال مزبوطين، وما في شي بيغطي الأزرار على الموبايل"],
    gp_snap: ['D-pad ▲▼ jumps between the buttons of the open window', 'الأسهم ▲▼ بتنقلك بين أزرار النافذة المفتوحة'],
    tf_mode: ['🔤 Suggest translation fixes', '🔤 اقترح تصحيح للترجمة'],
    tf_mode_d: ['Turn on, then click any text in the game to suggest a better translation.', 'شغّلها، وبعدين اضغط على أي نص باللعبة لتقترح ترجمة أحسن.'],
    tf_bar: ['🔤 Click any text to suggest a better translation', '🔤 اضغط على أي نص لتقترح ترجمة أحسن'],
    tf_stop: ['Stop', 'وقّف'],
    tf_title: ['Suggest a translation', 'اقترح ترجمة'],
    tf_key: ['Text id', 'رقم النص'], tf_en: ['English', 'بالإنجليزي'], tf_now: ['Now', 'هلأ'],
    tf_yours: ['Your suggestion', 'اقتراحك'],
    tf_send: ['Send on GitHub', 'ابعته على GitHub'],
    tf_send_d: ['Opens a GitHub page with your suggestion filled in. You need a free GitHub account to post it.', 'بيفتح صفحة على GitHub واقتراحك مكتوب فيها. بدك حساب GitHub مجاني لتنشره.'],
    tf_none: ['No game text found there — click right on the words.', 'ما لقينا نص هون — اضغط على الكلام نفسه.'],
    away_title: ['🌙 While you were away', '🌙 وإنت غايب'],
    away_d: ['You were gone {h}. Your staff kept the shop open and made {p}.', 'غبت {h}. موظفينك فتحوا المحل وكسبوا {p}.'],
    away_cap: ['Earnings stop after 8 hours away.', 'الأرباح بتوقف بعد 8 ساعات غياب.'],
    away_none: ['Your shop needs a few good days before the staff can earn on their own.', 'محلك بده كم يوم منيح قبل ما الموظفين يكسبوا لحالهم.'],
    away_ok: ['Collect', 'استلم'],
    away_hm: ['{h} h {m} min', '{h} ساعة و{m} دقيقة'],
    ngp_title: ['⭐ New Game+', '⭐ لعبة جديدة+'],
    ngp_d: ['Start over with one inherited perk. Rivals get tougher each time (level {n}).', 'ابدأ من جديد بميزة وحدة موروثة. المنافسين بيصيروا أقوى كل مرة (مستوى {n}).'],
    ngp_lock: ['Earn {p} in one game, or retire, to unlock New Game+.', 'اكسب {p} بلعبة وحدة، أو تقاعد، لتفتح لعبة جديدة+.'],
    ngp_off: ['Normal start', 'بداية عادية'],
    ngp_famous: ['Famous name', 'اسم مشهور'], ngp_famous_d: ['start at 4★', 'ابدأ بـ 4★'],
    ngp_supplier: ['Secret supplier', 'مورّد سري'], ngp_supplier_d: ['materials 15% cheaper', 'المواد أرخص 15%'],
    ngp_tools: ['Grandpa\'s tools', 'عدّة جدّو'], ngp_tools_d: ['factories 12% faster', 'المصانع أسرع 12%'],
    ngp_savings: ['Family savings', 'تحويشة العيلة'], ngp_savings_d: ['+{p} to start', '+{p} بالبداية'],
    ngp_chip: ['⭐ NG+ {n}', '⭐ +{n}'],
    log_ngp: ['New Game+ {n}: {x}. The rivals remember you…', 'لعبة جديدة+ {n}: {x}. المنافسين متذكرينك…'],
    hd_iftar: ['🌙 Iftar rush', '🌙 زحمة الإفطار'],
    hd_iftar_d: ['Ramadan evenings: crowds after sunset (+40% people 18:00–21:00), quieter afternoons.', 'مسا رمضان: زحمة بعد المغرب (+40% ناس من 18:00 لـ 21:00)، والعصر أهدى.'],
    hd_iftar_now: ['🌙 Sunset — the iftar rush begins!', '🌙 المغرب — بلشت زحمة الإفطار!'],
    hd_sweets: ['🍬 Bayram sweets', '🍬 حلو العيد'],
    hd_sweets_d: ['Hand out free sweets ($20/day): +10% buy chance during Eid.', 'وزّع حلو ببلاش (20$ باليوم): +10% فرصة شراء بالعيد.'],
    hd_sweets_on: ['🍬 Handing out sweets', '🍬 عم نوزّع حلو'],
    hd_sweets_off: ['🍬 Hand out sweets?', '🍬 نوزّع حلو؟'],
    hd_xmas: ['🎄 Christmas market', '🎄 سوق الميلاد'],
    hd_xmas_d: ['Market stalls fill the street for 3 days: +15% people, +5% buy chance.', 'بسطات السوق بتعبي الشارع 3 أيام: +15% ناس، +5% فرصة شراء.'],
    hd_xmas_now: ['🎄 The Christmas market opens on your street!', '🎄 فتح سوق الميلاد بشارعك!'],
    hd_xmas_sign: ['CHRISTMAS MARKET', 'سوق الميلاد'],
    hd_sweets_sign: ['FREE SWEETS', 'حلو ببلاش'],
    wkc_btn: ['📅 This week\'s city', '📅 مدينة الأسبوع'],
    wkc_d: ['Everyone gets the same city and market this week. Earn as much as you can in 14 days, then share your code.', 'الكل بياخد نفس المدينة والسوق هالأسبوع. اكسب قد ما بتقدر بـ 14 يوم، وبعدين شارك كودك.'],
    wkc_chip: ['📅 Week {w} · day {d}/14', '📅 أسبوع {w} · يوم {d}/14'],
    wkc_done: ['📅 Week {w} challenge over!', '📅 خلص تحدي أسبوع {w}!'],
    wkc_score: ['You earned {p} in 14 days.', 'كسبت {p} بـ 14 يوم.'],
    wkc_code: ['Your code', 'كودك'],
    wkc_compare: ['Compare a friend\'s code', 'قارن مع كود صاحبك'],
    wkc_ph: ['Paste a code', 'الصق كود'],
    wkc_win: ['You win! 🏆 {a} vs {b}', 'ربحت! 🏆 {a} مقابل {b}'],
    wkc_lose: ['Your friend wins: {b} vs your {a}.', 'صاحبك ربح: {b} مقابل {a} إلك.'],
    wkc_tie: ['It\'s a tie at {a}!', 'تعادل على {a}!'],
    wkc_bad: ['That code is from another week, or it is broken.', 'هالكود من أسبوع تاني، أو خربان.'],
    wkc_open: ['📅 Score code', '📅 كود النتيجة'],
  });
  window.WN_ITEMS = ['wn4_1', 'wn4_2', 'wn4_3', 'wn4_4'];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const r10 = () => (S.r10 ||= {});

  // ================= local names =================
  // each list is [English, Arabic]; for other languages we swap the English slot for a local name
  const W = {
    fr: ['Karim', 'Lucas', 'Hugo', 'Nicolas', 'Théo', 'Antoine', 'Mehdi', 'Léa', 'Camille', 'Inès', 'Chloé', 'Julien', 'Manon', 'Bilal', 'Sarah', 'Thomas', 'Louis', 'Emma'],
    tr: ['Mehmet', 'Mustafa', 'Emre', 'Burak', 'Ali', 'Hasan', 'Murat', 'Elif', 'Zeynep', 'Ayşe', 'Fatma', 'Kemal', 'Merve', 'Can', 'Selin', 'Yusuf', 'Okan', 'Defne'],
    de: ['Jonas', 'Lukas', 'Leon', 'Felix', 'Ali', 'Max', 'Paul', 'Lena', 'Mia', 'Hannah', 'Sophie', 'Tim', 'Laura', 'Finn', 'Lea', 'Jan', 'Ben', 'Anna'],
    ur: ['احمد', 'عثمان', 'حمزہ', 'بلال', 'علی', 'حسن', 'عمران', 'عائشہ', 'فاطمہ', 'ثنا', 'حنا', 'فیصل', 'زینب', 'سعد', 'ماہ نور', 'کاشف', 'زبیر', 'آمنہ'],
    id: ['Budi', 'Agus', 'Rizky', 'Dimas', 'Andi', 'Bayu', 'Joko', 'Siti', 'Dewi', 'Putri', 'Ayu', 'Hendra', 'Rina', 'Fajar', 'Indah', 'Wahyu', 'Eko', 'Lestari'],
    ms: ['Ahmad', 'Hafiz', 'Amir', 'Faiz', 'Ali', 'Hakim', 'Syafiq', 'Aisyah', 'Nurul', 'Siti', 'Farah', 'Azman', 'Nadia', 'Irfan', 'Aina', 'Zul', 'Danial', 'Sofea'],
    bn: ['রহিম', 'করিম', 'আরিফ', 'সাকিব', 'আলী', 'হাসান', 'তানভীর', 'ফাতেমা', 'নুসরাত', 'সুমাইয়া', 'তাসনিম', 'জামাল', 'রুমানা', 'রাকিব', 'শারমিন', 'ফয়সাল', 'সাব্বির', 'মিম'],
  };
  const H = {
    fr: ['Adam', 'Jade', 'Gabriel', 'Louise', 'Raphaël', 'Alice', 'Nathan', 'Rose'],
    tr: ['Arda', 'Ecrin', 'Eymen', 'Zehra', 'Kerem', 'Asel', 'Yiğit', 'Nehir'],
    de: ['Noah', 'Emilia', 'Elias', 'Clara', 'Paul', 'Lina', 'Matteo', 'Ella'],
    ur: ['ابراہیم', 'مریم', 'عمر', 'حورین', 'ارحم', 'علیزہ', 'دانیال', 'انایہ'],
    id: ['Raka', 'Nayla', 'Arka', 'Kirana', 'Bima', 'Salsa', 'Rafi', 'Alya'],
    ms: ['Adam', 'Aisyah', 'Iman', 'Hana', 'Rayyan', 'Nur', 'Harith', 'Damia'],
    bn: ['আয়ান', 'আনিকা', 'রাফি', 'তানহা', 'আরহাম', 'জারা', 'ইশান', 'নাবিলা'],
  };
  const C = {
    fr: ['Grand Hôtel', 'Mosquée An-Nour', 'Résidence Soleil Levant', 'Hôpital de la ville', 'Centre commercial Les Palmiers', 'Résidence universitaire', 'Salon de l\'aéroport', 'Villas Royales'],
    tr: ['Grand Otel', 'Nur Camii', 'Gündoğumu Apartmanları', 'Şehir Hastanesi', 'Palmiye AVM', 'Üniversite Yurtları', 'Havalimanı Salonu', 'Kraliyet Villaları'],
    de: ['Grand Hotel', 'An-Nur-Moschee', 'Sonnenaufgang-Apartments', 'Stadtkrankenhaus', 'Palmen-Einkaufszentrum', 'Studentenwohnheim', 'Flughafen-Lounge', 'Königliche Villen'],
    ur: ['گرینڈ ہوٹل', 'مسجد النور', 'طلوع اپارٹمنٹس', 'سٹی ہسپتال', 'پام مال', 'یونیورسٹی ہاسٹل', 'ایئرپورٹ لاؤنج', 'شاہی ولاز'],
    id: ['Hotel Agung', 'Masjid An-Nur', 'Apartemen Fajar', 'Rumah Sakit Kota', 'Mal Palma', 'Asrama Universitas', 'Lounge Bandara', 'Vila Kerajaan'],
    ms: ['Hotel Agung', 'Masjid An-Nur', 'Pangsapuri Suria', 'Hospital Bandar', 'Pusat Beli-belah Palma', 'Asrama Universiti', 'Lounge Lapangan Terbang', 'Vila Diraja'],
    bn: ['গ্র্যান্ড হোটেল', 'আন-নূর মসজিদ', 'সূর্যোদয় অ্যাপার্টমেন্ট', 'সিটি হাসপাতাল', 'পাম মল', 'বিশ্ববিদ্যালয় হোস্টেল', 'বিমানবন্দর লাউঞ্জ', 'রাজকীয় ভিলা'],
  };
  const HC = {
    fr: ['M. Martin', 'Mme Dubois', 'M. Petit', 'La famille Moreau', 'Dr Laurent', 'Mme Lefèvre'],
    tr: ['Ahmet Bey', 'Ayşe Hanım', 'Salih Bey', 'Yılmaz ailesi', 'Dr. Rıza', 'Fatma Hanım'],
    de: ['Herr Müller', 'Frau Schmidt', 'Herr Weber', 'Familie Becker', 'Dr. Wagner', 'Frau Hoffmann'],
    ur: ['ملک صاحب', 'بیگم خالدہ', 'صالح صاحب', 'قریشی خاندان', 'ڈاکٹر رضا', 'بیگم یوسف'],
    id: ['Pak Ahmad', 'Bu Kartini', 'Pak Saleh', 'Keluarga Wijaya', 'Dr. Rahmat', 'Bu Ratna'],
    ms: ['Encik Ahmad', 'Puan Khadijah', 'Encik Saleh', 'Keluarga Hamid', 'Dr. Rahman', 'Puan Rosnah'],
    bn: ['আহমেদ সাহেব', 'খালেদা বেগম', 'সালেহ সাহেব', 'চৌধুরী পরিবার', 'ডা. রফিক', 'রাশিদা বেগম'],
  };
  const B = {
    fr: ['Abou Karim', 'Madame Lulu', 'Sami le Copieur'], tr: ['Ebu Kerim', 'Madam Lulu', 'Kopyacı Sami'], de: ['Abu Karim', 'Madame Lulu', 'Sami der Nachahmer'],
    ur: ['ابو کریم', 'میڈم لولو', 'سامی نقال'], id: ['Abu Karim', 'Nyonya Lulu', 'Sami si Peniru'], ms: ['Abu Karim', 'Puan Lulu', 'Sami si Peniru'], bn: ['আবু করিম', 'ম্যাডাম লুলু', 'নকলবাজ সামি'],
  };
  const RV = {   // rival company variants 1–3: [name, SIGN]
    fr: [['Splash Frères', 'SPLASH FRÈRES'], ['Roi de l\'Eau', 'ROI DE L\'EAU'], ['Commerce Al-Nafoura', 'AL-NAFOURA']],
    tr: [['Fışkırtan Kardeşler', 'FIŞKIRTAN KARDEŞLER'], ['Su Kralı', 'SU KRALI'], ['El-Nafura Ticaret', 'EL-NAFURA']],
    de: [['Spritz-Brüder', 'SPRITZ-BRÜDER'], ['Wasserkönig', 'WASSERKÖNIG'], ['Al-Nafoura Handel', 'AL-NAFOURA']],
    ur: [['سپلیش برادرز', 'سپلیش برادرز'], ['آبی بادشاہ', 'آبی بادشاہ'], ['النافورہ ٹریڈنگ', 'النافورہ']],
    id: [['Splash Bersaudara', 'SPLASH BERSAUDARA'], ['Raja Air', 'RAJA AIR'], ['Niaga Al-Nafoura', 'AL-NAFOURA']],
    ms: [['Adik-Beradik Splash', 'SPLASH'], ['Raja Air', 'RAJA AIR'], ['Dagangan Al-Nafoura', 'AL-NAFOURA']],
    bn: [['স্প্ল্যাশ ব্রাদার্স', 'স্প্ল্যাশ ব্রাদার্স'], ['জলরাজা', 'জলরাজা'], ['আল-নাফুরা ট্রেডিং', 'আল-নাফুরা']],
  };
  const RG = {   // the street's regular customers (r8-life), by id
    fr: {abuSaleh: 'Papy Saleh', ummAli: 'Mme Fatima', rami: 'Rémi le plombier', lina: 'Lina', khaled: 'Karim', doctor: 'Dr Nabil', sara: 'Sarah', hajj: 'Hadj Mahmoud'},
    tr: {abuSaleh: 'Salih Amca', ummAli: 'Ayşe Teyze', rami: 'Tesisatçı Ramazan', lina: 'Lina', khaled: 'Halit', doctor: 'Dr. Nabil', sara: 'Sara', hajj: 'Hacı Mahmut'},
    de: {abuSaleh: 'Opa Saleh', ummAli: 'Tante Fatma', rami: 'Rami der Installateur', lina: 'Lina', khaled: 'Khaled', doctor: 'Dr. Nabil', sara: 'Sara', hajj: 'Hadschi Mahmud'},
    ur: {abuSaleh: 'بابا صالح', ummAli: 'علی کی امی', rami: 'رامی پلمبر', lina: 'لینہ', khaled: 'خالد', doctor: 'ڈاکٹر نبیل', sara: 'سارہ', hajj: 'حاجی محمود'},
    id: {abuSaleh: 'Pak Saleh', ummAli: 'Bu Aminah', rami: 'Rami si tukang ledeng', lina: 'Lina', khaled: 'Khalid', doctor: 'Dr. Nabil', sara: 'Sara', hajj: 'Haji Mahmud'},
    ms: {abuSaleh: 'Pak Saleh', ummAli: 'Mak Cik Aminah', rami: 'Rami si tukang paip', lina: 'Lina', khaled: 'Khalid', doctor: 'Dr. Nabil', sara: 'Sara', hajj: 'Haji Mahmud'},
    bn: {abuSaleh: 'সালেহ চাচা', ummAli: 'আলীর মা', rami: 'রামি মিস্ত্রি', lina: 'লিনা', khaled: 'খালেদ', doctor: 'ডা. নাবিল', sara: 'সারা', hajj: 'হাজী মাহমুদ'},
  };
  // remember the English originals once, then put the local (or English) name in slot 0
  const keep = (row, i) => { row._en ||= []; if(row._en[i] === undefined) row._en[i] = row[i]; return row._en[i]; };
  const swap = (list, local) => list.forEach((row, i) => { const en = keep(row, 0); row[0] = (local && local[i]) || en; });
  window.applyLocalNames = function(){
    const l = S.lang;
    try{ swap(WORKER_NAMES, W[l]); swap(HEIR_NAMES, H[l]); swap(CLIENTS, C[l]); swap(HOME_CLIENTS, HC[l]); }catch(e){}
    try{ ['rival', 'fancy', 'copy'].forEach((k, i) => { const n = BOSSES[k].name, en = keep(n, 0); n[0] = (B[l] && B[l][i]) || en; }); }catch(e){}
    try{ RIVAL_VARIANTS.forEach((v, i) => { if(!i) return; const en = keep(v, 0), sg = keep(v, 2), loc = RV[l] && RV[l][i - 1]; v[0] = loc ? loc[0] : en; v[2] = loc ? loc[1] : sg; }); }catch(e){}
    try{ (window.REGULARS || []).forEach(r => { if(!Array.isArray(r.name)) return; const en = keep(r.name, 0); r.name[0] = (RG[l] && RG[l][r.id]) || en; }); }catch(e){}
  };
  applyLocalNames();
  const _rAll = renderAll;
  renderAll = function(){ applyLocalNames(); return _rAll.apply(this, arguments); };

  // ================= suggest a translation =================
  const REPO = 'https://github.com/enimri/shataf-tycoon';
  let tfOn = false, tfBar = null, tfIndex = null, tfLang = null;
  const textOf = (key, lang) => {
    if(lang === 'en') return STR[key] ? STR[key][0] : '';
    if(lang === 'ar') return STR[key] ? STR[key][1] : '';
    const d = window.LANG_DICT && LANG_DICT[lang]; return d && d[key] !== undefined ? d[key] : (STR[key] ? STR[key][0] : '');
  };
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function buildIndex(){
    tfLang = S.lang;
    tfIndex = Object.keys(STR).map(k => {
      const v = String(textOf(k, S.lang) || '').trim(); if(v.length < 2) return null;
      const parts = v.split(/\{\w+\}/).map(reEsc);
      return {k, v, len: v.replace(/\{\w+\}/g, '').length, re: new RegExp(parts.join('[\\s\\S]{1,40}?'))};
    }).filter(Boolean).sort((a, b) => b.len - a.len);
  }
  const clean = s => s.replace(/\s+/g, ' ').trim();
  function findKey(el){
    if(!tfIndex || tfLang !== S.lang) buildIndex();
    for(let e = el, depth = 0; e && e !== document.body && depth < 4; e = e.parentElement, depth++){
      const txt = clean(e.innerText || e.textContent || ''); if(!txt || txt.length > 400) continue;
      for(const it of tfIndex) if(it.len >= 2 && it.re.test(txt)) return it.k;
    }
    return null;
  }
  function tfClick(e){
    if(!tfOn) return;
    if(e.target.closest('#tfBar, #tfModal, #langPick')) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const k = findKey(e.target);
    if(!k){ toast(t('tf_none'), true); return; }
    openTf(k);
  }
  function openTf(k){
    let m = document.getElementById('tfModal');
    if(!m){ m = document.createElement('div'); m.id = 'tfModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); m.addEventListener('click', e => { if(e.target === m) m.style.display = 'none'; }); }
    const now = textOf(k, S.lang), en = textOf(k, 'en');
    const also = Object.keys(STR).filter(x => x !== k && textOf(x, S.lang) === now);
    m.querySelector('.mbox').innerHTML = `<h2>${t('tf_title')}</h2>
      <div class="tfRow"><small class="muted">${t('tf_key')}</small><code>${esc(k)}</code>${also.length ? ` <small class="muted">+ ${esc(also.slice(0, 4).join(', '))}</small>` : ''} <small class="muted">· ${esc((window.LANG_NAMES || {})[S.lang] || S.lang)}</small></div>
      <div class="tfRow"><small class="muted">${t('tf_en')}</small><div dir="ltr">${esc(en)}</div></div>
      <div class="tfRow"><small class="muted">${t('tf_now')}</small><div>${esc(now)}</div></div>
      <label class="tfRow"><small class="muted">${t('tf_yours')}</small><textarea id="tfText" rows="3">${esc(now)}</textarea></label>
      <div class="muted">${t('tf_send_d')}</div>
      <div class="row center"><button class="btn ghost" onclick="document.getElementById('tfModal').style.display='none'">${t('close')}</button>
        <button class="btn green" id="tfSend">${t('tf_send')}</button></div>`;
    m.querySelector('#tfSend').onclick = () => {
      const sug = document.getElementById('tfText').value.trim();
      const title = `Translation (${S.lang}): ${k}`;
      const body = `**Language:** ${S.lang}\n**Text id:** \`${k}\`${also.length ? ' (same text also in: ' + also.map(x => '`' + x + '`').join(', ') + ')' : ''}\n\n**English:**\n> ${en}\n\n**Now:**\n> ${now}\n\n**Suggestion:**\n> ${sug}\n\n_Sent from the game, version ${typeof GAME_VERSION !== 'undefined' ? GAME_VERSION : ''}_`;
      window.open(`${REPO}/issues/new?labels=translation&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, '_blank');
      m.style.display = 'none';
    };
    m.style.display = 'flex';
    setTimeout(() => { const ta = document.getElementById('tfText'); if(ta){ ta.focus(); ta.select(); } }, 50);
  }
  window.setTfMode = on => {
    tfOn = !!on;
    if(tfOn && !tfBar){
      tfBar = document.createElement('div'); tfBar.id = 'tfBar'; tfBar.setAttribute('role', 'status');
      document.body.appendChild(tfBar);
    }
    if(tfBar){
      tfBar.style.display = tfOn ? 'flex' : 'none';
      tfBar.innerHTML = `<span>${t('tf_bar')}</span><button class="btn ghost small2" onclick="setTfMode(false)">${t('tf_stop')}</button>`;
    }
    document.body.classList.toggle('tfMode', tfOn);
    if(tfOn) buildIndex();
  };
  document.addEventListener('click', tfClick, true);
  addEventListener('keydown', e => { if(tfOn && e.key === 'Escape' && !document.querySelector('#tfModal[style*="flex"]')) setTfMode(false); }, true);

  // ================= Settings: translation mode =================
  if(typeof openSettings === 'function'){
    const _os = openSettings;
    openSettings = function(){
      _os.apply(this, arguments);
      const box = document.querySelector('#setModal > div'); if(!box) return;
      box.querySelector('.tfSet')?.remove();
      const row = document.createElement('div'); row.className = 'card tfSet';
      row.innerHTML = `<b>${t('tf_mode')}</b><div class="muted">${t('tf_mode_d')}</div><div class="row"><button class="btn ${tfOn ? 'gold' : 'ghost'}" onclick="setTfMode(${!tfOn});document.getElementById('setModal').style.display='none';paused=false">${tfOn ? t('tf_stop') : t('on')}</button></div>`;
      const gp = box.querySelector('.gpRow');
      if(gp){ gp.after(row); gp.querySelector('.muted').insertAdjacentHTML('afterend', `<div class="muted">${t('gp_snap')}</div>`); } else box.appendChild(row);
    };
  }

  // ================= money while you were away =================
  const AWAY = 'shatafLastSeen';
  let LAST_SEEN = 0; try{ LAST_SEEN = +localStorage.getItem(AWAY) || 0; }catch(e){}
  const stamp = () => { try{ localStorage.setItem(AWAY, String(Date.now())); }catch(e){} };
  const _save = save;
  save = function(){ const r = _save.apply(this, arguments); stamp(); return r; };
  function awayCheck(){
    const last = LAST_SEEN; stamp();
    if(!last || typeof HAD_SAVE === 'undefined' || !HAD_SAVE || S.over || S.mode === 'sandbox' || S.mode === 'duel') return;
    const ms = Date.now() - last; if(ms < 10 * 60000) return;
    const hours = Math.min(8, ms / 3.6e6);
    const per = typeof avgProfit === 'function' ? avgProfit() : 0;
    const gain = Math.max(0, Math.round(per * hours / 24 * .5));
    const hh = Math.floor(ms / 3.6e6), mm = Math.floor(ms % 3.6e6 / 60000);
    let m = document.getElementById('awayModal');
    if(!m){ m = document.createElement('div'); m.id = 'awayModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); }
    m.querySelector('.mbox').innerHTML = `<h2>${t('away_title')}</h2>
      <div class="awayBig">${gain ? '+' + fmt(gain) : '😴'}</div>
      <p>${gain ? t('away_d', {h: hh >= 1 ? t('away_hm', {h: hh, m: mm}) : t('away_hm', {h: 0, m: mm}), p: fmt(gain)}) : t('away_none')}</p>
      ${ms > 8 * 3.6e6 ? `<div class="muted">${t('away_cap')}</div>` : ''}
      <div class="row center"><button class="btn green" id="awayOk">${gain ? t('away_ok') : t('close')}</button></div>`;
    m.querySelector('#awayOk').onclick = () => {
      if(gain){ S.money += gain; S.earned += gain; try{ Sound.play('cash'); celebrate(3); }catch(e){} log(t('away_d', {h: hh + 'h', p: fmt(gain)})); }
      m.style.display = 'none'; paused = false; save(); renderAll();
    };
    const show = () => { if(document.body.classList.contains('titleUp') || [...document.querySelectorAll('.modal')].some(x => x !== m && x.style.display === 'flex')) return setTimeout(show, 800); m.style.display = 'flex'; paused = true; };
    setTimeout(show, 1500);
  }

  // ================= New Game+ =================
  const NGP = 'shatafNGP';
  const ngpData = () => { try{ return JSON.parse(localStorage.getItem(NGP)) || {}; }catch(e){ return {}; } };
  const ngpSet = d => { try{ localStorage.setItem(NGP, JSON.stringify(d)); }catch(e){} };
  const NGP_GOAL = 100000;
  const PERKS = ['famous', 'supplier', 'tools', 'savings'];
  let ngpPick = '';
  const unlockNgp = () => { const d = ngpData(); if(!d.unlocked){ d.unlocked = true; ngpSet(d); } };
  if(typeof retire === 'function'){ const _ret = retire; retire = function(){ unlockNgp(); return _ret.apply(this, arguments); }; }
  const _rng = renderNewGame;
  renderNewGame = function(first){
    _rng.apply(this, arguments);
    const body = document.getElementById('newBody'); if(!body) return;
    const d = ngpData(), lvl = (S.ngp && S.ngp.lvl || 0) + 1;
    const startBtn = body.querySelector('.btn.green[onclick="startNew()"]'); const where = startBtn && startBtn.parentElement;
    const sec = document.createElement('div'); sec.className = 'ngpSec';
    if(!d.unlocked && S.earned < NGP_GOAL){ sec.innerHTML = `<h3>${t('ngp_title')}</h3><div class="muted">🔒 ${t('ngp_lock', {p: fmt(NGP_GOAL)})}</div>`; }
    else {
      sec.innerHTML = `<h3>${t('ngp_title')}</h3><div class="muted">${t('ngp_d', {n: lvl})}</div><div class="opts">
        <button class="opt ${!ngpPick ? 'on' : ''}" onclick="ngpChoose('')"><span class="big">🆕</span><b>${t('ngp_off')}</b></button>
        ${PERKS.map(p => `<button class="opt ${ngpPick === p ? 'on' : ''}" onclick="ngpChoose('${p}')"><span class="big">${{famous: '🌟', supplier: '🤫', tools: '🧰', savings: '💰'}[p]}</span><b>${t('ngp_' + p)}</b><small>${t('ngp_' + p + '_d', {p: fmt(1500 * lvl)})}</small></button>`).join('')}</div>`;
    }
    // weekly city
    const wk = document.createElement('div'); wk.className = 'wkcSec';
    wk.innerHTML = `<h3>${t('wkc_btn')}</h3><div class="muted">${t('wkc_d')}</div><div class="row center"><button class="btn ${ngChoice.weekly ? 'gold' : 'ghost'}" onclick="wkcPick(${!!first})">${t('wkc_btn')} · ${weekKey()}</button></div>`;
    if(where){ where.before(sec); where.before(wk); } else { body.append(sec, wk); }
    window._ngFirst = !!first;
  };
  window.ngpChoose = p => { ngpPick = p; renderNewGame(window._ngFirst); };
  window.wkcPick = first => {
    ngChoice.weekly = !ngChoice.weekly;
    if(ngChoice.weekly){ ngChoice.seed = weekSeed(); ngChoice.mode = 'classic'; ngChoice.character = 'none'; }
    renderNewGame(first);
  };
  const _startNew = startNew;
  startNew = function(){
    // keep the choices across the reload: startNew builds a fresh state and reloads the page
    const lvl = (S.ngp && S.ngp.lvl || 0) + 1, wkly = !!ngChoice.weekly && ngChoice.seed === weekSeed();
    const pend = {ngp: ngpPick ? {lvl, perk: ngpPick} : null, weekly: wkly ? weekKey() : null};
    try{ sessionStorage.setItem('shatafPend', JSON.stringify(pend)); }catch(e){}
    if(S.earned >= NGP_GOAL) unlockNgp();
    return _startNew.apply(this, arguments);
  };
  function applyPending(){
    let p = null; try{ p = JSON.parse(sessionStorage.getItem('shatafPend')); sessionStorage.removeItem('shatafPend'); }catch(e){}
    if(!p) return;
    if(p.ngp && S.day <= 1){
      S.ngp = p.ngp;
      if(p.ngp.perk === 'famous') S.rep = 4;
      if(p.ngp.perk === 'savings') S.money += 1500 * p.ngp.lvl;
      const x = t('ngp_' + p.ngp.perk);
      setTimeout(() => { toast('⭐ ' + t('log_ngp', {n: p.ngp.lvl, x})); log(t('log_ngp', {n: p.ngp.lvl, x})); }, 2500);
    }
    if(p.weekly && S.day <= 1) S.wkc = {key: p.weekly, done: false};
    save();
  }
  const _cm = computeMods;
  computeMods = function(){
    _cm.apply(this, arguments);
    const g = S.ngp;
    if(g){
      if(g.perk === 'supplier') for(const k in MOD.material) MOD.material[k] *= .85;
      if(g.perk === 'tools') MOD.prod *= 1.12;
      MOD.rivalGrowth += .01 * g.lvl; MOD.rivalDay = Math.max(1, MOD.rivalDay - g.lvl);
    }
    holidayMods();
  };

  // ================= holidays =================
  const dayM = () => S.day % 40;
  const xmasOn = () => { const m = dayM(); return (m === 38 || m === 39 || m === 0) && S.mode !== 'duel'; };
  const iftarOn = () => season() === 'ramadan';
  const eidOn = () => typeof hasEvent === 'function' && hasEvent('eid');
  function holidayMods(){
    if(!S || typeof season !== 'function') return;
    const h = S.hour;
    if(iftarOn()){ if(h >= 18 && h < 21) MOD.ped *= 1.4; else if(h >= 12 && h < 17) MOD.ped *= .85; }
    if(eidOn() && r10().sweets) MOD.willing *= 1.1;
    if(xmasOn()){ MOD.ped *= 1.15; MOD.willing *= 1.05; }
  }
  const _eod = endOfDay;
  endOfDay = function(){
    const sweets = eidOn() && r10().sweets;
    _eod.apply(this, arguments);
    if(sweets){ S.money -= 20; }
    if(!eidOn()) r10().sweets = false;
    if(dayM() === 38 && S.mode !== 'duel'){ toast(t('hd_xmas_now')); try{ celebrate(5); }catch(e){} log(t('hd_xmas_now')); }
    weeklyCheck();
  };
  let lastIftar = -1;
  function holidayHourly(){
    if(iftarOn() && Math.floor(S.hour) === 18 && lastIftar !== S.day){ lastIftar = S.day; toast(t('hd_iftar_now')); }
  }
  // header chips: sweets toggle during Eid, holiday labels, NG+ and weekly city
  let chips = null;
  function chipsTick(){
    const host = document.getElementById('alerts'); if(!host) return;
    if(!chips){ chips = document.createElement('span'); chips.id = 'r10Chips'; host.prepend(chips); }
    const parts = [];
    if(eidOn()) parts.push(`<div class="chip ${r10().sweets ? 'good' : ''}" onclick="toggleSweets()" title="${esc(t('hd_sweets_d'))}">${r10().sweets ? t('hd_sweets_on') : t('hd_sweets_off')}</div>`);
    if(iftarOn()) parts.push(`<div class="chip" title="${esc(t('hd_iftar_d'))}">${t('hd_iftar')}</div>`);
    if(xmasOn()) parts.push(`<div class="chip good" title="${esc(t('hd_xmas_d'))}">${t('hd_xmas')}</div>`);
    if(S.wkc) parts.push(`<div class="chip" onclick="openWeekly()">${t('wkc_chip', {w: S.wkc.key, d: Math.min(14, S.day)})}</div>`);
    if(S.ngp) parts.push(`<div class="chip" title="${esc(t('ngp_' + S.ngp.perk))}">${t('ngp_chip', {n: S.ngp.lvl})}</div>`);
    const html = parts.join('');
    if(chips._h !== html){ chips._h = html; chips.innerHTML = html; }
  }
  window.toggleSweets = () => { r10().sweets = !r10().sweets; toast(r10().sweets ? t('hd_sweets_on') : t('hd_sweets_off')); chipsTick(); };

  // 3D: Christmas market stalls + tree, iftar lanterns + table, sweets stall at the shop
  let A = null, xmasG = null, iftarG = null, sweetsG = null, lantMats = [], xmasMats = [];
  function sign(text, bg, fg, w = 3.2, h = .7){
    const l = A.label(512, 112, w, h, (x, cw, ch) => {
      x.fillStyle = bg; x.fillRect(0, 0, cw, ch); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(6, 6, cw - 12, ch - 12);
      x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = 60; x.font = `bold ${fs}px system-ui`; while(x.measureText(text).width > cw - 40 && fs > 20){ fs -= 4; x.font = `bold ${fs}px system-ui`; }
      x.fillText(text, cw / 2, ch / 2 + 2);
    });
    return l;
  }
  function stall(parent, x, z, roof, label){
    const g = new A.THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    A.box(2.4, .9, 1.2, '#8d6e63', 0, .45, 0, g);
    A.box(2.4, .08, 1.3, '#f5e6c8', 0, .93, 0, g);
    [-1.1, 1.1].forEach(px => [-.55, .55].forEach(pz => A.box(.1, 2.3, .1, '#5d4037', px, 1.15, pz, g)));
    const r = A.box(2.8, .12, 1.7, roof, 0, 2.35, 0, g); r.rotation.x = -.18;
    for(let i = 0; i < 5; i++) A.box(.28, .22, .28, ['#e53935', '#fdd835', '#43a047', '#fb8c00', '#8e24aa'][i], -.9 + i * .45, 1.08, .1, g);
    if(label){ const s = sign(label, '#1b5e20', '#ffd54f', 2.4, .5); s.mesh.position.set(0, 2.75, .62); g.add(s.mesh); g.userData.sign = s; }
    return g;
  }
  function tree(parent, x, z){
    const g = new A.THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    A.box(.3, .8, .3, '#5d4037', 0, .4, 0, g);
    const green = A.mat('#1b5e20');
    [[1.9, 1.3], [1.5, 2.2], [1.05, 3.0], [.6, 3.7]].forEach(([s, y]) => { const c = new A.THREE.Mesh(new A.THREE.ConeGeometry(s, 1.3, 10), green); c.position.y = y; c.castShadow = true; g.add(c); });
    const star = new A.THREE.Mesh(new A.THREE.OctahedronGeometry(.28), new A.THREE.MeshStandardMaterial({color: 0xffd740, emissive: 0xffd740, emissiveIntensity: 1})); star.position.y = 4.5; g.add(star); xmasMats.push(star.material);
    const cols = [0xff5252, 0xffd740, 0x40c4ff, 0xffffff];
    for(let i = 0; i < 22; i++){
      const a = i * 2.4, y = 1 + (i / 22) * 2.8, rr = 1.75 * (1 - (y - .7) / 3.6) + .05;
      const m = new A.THREE.MeshStandardMaterial({color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: .6}); xmasMats.push(m);
      const b = new A.THREE.Mesh(new A.THREE.SphereGeometry(.09, 8, 6), m); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b);
    }
    return g;
  }
  function build3d(){
    A = W3.api; const {THREE, scene} = A;
    const sx0 = A.SX0, sx1 = A.SX1;
    // Christmas market: a tree and three stalls along the sidewalk beside the shop
    xmasG = new THREE.Group(); scene.add(xmasG);
    tree(xmasG, sx0 - 3, 2.6);
    stall(xmasG, sx0 - 6.8, 2.4, '#c62828', t('hd_xmas_sign'));
    stall(xmasG, sx0 - 10.2, 2.4, '#2e7d32', '');
    xmasG.visible = false;
    // iftar: lanterns hanging along the shop front and a long table
    iftarG = new THREE.Group(); scene.add(iftarG);
    const lc = [0xffb300, 0xff7043, 0x26c6da, 0xab47bc];
    for(let x = sx0 - 11, i = 0; x <= sx1 + .5; x += 1.6, i++){
      const m = new THREE.MeshStandardMaterial({color: lc[i % 4], emissive: lc[i % 4], emissiveIntensity: .5, transparent: true, opacity: .92}); lantMats.push(m);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .42, 8), m); l.position.set(x, 4.9 - (i % 2) * .25, 1.6); iftarG.add(l);
      A.box(.02, .5 + (i % 2) * .25, .02, '#424242', x, 5.37 - (i % 2) * .12, 1.6, iftarG);
    }
    A.box(sx1 + .5 - (sx0 - 11), .03, .03, '#37474f', (sx1 + .5 + sx0 - 11) / 2, 5.62, 1.6, iftarG);   // the wire the lanterns hang from
    const tx = sx0 - 7.5;
    A.box(6, .1, 1.1, '#fafafa', tx, .9, 2.6, iftarG);
    [-2.8, 2.8].forEach(dx => [-.4, .4].forEach(dz => A.box(.1, .85, .1, '#6d4c41', tx + dx, .45, 2.6 + dz, iftarG)));
    for(let i = 0; i < 6; i++){ A.box(.35, .12, .35, ['#ffcc80', '#a1887f', '#ef9a9a'][i % 3], tx - 2.4 + i * .95, 1.01, 2.6, iftarG); }
    iftarG.visible = false;
    // Bayram sweets stall right by the door
    sweetsG = new THREE.Group(); scene.add(sweetsG);
    stall(sweetsG, sx0 - 6.8, 2.4, '#ad1457', t('hd_sweets_sign'));
    sweetsG.visible = false;
    W3.hooks.push(tick3d);
  }
  let signLang = null;
  function tick3d(dt, tnow){
    if(!A) return;
    const dk = A.darkness(S.hour);
    const x = xmasOn(), f = iftarOn(), sw = eidOn() && !!r10().sweets;
    xmasG.visible = x; iftarG.visible = f; sweetsG.visible = sw && !x;
    if(x) xmasMats.forEach((m, i) => m.emissiveIntensity = .4 + .8 * dk * (.6 + .4 * Math.sin(tnow * 2.5 + i)));
    if(f) lantMats.forEach((m, i) => m.emissiveIntensity = .25 + 1 * dk * (.8 + .2 * Math.sin(tnow * 1.5 + i)));
    if(signLang !== S.lang){
      signLang = S.lang;
      [xmasG, sweetsG].forEach((g, gi) => g.children.forEach(c => { const s = c.userData && c.userData.sign; if(s){ const txt = gi ? t('hd_sweets_sign') : t('hd_xmas_sign'); s.set(txt + S.lang, (cx, cw, ch) => { cx.fillStyle = gi ? '#ad1457' : '#1b5e20'; cx.fillRect(0, 0, cw, ch); cx.strokeStyle = '#ffd54f'; cx.lineWidth = 6; cx.strokeRect(6, 6, cw - 12, ch - 12); cx.fillStyle = '#ffd54f'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; let fs = 60; cx.font = `bold ${fs}px system-ui`; while(cx.measureText(txt).width > cw - 40 && fs > 20){ fs -= 4; cx.font = `bold ${fs}px system-ui`; } cx.fillText(txt, cw / 2, ch / 2 + 2); }); } }));
    }
    holidayHourly(); chipsTick();
  }

  // ================= this week's city =================
  function weekKey(d = new Date()){
    const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = x.getUTCDay() || 7;
    x.setUTCDate(x.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)), w = Math.ceil(((x - y0) / 864e5 + 1) / 7);
    return x.getUTCFullYear() + '-W' + String(w).padStart(2, '0');
  }
  function weekSeed(){ let h = 2166136261; for(const c of 'shataf' + weekKey()){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 999999 + 1; }

  const sum = s => { let h = 7; for(const c of s) h = (h * 31 + c.charCodeAt(0)) % 1679616; return h.toString(36).toUpperCase().padStart(4, '0'); };
  const makeCode = (key, score) => { const b = 'SHATAF-' + key + '-' + Math.max(0, Math.round(score)).toString(36).toUpperCase(); return b + '-' + sum(b); };
  function readCode(c){
    const m = String(c || '').trim().toUpperCase().match(/^SHATAF-(\d{4}-W\d{2})-([0-9A-Z]+)-([0-9A-Z]{4})$/); if(!m) return null;
    if(sum('SHATAF-' + m[1] + '-' + m[2]) !== m[3]) return null;
    return {key: m[1], score: parseInt(m[2], 36)};
  }
  function weeklyCheck(){
    const w = S.wkc; if(!w || w.done) return;
    if(S.day > 14){ w.done = true; w.score = Math.round(S.earned); save(); setTimeout(openWeekly, 1200); }
  }
  window.openWeekly = () => {
    const w = S.wkc; if(!w) return;
    let m = document.getElementById('wkcModal');
    if(!m){ m = document.createElement('div'); m.id = 'wkcModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); m.addEventListener('click', e => { if(e.target === m){ m.style.display = 'none'; paused = false; } }); }
    const score = w.done ? w.score : Math.round(S.earned), code = w.done ? makeCode(w.key, score) : '';
    m.querySelector('.mbox').innerHTML = `<h2>${w.done ? t('wkc_done', {w: w.key}) : t('wkc_btn') + ' · ' + w.key}</h2>
      <p>${w.done ? t('wkc_score', {p: fmt(score)}) : t('wkc_chip', {w: w.key, d: Math.min(14, S.day)}) + ' · ' + fmt(score)}</p>
      ${w.done ? `<div class="tfRow"><small class="muted">${t('wkc_code')}</small><div class="row"><code id="wkcCode">${code}</code><button class="btn ghost small2" id="wkcCopy">${t('copy')}</button></div></div>` : `<div class="muted">${t('wkc_d')}</div>`}
      <div class="tfRow"><small class="muted">${t('wkc_compare')}</small><div class="row"><input id="wkcIn" placeholder="${esc(t('wkc_ph'))}"><button class="btn gold small2" id="wkcGo">=</button></div><div id="wkcRes"></div></div>
      <div class="row center"><button class="btn green" onclick="document.getElementById('wkcModal').style.display='none';paused=false">${t('close')}</button></div>`;
    const cp = m.querySelector('#wkcCopy'); if(cp) cp.onclick = () => { try{ navigator.clipboard.writeText(code); }catch(e){} cp.textContent = t('copied'); };
    m.querySelector('#wkcGo').onclick = () => {
      const r = readCode(m.querySelector('#wkcIn').value), out = m.querySelector('#wkcRes');
      if(!r || r.key !== w.key){ out.textContent = t('wkc_bad'); return; }
      const a = fmt(score), b = fmt(r.score);
      out.textContent = score > r.score ? t('wkc_win', {a, b}) : score < r.score ? t('wkc_lose', {a, b}) : t('wkc_tie', {a});
    };
    m.style.display = 'flex'; paused = true;
  };

  // ================= screen reader =================
  const live = document.createElement('div'); live.id = 'srLive'; live.className = 'srOnly'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status');
  const alert = document.createElement('div'); alert.id = 'srAlert'; alert.className = 'srOnly'; alert.setAttribute('aria-live', 'assertive'); alert.setAttribute('role', 'alert');
  document.body.append(live, alert);
  const say = (msg, loud) => { const n = loud ? alert : live; n.textContent = ''; setTimeout(() => { n.textContent = msg; }, 30); };
  window.srSay = say;
  const _toast = toast;
  toast = function(msg, bad){ _toast.apply(this, arguments); try{ say(String(msg), !!bad); }catch(e){} };
  // icon-only buttons get a name, windows become dialogs, a newly opened window gets focus
  const autoName = b => {
    const oc = b.getAttribute('onclick') || '', raw = (b.textContent || '').trim();
    let m;
    if((m = oc.match(/setSpeed\((\d)\)/))) return m[1] === '0' ? t('ka_pause') : t('ka_s' + m[1]);
    if(/moveShelf/.test(oc)) return t('layout') + ' ' + (/,\s*-1\)/.test(oc) ? '◀' : '▶');
    if(/^[✕✖×]$/.test(raw) || /close/i.test(b.className)) return t('close');
    return b.title || b.getAttribute('data-tip') || '';
  };
  function a11yPass(){
    document.querySelectorAll('button:not([aria-label]), button[data-autolabel]').forEach(b => {
      const txt = (b.textContent || '').replace(/[\p{Extended_Pictographic}️‍✕✖×◀▶▲▼]/gu, '').trim();
      if(txt) return;
      const n = autoName(b);
      if(n && b.getAttribute('aria-label') !== n){ b.setAttribute('aria-label', n); b.setAttribute('data-autolabel', ''); }
    });
    document.querySelectorAll('.modal').forEach(m => {
      if(!m.hasAttribute('role')){ m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); }
      const open = m.style.display === 'flex';
      if(open && !m._wasOpen){ const h = m.querySelector('h2, h3'); if(h){ if(!h.id) h.id = 'dlg' + Math.random().toString(36).slice(2, 7); m.setAttribute('aria-labelledby', h.id); } if(!m.contains(document.activeElement) && !document.body.classList.contains('padMode')){ const f = m.querySelector('button, input, textarea, select'); if(f) try{ f.focus({preventScroll: true}); }catch(e){} } }
      m._wasOpen = open;
    });
  }
  setInterval(a11yPass, 700);

  // ================= controller: D-pad jumps between buttons =================
  const visible = el => { const r = el.getBoundingClientRect(); if(r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight; };
  function topLayer(){
    const open = [...document.querySelectorAll('.modal, #langPick')].filter(m => (m.id === 'langPick' || m.style.display === 'flex'));
    if(open.length) return open[open.length - 1];
    const side = document.getElementById('tabBody'); return side && visible(side) ? side.parentElement : document.body;
  }
  window.padSnap = (dir, pad) => {
    const root = topLayer();
    const list = [...root.querySelectorAll('button, .opt, input, select, [onclick]')].filter(b => !b.disabled && visible(b) && !b.closest('#padCursor'));
    if(!list.length) return false;
    list.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left; });
    let i = list.indexOf(document.querySelector('.padFocus'));
    if(i < 0){ i = list.findIndex(b => { const r = b.getBoundingClientRect(); return r.top + r.height / 2 >= pad.y; }); if(dir < 0) i--; else if(i < 0) i = 0; }
    else i += dir;
    i = (i + list.length) % list.length;
    const b = list[i];
    document.querySelectorAll('.padFocus').forEach(x => x.classList.remove('padFocus'));
    b.classList.add('padFocus'); b.scrollIntoView({block: 'nearest'});
    const r = b.getBoundingClientRect(); pad.x = r.left + r.width / 2; pad.y = r.top + r.height / 2;
    try{ b.focus({preventScroll: true}); }catch(e){}
    try{ say((b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 80)); }catch(e){}
    return true;
  };
  addEventListener('mousemove', e => { if(e.isTrusted) document.querySelectorAll('.padFocus').forEach(x => x.classList.remove('padFocus')); });
  // a Steam Deck sized screen with a pad gets the big layout
  const deck = () => document.body.classList.toggle('deckUI', document.body.classList.contains('padMode') || (innerWidth <= 1280 && innerHeight <= 820 && matchMedia('(pointer: coarse)').matches));
  setInterval(deck, 1000);

  // ================= start-up =================
  const _start = startGame;
  startGame = function(){
    applyPending();
    _start.apply(this, arguments);
    try{ build3d(); }catch(e){ console.warn('r10 3d', e); }
    awayCheck();
    if(window.applyLocalNames) applyLocalNames();
  };
})();
