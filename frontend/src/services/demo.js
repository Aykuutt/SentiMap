// Demo modu: sunum ve deneme için tek tıkla dolu örnekler.
// Demo işletmenin adı "(Demo)" içerir; demo gezi planı "Demo planı" olarak işaretlenir.
import { api } from './api';

export const DEMO_BUSINESS = 'Moda Kahve (Demo)';

export const DEMO_COMPETITORS = {
  status: 'ready',
  ranking: [
    { id: 'demo-1', rank: 1, name: 'Kalamış Roastery', rating: 4.8, pros: ['nitelikli kahve', 'sakin ortam'], cons: ['fiyatlar yüksek'] },
    { id: 'demo-2', rank: 2, name: DEMO_BUSINESS, rating: 4.6, is_target: true, pros: ['taze kruvasan', 'güler yüzlü ekip'], cons: ['hafta sonu kalabalık', 'priz sayısı'] },
    { id: 'demo-3', rank: 3, name: 'Moda Fırın & Kafe', rating: 4.4, pros: ['kahvaltı tabağı', 'bahçe'], cons: ['servis yavaş'] },
    { id: 'demo-4', rank: 4, name: 'Bahariye Espresso Bar', rating: 4.2, pros: ['hızlı servis', 'merkezi konum'], cons: ['oturma alanı dar'] },
  ],
  summary: 'Örnek veri: Bölgenizdeki 4 kafe arasında 2. sıradasınız. Kruvasan ve ekip ilgisi öne çıkarken, hafta sonu yoğunluğu ve priz sayısı iyileştirme alanı olarak görünüyor.',
};

const DEMO_REVIEWS = [
  ['Ayşe', 5, 'Kahveler çok taze ve lezzetli, çalışanlar güler yüzlü. Kesinlikle tekrar geleceğiz.', '2 hafta önce'],
  ['Burak', 5, 'Mekan ferah ve temiz, fiyatlar da gayet uygun. Tavsiye ederim.', '2 hafta önce'],
  ['Selin', 4, 'Tatlılar harika ama hafta sonu biraz bekledik.', '2 hafta önce'],
  ['Emre', 2, 'Sipariş geç geldi, çay soğuktu. Garson da ilgisizdi.', '12 gün önce'],
  ['Gizem', 5, 'Muazzam bir kahvaltı, her şey taze. Personel çok nazik.', '10 gün önce'],
  ['Kaan', 3, 'Fena değil ama porsiyonlar az, bu fiyata biraz pahalı.', '9 gün önce'],
  ['Merve', 1, 'Hiç iyi değil, yemekler lezzetsizdi. Tavsiye etmiyorum.', '8 gün önce'],
  ['Onur', 4, 'Ortam huzurlu ve sessiz, çalışmak için ideal. Wifi biraz yavaş.', '7 gün önce'],
  ['Ece', 2, 'Masalar kirli, servis çok yavaştı. Hayal kırıklığı.', '6 gün önce'],
  ['Tolga', 5, 'Şahane bir yer, latte efsane! Barista çok samimi.', '5 gün önce'],
  ['Derya', 3, 'Kahve iyiydi ama mekan çok gürültülü ve dar.', '4 gün önce'],
  ['Arda', 5, 'Bayıldım, cheesecake mükemmel. Tekrar gelirim.', '3 gün önce'],
  ['Pınar', 1, 'Rezalet bir deneyim, sipariş yanlış geldi ve garson kaba davrandı.', '2 gün önce'],
  ['Kerem', 4, 'Lezzetli ve doyurucu, sadece biraz bekledik.', 'dün'],
  ['Nazlı', 2, 'Kahve bayat ve soğumuştu, beğenmedim.', 'bugün'],
].map(([author_name, rating, text, relative_time_description]) => ({ author_name, rating, text, relative_time_description }));

/** Demo işletme: 15 yorum + son 3 haftaya yayılmış 8 QR geri bildirimi. */
export const startBusinessDemo = async () => {
  const bizKey = `manual::${DEMO_BUSINESS}`;
  localStorage.setItem(`sentimap_manual_reviews::${DEMO_BUSINESS}`, JSON.stringify(DEMO_REVIEWS));
  localStorage.removeItem(`sentimap_actions_done::${bizKey}`);
  try {
    const page = await api.createDemoFeedbackPage({ name: DEMO_BUSINESS, category: 'Kafe' });
    localStorage.setItem(`sentimap_feedback::${bizKey}`, JSON.stringify({ code: page.code, owner_token: page.owner_token }));
  } catch {
    localStorage.removeItem(`sentimap_feedback::${bizKey}`); // backend kapalıysa QR olmadan devam
  }
  const { user } = await api.login({ role: 'business', businessId: null, businessName: DEMO_BUSINESS, businessCategory: 'Kafe' });
  return user;
};

// --- Demo gezi planı: İstanbul'un gerçek mekanları (fiyatlar sık değiştiği için yazılmadı) ---
const stop = (step, name, category, description, duration, best_time, latitude, longitude, transit_lines, transportation_to_next, alternative_restaurants = []) => ({
  step, name, category, description, duration, cost: '', best_time, latitude, longitude, transit_lines, transportation_to_next, alternative_restaurants,
});

const DEMO_PLAN = {
  city_name: 'İstanbul',
  source: 'demo',
  summary_text: 'Tarihi Yarımada, Galata ve Kadıköy’ü kapsayan, toplu taşımayla rahatça gezilebilen bir gün.',
  share_message: 'İstanbul gezi planım (Mekanly)',
  route_options: [
    {
      option_id: 1,
      option_name: 'Tarihi Yarımada klasikleri',
      summary_text: 'Bizans ve Osmanlı mirasının kalbinde, yürüme mesafesinde duraklar.',
      itinerary: [
        stop(1, 'Ayasofya', 'Tarih', 'Bizans ve Osmanlı dönemlerinin izlerini taşıyan, şehrin simgesi. Sabah erken gidip kalabalıktan kaçının.', '1 saat', '09:00 – 10:00', 41.0086, 28.9802, ['T1 Tramvay – Sultanahmet'], 'Yürüyerek ~3 dk'),
        stop(2, 'Yerebatan Sarnıcı', 'Tarih', 'Yüzlerce sütunlu yer altı sarnıcı; serin ve etkileyici bir mola.', '45 dk', '10:15 – 11:00', 41.0084, 28.9779, ['T1 Tramvay – Sultanahmet'], 'Yürüyerek ~5 dk'),
        stop(3, 'Sultanahmet Camii', 'Tarih', 'Mavi çinileriyle ünlü cami; namaz vakitlerinde ziyaret kısıtlı olabilir.', '40 dk', '11:15 – 12:00', 41.0054, 28.9768, ['T1 Tramvay – Sultanahmet'], 'Yürüyerek ~8 dk', ['Sultanahmet köftecileri']),
        stop(4, 'Topkapı Sarayı', 'Tarih', 'Osmanlı padişahlarının yüzyıllarca yaşadığı saray; Harem bölümü ayrı bilet gerektirebilir. Müzekart geçerli.', '2,5 saat', '13:00 – 15:30', 41.0115, 28.9834, ['T1 Tramvay – Gülhane'], 'Tramvayla ~10 dk + yürüyüş'),
        stop(5, 'Kapalıçarşı', 'Alışveriş', 'Dünyanın en eski kapalı çarşılarından; pazarlık yapmayı unutmayın. Pazar günleri kapalı.', '1,5 saat', '16:00 – 17:30', 41.0107, 28.9681, ['T1 Tramvay – Beyazıt-Kapalıçarşı'], ''),
      ],
    },
    {
      option_id: 2,
      option_name: 'Karaköy ve Galata: lezzet ve sanat',
      summary_text: 'Kahvaltı, çağdaş sanat ve şehrin en iyi manzaralarından biri.',
      itinerary: [
        stop(1, 'Karaköy’de kahvaltı', 'Gastronomi', 'Karaköy’ün ara sokaklarında kahvaltı ve üçüncü dalga kahveciler.', '1,5 saat', '09:00 – 10:30', 41.0225, 28.9770, ['T1 Tramvay – Karaköy'], 'Yürüyerek ~7 dk', ['Karaköy güllaççıları', 'Börekçiler']),
        stop(2, 'İstanbul Modern', 'Sanat ve kültür', 'Türkiye’nin çağdaş sanat müzesi; Boğaz manzaralı bina.', '2 saat', '10:45 – 12:45', 41.0266, 28.9830, ['T1 Tramvay – Tophane'], 'Yürüyerek ~15 dk'),
        stop(3, 'Galata Kulesi', 'Tarih', 'Şehrin 360 derece manzarası; gün batımına yakın saatler çok kalabalık olabilir.', '1 saat', '13:30 – 14:30', 41.0256, 28.9741, ['M2 Metro – Şişhane'], 'Yürüyerek ~10 dk'),
        stop(4, 'İstiklal Caddesi', 'Alışveriş', 'Pasajlar, kitapçılar ve tarihi tramvayıyla canlı cadde.', '2 saat', '15:00 – 17:00', 41.0340, 28.9780, ['M2 Metro – Taksim', 'Nostaljik tramvay'], ''),
      ],
    },
    {
      option_id: 3,
      option_name: 'Kadıköy ve Moda: sakin rota',
      summary_text: 'Vapurla Asya yakasına geçip çarşı, sokak sanatı ve sahil.',
      itinerary: [
        stop(1, 'Kadıköy Çarşısı', 'Gastronomi', 'Balıkçılar, şarküteriler ve esnaf lokantalarıyla dolu çarşı.', '1,5 saat', '11:00 – 12:30', 40.9905, 29.0250, ['Vapur – Kadıköy İskelesi'], 'Yürüyerek ~10 dk', ['Çarşıdaki esnaf lokantaları']),
        stop(2, 'Yeldeğirmeni', 'Sanat ve kültür', 'Duvar resimleri ve küçük kafeleriyle bilinen semt.', '1 saat', '12:45 – 13:45', 40.9960, 29.0300, ['Yürüyüş'], 'Yürüyerek ~20 dk'),
        stop(3, 'Moda Sahili', 'Doğa', 'Gün batımında yürüyüş ve çay için şehrin en sevilen sahillerinden.', '2 saat', '17:00 – 19:00', 40.9790, 29.0260, ['Kadıköy–Moda nostaljik tramvay'], ''),
      ],
    },
  ],
};

const DEMO_PREFS = {
  city_name: 'İstanbul', city_lat: 41.01, city_lng: 28.97, days_count: 1, tempo: 'Dengeli', companion: 'Arkadaşlarla',
  is_student: true, budget: 'Ekonomik', transit_modes: ['Toplu taşıma', 'Yürüyüş'], interests: ['Tarih', 'Gastronomi', 'Sanat ve kültür'],
  food_categories: ['Geleneksel Türk'], accommodation: '',
};

/** Demo gezgin: gerçek mekanlarla hazırlanmış İstanbul planı. */
export const startTripDemo = async () => {
  localStorage.setItem(
    'sentimap_trip',
    JSON.stringify({
      prefs: DEMO_PREFS,
      plan: DEMO_PLAN,
      routeId: 1,
      messages: [
        { id: 'welcome', role: 'assistant', text: 'Merhaba, ben Mekanly gezi asistanı. Planınızı yazarak değiştirebilirsiniz: “daha ekonomik olsun”, “müze ekle” gibi.' },
        { id: 'demo-1', role: 'assistant', text: 'İstanbul için 3 rota hazırladım: **Tarihi Yarımada**, **Karaköy ve Galata** ve **Kadıköy ve Moda**. Duraklara tıklayarak ayrıntıları görebilirsiniz.' },
      ],
    })
  );
  localStorage.setItem('sentimap_customer_section', 'trip');
  const { user } = await api.login({ role: 'customer', name: 'Demo Gezgin' });
  return user;
};
