// ============================================================
//  MORE LANGUAGES: French, Turkish, German, Urdu, Indonesian, Malay, Bengali
//  Every game string is translated in js/i18n-<lang>.js; anything missing
//  falls back to English. The 🌐 button opens a language picker.
// ============================================================
(function(){
  const LANGS = ['en', 'ar', 'fr', 'tr', 'de', 'ur', 'id', 'ms', 'bn'];
  window.LANG_NAMES = {en: 'English', ar: 'العربية', fr: 'Français', tr: 'Türkçe', de: 'Deutsch', ur: 'اردو', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', bn: 'বাংলা'};
  window.LANG_FLAGS = {en: '🇬🇧', ar: '🇯🇴', fr: '🇫🇷', tr: '🇹🇷', de: '🇩🇪', ur: '🇵🇰', id: '🇮🇩', ms: '🇲🇾', bn: '🇧🇩'};
  window.LANGS = LANGS;

  const FR = {
    title: 'Shataf Tycoon 3D', title_short: 'Shataf Tycoon', day: 'Jour', open: 'Magasin ouvert', closed_until: 'Fermé (ouvre à {h}h)', d_short: 'j',
    loan: 'Prêt', sound: 'Son', music: 'Musique', new_game: 'Nouvelle partie', cam_all: 'Toute la rue', cam_store: 'Magasin', cam_factory: 'Usines',
    help3d: '🖱️ Glisser pour tourner · clic droit pour déplacer · molette pour zoomer · cliquez sur le comptoir pour servir',
    t_dh: '{d}j {h}h', t_h: '{h}h', lvl: 'niv', maxed: 'Max', on: 'Oui', off: 'Non', close: 'Fermer', cost: 'coût', each: 'chacun', total: 'Total',
    tab_store: 'Magasin', tab_factories: 'Usines', tab_logistics: 'Camionnettes', tab_deals: 'Affaires', tab_city: 'Ville', tab_rival: 'Rival', tab_bank: 'Banque',
    tab_decor: 'Déco', tab_awards: 'Succès', tab_goals: 'Objectifs', tab_staff: 'Personnel', tab_supply: 'Fournisseurs', tab_research: 'Recherche',
    tab_export: 'Export', tab_stocks: 'Bourse', tab_social: 'Réseaux', tab_design: 'Création', tab_arcade: 'Mini-jeux', tab_projects: 'Projets',
    tab_museum: 'Musée', tab_duel: 'Duel', tab_empire: 'Empire', tab_stats: 'Stats', tab_ventures: 'Projets', tab_counter: 'Comptoir', tab_events: 'Événements',
    hub_shop: 'Magasin', hub_make: 'Usine', hub_trade: 'Affaires', hub_city: 'Ville', hub_money: 'Argent', hub_progress: 'Progrès', hub_new: 'NOUVEAU', hub_unlocked: 'Débloqué : {x}',
    ts_continue: 'Continuer', ts_new: 'Nouvelle partie', ts_load: 'Charger', ts_settings: 'Paramètres', ts_loading: 'Chargement de la ville…',
    ts_tag: 'Bâtissez un empire de la salle de bain, une shataf à la fois', ts_day: 'Jour {d}', ts_over: 'Faillite',
    ps_title: 'Pause', ps_resume: 'Reprendre', ps_save: 'Sauvegarder', ps_saved: 'Partie sauvegardée', ps_menu: 'Menu principal', ps_hint: 'Échap pour reprendre', menu: 'Menu',
    p_basic: 'Shataf basique', p_chrome: 'Shataf chromée', p_gold: 'Shataf dorée', p_smart: 'Shataf connectée', p_hose: 'Flexible de rechange',
    ps_basic: 'Basique', ps_chrome: 'Chromée', ps_gold: 'Dorée', ps_smart: 'Connectée',
    f1: 'Usine Un', f2: 'Usine Deux', f3: 'Usine Trois', sign_open: 'OUVERT', sign_closed: 'FERMÉ', sign_cashier: 'CAISSE', sign_click: 'CLIQUEZ POUR SERVIR',
    mode_campaign: 'Campagne', mode_classic: 'Classique', mode_sandbox: 'Bac à sable', mode_hard: 'Difficile', mode_duel: 'Duel à 2',
    season_spring: 'Printemps', season_summer: 'Été', season_autumn: 'Automne', season_winter: 'Hiver', season_ramadan: 'Ramadan',
    on_shelf: 'En rayon', market: 'Marché', rival_short: 'Rival', serve: 'Servir le client suivant', in_line: '{n} en attente', nobody: 'Personne n\'attend',
    mood_bargain: '😍 Affaire', mood_fair: '🙂 Correct', mood_pricey: '🤨 Cher', mood_exp: '😠 Trop cher', mood_ripoff: '😡 Arnaque',
    makes: 'Produit', upkeep: 'entretien', per_day: '/jour', wage: 'salaire', buy_for: 'Acheter — {p}', productivity: 'Productivité', producing: 'Produit',
    machines: 'Machines', warehouse: 'Entrepôt', mood: 'Moral', hire: 'Embaucher', let_go: 'Licencier', bonus: 'Prime', raise: 'Augmentation', night_shift: 'Équipe de nuit',
    van: 'Camionnette', offers: 'Offres de contrat', home_jobs: 'Installations à domicile', active_contracts: 'Contrats en cours', offer_expires: 'expire dans',
    accept: 'Accepter', decline: 'Refuser', ship: 'expédier', no_active: 'Aucun contrat en cours.', job_go: 'Allez l\'installer !', job_need: 'Pas en stock',
    no_job: 'Aucune installation pour le moment.', job_title: 'Installer une shataf chez {c}',
    trucks: 'Camions', rival_name: 'Shataf Rivale & Cie', you: 'Vous', them: 'Rival', buyout: 'Racheter', price_war: 'Guerre des prix', match_prices: 'Casser les prix',
    bank_title: 'Banque de la ville', max_loan: 'Plafond', interest: 'Intérêts', repay: 'Rembourser', repay_all: 'Tout rembourser', daily_costs: 'Payé chaque nuit',
    wages: 'Salaires', rent_upkeep: 'Loyer et entretien', buy_place: 'Acheter et placer — {p}', stop_removing: 'Arrêter', remove_mode: 'Retirer des objets (50 % remboursés)',
    decor_tip: 'Décorez votre magasin ! Chaque objet attire plus de passants.', ach_unlocked: 'Succès', ach_count: '{n}/{m} débloqués',
    accounts: '📒 Comptes', today: 'Aujourd\'hui', store_sales: 'Ventes', contract_sales: 'Contrats', materials: 'Matériaux', fuel: 'Carburant',
    income: 'Recettes', costs: 'Dépenses', profit: 'Bénéfice', yesterday: 'Hier (jour {d})', installs: 'Installations', refunds: 'Remboursements',
    // store name & style
    nm_title: '🏪 Nommez votre magasin', nm_d: 'Ce nom sera affiché sur la grande enseigne au-dessus de la porte.', nm_ph: 'ex. Shatafs Abou Ali',
    nm_save: 'L\'accrocher', nm_skip: 'Plus tard', nm_btn: '✏️ Renommer', nm_now: 'Votre magasin : {n}', nm_done: '🏪 Nouvelle enseigne : {n}',
    ss_title: '🎨 Enseigne et store', ss_d: 'Personnalisez la façade de votre magasin.', ss_colour: 'Couleur', ss_font: 'Lettrage', ss_logo: 'Logo', ss_awning: 'Store',
    ss_apply: 'Repeindre — {p}', ss_done: '🎨 Façade repeinte !', ss_same: 'C\'est déjà comme ça.',
    sf_title: '🏪 Façade', sf_neon: 'Néon', sf_neon_d: 'Brille autour de l\'enseigne la nuit. +2 % de clients le soir.',
    sf_display: 'Vitrine', sf_display_d: 'Une shataf dorée qui tourne sous les projecteurs. +3 % de clients.',
    sf_plaque: 'Plaque de fondation', sf_plaque_d: '« Fondé le jour 1 » près de la porte. +0,1★ une fois.',
    sf_up: 'Salle d\'exposition à l\'étage', sf_up_d: 'Un premier étage pour les modèles haut de gamme. +6 % de clients, Dorée et Connectée se vendent 10 % plus facilement.',
    sf_built: 'Construit', sf_buy: 'Construire — {p}', sf_got: '🏗️ {x} est prêt !', sf_est: 'FONDÉ JOUR 1', sf_showroom: 'SALLE D\'EXPO',
    // requests, courses, winter, sandbox
    rq_title: '📌 Demandes du quartier', rq_d: 'Vos habitués affichent leurs commandes ici. Ayez le stock en rayon avant la date et remettez-le pour un bon prix et une meilleure réputation.',
    rq_line: '{n} × {p} avant le jour {d}', rq_pay: 'Paie {p} · +★', rq_give: 'Remettre', rq_need: 'Il en faut {n} en rayon',
    rq_none: 'Pas encore de demandes — elles arrivent quand vos habitués vous connaissent.', rq_new: '📌 {w} a laissé une demande : {n} × {p}',
    rq_done: '📌 {w} est ravi ! +{p}', rq_late: '📌 La demande de {w} a expiré — il est allé ailleurs.',
    co_title: '🎯 Formations spécialisées', co_d: '{p} : l\'ouvrier part 3 jours et revient avec la spécialité choisie (et un niveau de plus).',
    co_away: 'en formation', co_has: 'déjà', co_log: '{n} commence une formation {x}.', co_done: '🎯 {n} est maintenant {x} !',
    trait_fast: 'Rapide', trait_careful: 'Soigneux', trait_tough: 'Robuste',
    wi_snow: '❄️ Neige ! Moins de clients, mais les tuyaux gèlent partout en ville.', wi_burst: '🥶 Tuyau éclaté chez {c} ! Urgence — salaire doublé.',
    wi_newyear: '🎆 Bonne année de la part de toute la rue !',
    sb_title: '🧪 Outils bac à sable', sb_time: 'Heure', sb_freeze: 'Figer le temps', sb_weather: 'Météo', sb_clear: 'Dégagé', sb_rain: 'Pluie', sb_sand: 'Tempête de sable',
    sb_snow: 'Neige', sb_season: 'Saison', sb_auto: 'Auto', sb_crowd: 'Faire venir la foule', sb_rep: 'Réputation 5★', sb_btn: '🧪 Outils',
    // systems
    wn_title: '🆕 Nouveautés de la {v}', wn_ok: 'On joue', up_new: '🆕 La version {v} est sortie !', up_get: 'Télécharger', up_later: 'Plus tard',
    sl_saved: 'Sauvegardé {d}', gp_on: '🎮 Manette connectée — stick gauche pour le pointeur, A pour cliquer', gp_off: '🎮 Manette déconnectée', gp_help: '🎮 Manette',
    wn_1: '🎨 Personnalisez l\'enseigne et le store : couleurs, lettrage et logo (onglet Déco)',
    wn_2: '🏪 Façade : néon, vitrine, plaque de fondation — et une salle d\'exposition à l\'étage',
    wn_3: '📌 Demandes du quartier : vos habitués passent commande avec une date limite (onglet Affaires)',
    wn_4: '🎯 Formations spécialisées : choisissez ce qu\'apprennent vos ouvriers (onglet Personnel)',
    wn_5: '❄️ Hiver : jours de neige, tuyaux éclatés et illuminations du Nouvel An',
    wn_6: '🧪 Outils bac à sable : heure, météo, saison, foule', wn_7: '🎮 Manettes et 🌐 français et turc',
    sc_title: 'Scénarios', ct_title: '🎮 Commandes et affichage', ct_full: 'Plein écran',
  };

  const TR = {
    title: 'Shataf Tycoon 3D', title_short: 'Shataf Tycoon', day: 'Gün', open: 'Dükkân açık', closed_until: 'Kapalı ({h}:00\'da açılır)', d_short: 'g',
    loan: 'Kredi', sound: 'Ses', music: 'Müzik', new_game: 'Yeni oyun', cam_all: 'Bütün sokak', cam_store: 'Dükkân', cam_factory: 'Fabrikalar',
    help3d: '🖱️ Döndürmek için sürükle · taşımak için sağ tık · yakınlaştırmak için tekerlek · servis için tezgâha tıkla',
    t_dh: '{d}g {h}s', t_h: '{h}s', lvl: 'sv', maxed: 'Maks', on: 'Açık', off: 'Kapalı', close: 'Kapat', cost: 'maliyet', each: 'tanesi', total: 'Toplam',
    tab_store: 'Dükkân', tab_factories: 'Fabrikalar', tab_logistics: 'Kamyonetler', tab_deals: 'Anlaşmalar', tab_city: 'Şehir', tab_rival: 'Rakip', tab_bank: 'Banka',
    tab_decor: 'Dekor', tab_awards: 'Başarımlar', tab_goals: 'Hedefler', tab_staff: 'Personel', tab_supply: 'Tedarikçiler', tab_research: 'Araştırma',
    tab_export: 'İhracat', tab_stocks: 'Borsa', tab_social: 'Sosyal', tab_design: 'Tasarım', tab_arcade: 'Mini oyunlar', tab_projects: 'Projeler',
    tab_museum: 'Müze', tab_duel: 'Düello', tab_empire: 'İmparatorluk', tab_stats: 'İstatistik', tab_ventures: 'Girişimler', tab_counter: 'Tezgâh', tab_events: 'Olaylar',
    hub_shop: 'Dükkân', hub_make: 'Fabrika', hub_trade: 'İş', hub_city: 'Şehir', hub_money: 'Para', hub_progress: 'İlerleme', hub_new: 'YENİ', hub_unlocked: 'Açıldı: {x}',
    ts_continue: 'Devam et', ts_new: 'Yeni oyun', ts_load: 'Oyun yükle', ts_settings: 'Ayarlar', ts_loading: 'Şehir yükleniyor…',
    ts_tag: 'Banyo imparatorluğunu kur, her seferinde bir taharet musluğu', ts_day: 'Gün {d}', ts_over: 'İflas',
    ps_title: 'Duraklatıldı', ps_resume: 'Devam et', ps_save: 'Kaydet', ps_saved: 'Oyun kaydedildi', ps_menu: 'Ana menü', ps_hint: 'Devam için Esc', menu: 'Menü',
    p_basic: 'Basit Shataf', p_chrome: 'Krom Shataf', p_gold: 'Altın Shataf', p_smart: 'Akıllı Shataf', p_hose: 'Yedek hortum',
    ps_basic: 'Basit', ps_chrome: 'Krom', ps_gold: 'Altın', ps_smart: 'Akıllı',
    f1: 'Birinci Fabrika', f2: 'İkinci Fabrika', f3: 'Üçüncü Fabrika', sign_open: 'AÇIK', sign_closed: 'KAPALI', sign_cashier: 'KASA', sign_click: 'SERVİS İÇİN TIKLA',
    mode_campaign: 'Hikâye', mode_classic: 'Klasik', mode_sandbox: 'Serbest mod', mode_hard: 'Zor', mode_duel: '2 kişilik düello',
    season_spring: 'İlkbahar', season_summer: 'Yaz', season_autumn: 'Sonbahar', season_winter: 'Kış', season_ramadan: 'Ramazan',
    on_shelf: 'Rafta', market: 'Piyasa', rival_short: 'Rakip', serve: 'Sıradaki müşteriye hizmet et', in_line: 'Sırada {n} kişi', nobody: 'Bekleyen yok',
    mood_bargain: '😍 Kelepir', mood_fair: '🙂 Makul', mood_pricey: '🤨 Pahalı', mood_exp: '😠 Çok pahalı', mood_ripoff: '😡 Kazık',
    makes: 'Üretir', upkeep: 'bakım', per_day: '/gün', wage: 'maaş', buy_for: 'Satın al — {p}', productivity: 'Verimlilik', producing: 'Üretiliyor',
    machines: 'Makineler', warehouse: 'Depo', mood: 'Moral', hire: 'İşe al', let_go: 'Çıkar', bonus: 'Prim', raise: 'Zam', night_shift: 'Gece vardiyası',
    van: 'Kamyonet', offers: 'Sözleşme teklifleri', home_jobs: 'Ev montaj işleri', active_contracts: 'Aktif sözleşmeler', offer_expires: 'bitiş',
    accept: 'Kabul et', decline: 'Reddet', ship: 'gönder', no_active: 'Aktif sözleşme yok.', job_go: 'Gidip tak!', job_need: 'Stokta yok',
    no_job: 'Şu an montaj işi yok.', job_title: '{c} için shataf tak',
    trucks: 'Tedarik kamyonları', rival_name: 'Rakip Shataf A.Ş.', you: 'Sen', them: 'Rakip', buyout: 'Satın al', price_war: 'Fiyat savaşı', match_prices: 'Fiyat kır',
    bank_title: 'Şehir Bankası', max_loan: 'Kredi limiti', interest: 'Faiz', repay: 'Öde', repay_all: 'Hepsini öde', daily_costs: 'Her gece ödenir',
    wages: 'Maaşlar', rent_upkeep: 'Kira ve bakım', buy_place: 'Al ve yerleştir — {p}', stop_removing: 'Kaldırmayı bitir', remove_mode: 'Eşya kaldır (%50 iade)',
    decor_tip: 'Dükkânını süsle! Her eşya daha çok yoldan geçeni içeri çeker.', ach_unlocked: 'Başarım', ach_count: '{n}/{m} açıldı',
    accounts: '📒 Hesaplar', today: 'Bugün', store_sales: 'Dükkân satışı', contract_sales: 'Sözleşmeler', materials: 'Malzeme', fuel: 'Yakıt',
    income: 'Gelir', costs: 'Gider', profit: 'Kâr', yesterday: 'Dün ({d}. gün)', installs: 'Montajlar', refunds: 'İadeler',
    nm_title: '🏪 Dükkânına isim ver', nm_d: 'Bu isim kapının üstündeki büyük tabelaya yazılacak.', nm_ph: 'ör. Ebu Ali Shataf',
    nm_save: 'As', nm_skip: 'Sonra', nm_btn: '✏️ Adını değiştir', nm_now: 'Dükkânın: {n}', nm_done: '🏪 Yeni tabela: {n}',
    ss_title: '🎨 Tabela ve tente', ss_d: 'Dükkânının cephesini kendine göre yap.', ss_colour: 'Renk', ss_font: 'Yazı', ss_logo: 'Logo', ss_awning: 'Tente',
    ss_apply: 'Boya — {p}', ss_done: '🎨 Cephe yeni boyandı!', ss_same: 'Zaten böyle görünüyor.',
    sf_title: '🏪 Dükkân cephesi', sf_neon: 'Neon çerçeve', sf_neon_d: 'Karanlıkta tabelanın etrafında parlar. Gece +%2 müşteri.',
    sf_display: 'Vitrin', sf_display_d: 'Işıklar altında dönen altın bir shataf. +%3 müşteri.',
    sf_plaque: 'Kuruluş plaketi', sf_plaque_d: 'Kapının yanında "Kuruluş: 1. gün". +0,1★ bir kez.',
    sf_up: 'Üst kat teşhir salonu', sf_up_d: 'Lüks modeller için ikinci kat. +%6 müşteri, Altın ve Akıllı %10 daha kolay satılır.',
    sf_built: 'Yapıldı', sf_buy: 'İnşa et — {p}', sf_got: '🏗️ {x} hazır!', sf_est: 'KURULUŞ 1. GÜN', sf_showroom: 'TEŞHİR SALONU',
    rq_title: '📌 Mahalle siparişleri', rq_d: 'Müdavimlerin siparişlerini buraya asar. Tarihe kadar rafta stok olsun, teslim et; iyi para ve daha iyi itibar kazan.',
    rq_line: '{d}. güne kadar {n} × {p}', rq_pay: '{p} öder · +★', rq_give: 'Teslim et', rq_need: 'Rafta {n} tane lazım',
    rq_none: 'Henüz sipariş yok — müdavimlerin seni tanıdıkça gelir.', rq_new: '📌 {w} bir sipariş astı: {n} × {p}',
    rq_done: '📌 {w} çok memnun! +{p}', rq_late: '📌 {w} adlı müşterinin siparişi zaman aşımına uğradı — başka yere gitti.',
    co_title: '🎯 Uzmanlık kursları', co_d: '{p}: işçi 3 gün kursa gider ve seçtiğin uzmanlıkla (ve bir seviye fazlasıyla) döner.',
    co_away: 'kursta', co_has: 'zaten', co_log: '{n} {x} kursuna başladı.', co_done: '🎯 {n} artık {x}!',
    trait_fast: 'Hızlı', trait_careful: 'Dikkatli', trait_tough: 'Dayanıklı',
    wi_snow: '❄️ Kar! Müşteri az, ama şehirde borular donuyor.', wi_burst: '🥶 {c} evinde boru patladı! Acil iş — çift ücret.',
    wi_newyear: '🎆 Bütün sokaktan mutlu yıllar!',
    sb_title: '🧪 Serbest mod araçları', sb_time: 'Saat', sb_freeze: 'Zamanı dondur', sb_weather: 'Hava', sb_clear: 'Açık', sb_rain: 'Yağmur', sb_sand: 'Kum fırtınası',
    sb_snow: 'Kar', sb_season: 'Mevsim', sb_auto: 'Otomatik', sb_crowd: 'Kalabalık çağır', sb_rep: '5★ itibar', sb_btn: '🧪 Araçlar',
    wn_title: '🆕 {v} sürümünde yenilikler', wn_ok: 'Hadi oynayalım', up_new: '🆕 {v} sürümü çıktı!', up_get: 'İndir', up_later: 'Sonra',
    sl_saved: 'Kaydedildi {d}', gp_on: '🎮 Oyun kolu bağlandı — sol çubuk imleci oynatır, A tıklar', gp_off: '🎮 Oyun kolu ayrıldı', gp_help: '🎮 Oyun kolu',
    wn_1: '🎨 Tabela ve tenteyi süsle: renkler, yazı ve logo (Dekor sekmesi)',
    wn_2: '🏪 Cephe: neon, vitrin, kuruluş plaketi — ve üst kat teşhir salonu',
    wn_3: '📌 Mahalle siparişleri: müdavimlerin süreli sipariş verir (Anlaşmalar sekmesi)',
    wn_4: '🎯 Uzmanlık kursları: işçilerin ne öğreneceğini seç (Personel sekmesi)',
    wn_5: '❄️ Kış: karlı günler, patlayan borular ve yılbaşı ışıkları',
    wn_6: '🧪 Serbest mod araçları: saat, hava, mevsim, kalabalık', wn_7: '🎮 Oyun kolu desteği ve 🌐 Fransızca ve Türkçe',
    sc_title: 'Senaryolar', ct_title: '🎮 Kontroller ve ekran', ct_full: 'Tam ekran',
  };
  // the full translations (js/i18n-fr.js, -tr.js, -de.js) win over the short lists above
  const DICT = {fr: Object.assign({}, FR, window.STR_FR || {}), tr: Object.assign({}, TR, window.STR_TR || {}), de: Object.assign({}, window.STR_DE || {}),
    ur: Object.assign({}, window.STR_UR || {}), id: Object.assign({}, window.STR_ID || {}), ms: Object.assign({}, window.STR_MS || {}), bn: Object.assign({}, window.STR_BN || {})};
  window.LANG_DICT = DICT;

  const _t = t;
  t = function(key, vars = {}){
    const d = typeof S !== 'undefined' && S && DICT[S.lang];
    if(d && d[key] !== undefined) return d[key].replace(/\{(\w+)\}/g, (_, n) => vars[n] !== undefined ? vars[n] : '');
    return _t(key, vars);
  };
  window.t = t;

  // the title screen was drawn before this file loaded: redraw it in the saved language
  if(typeof S !== 'undefined' && S && DICT[S.lang] && window.renderTitle) try{ renderTitle(); }catch(e){}

  // 🌐 opens a picker with every language; after() redraws whatever screen asked (title, new game…)
  function applyLang(code, after){
    S.lang = code;
    if(window.applyLocalNames) applyLocalNames();
    if(typeof renderAll === 'function') renderAll();
    if(typeof after === 'function') try{ after(); }catch(e){}
    else if(document.body.classList.contains('titleUp') && window.renderTitle) try{ renderTitle(); }catch(e){}
  }
  window.setLang = applyLang;
  toggleLang = function(after){
    const old = document.getElementById('langPick'); if(old){ old.remove(); return; }
    const box = document.createElement('div');
    box.id = 'langPick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Language');
    box.innerHTML = '<div class="lpCard"><div class="lpHead">🌐 Language · اللغة</div><div class="lpGrid">' +
      LANGS.map(c => '<button class="lpBtn' + (c === S.lang ? ' on' : '') + '" data-l="' + c + '" lang="' + c + '"' + (c === 'ar' || c === 'ur' ? ' dir="rtl"' : '') + '><span>' + LANG_FLAGS[c] + '</span>' + LANG_NAMES[c] + '</button>').join('') +
      '</div></div>';
    box.addEventListener('click', e => {
      const b = e.target.closest('.lpBtn');
      if(b) applyLang(b.dataset.l, after);
      if(b || e.target === box) box.remove();
    });
    box.addEventListener('keydown', e => { if(e.key === 'Escape'){ e.stopPropagation(); box.remove(); } });
    document.body.appendChild(box);
    const cur = box.querySelector('.lpBtn.on'); if(cur) cur.focus();
  };
  window.toggleLang = toggleLang;
})();
