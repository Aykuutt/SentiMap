// GezginAsistan seçenekleri ve 81 il (gezgin-asistan projesinden taşındı, sadeleştirildi)
import {
  Landmark, Moon, Mountain, Palette, ShoppingBag, Sparkles, Trees, UtensilsCrossed, Coffee, Waves,
} from 'lucide-react';

// [il adı, enlem, boylam]
export const PROVINCES = [
  ['Adana', 37.00, 35.32],
  ['Adıyaman', 37.76, 38.27],
  ['Afyonkarahisar', 38.75, 30.54],
  ['Ağrı', 39.72, 43.05],
  ['Amasya', 40.65, 35.83],
  ['Ankara', 39.93, 32.85],
  ['Antalya', 36.89, 30.70],
  ['Artvin', 41.18, 41.82],
  ['Aydın', 37.84, 27.84],
  ['Balıkesir', 39.64, 27.88],
  ['Bilecik', 40.14, 29.97],
  ['Bingöl', 38.88, 40.49],
  ['Bitlis', 38.40, 42.10],
  ['Bolu', 40.73, 31.60],
  ['Burdur', 37.72, 30.28],
  ['Bursa', 40.18, 29.06],
  ['Çanakkale', 40.15, 26.41],
  ['Çankırı', 40.60, 33.61],
  ['Çorum', 40.54, 34.95],
  ['Denizli', 37.77, 29.08],
  ['Diyarbakır', 37.91, 40.23],
  ['Edirne', 41.67, 26.55],
  ['Elazığ', 38.67, 39.22],
  ['Erzincan', 39.73, 39.49],
  ['Erzurum', 39.90, 41.27],
  ['Eskişehir', 39.77, 30.52],
  ['Gaziantep', 37.06, 37.38],
  ['Giresun', 40.91, 38.38],
  ['Gümüşhane', 40.45, 39.48],
  ['Hakkari', 37.57, 43.73],
  ['Hatay', 36.20, 36.16],
  ['Isparta', 37.76, 30.55],
  ['Mersin', 36.80, 34.63],
  ['İstanbul', 41.01, 28.97],
  ['İzmir', 38.42, 27.14],
  ['Kars', 40.60, 43.09],
  ['Kastamonu', 41.37, 33.77],
  ['Kayseri', 38.73, 35.48],
  ['Kırklareli', 41.73, 27.22],
  ['Kırşehir', 39.14, 34.16],
  ['Kocaeli', 40.76, 29.91],
  ['Konya', 37.87, 32.48],
  ['Kütahya', 39.42, 29.98],
  ['Malatya', 38.35, 38.31],
  ['Manisa', 38.61, 27.42],
  ['Kahramanmaraş', 37.58, 36.93],
  ['Mardin', 37.31, 40.73],
  ['Muğla', 37.21, 28.36],
  ['Muş', 38.73, 41.49],
  ['Nevşehir', 38.62, 34.71],
  ['Niğde', 37.96, 34.67],
  ['Ordu', 40.98, 37.87],
  ['Rize', 41.02, 40.51],
  ['Sakarya', 40.75, 30.38],
  ['Samsun', 41.29, 36.33],
  ['Siirt', 37.92, 41.94],
  ['Sinop', 42.02, 35.15],
  ['Sivas', 39.74, 37.01],
  ['Tekirdağ', 40.97, 27.51],
  ['Tokat', 40.31, 36.55],
  ['Trabzon', 41.00, 39.71],
  ['Tunceli', 39.10, 39.54],
  ['Şanlıurfa', 37.15, 38.79],
  ['Uşak', 38.68, 29.40],
  ['Van', 38.50, 43.38],
  ['Yozgat', 39.81, 34.80],
  ['Zonguldak', 41.45, 31.79],
  ['Aksaray', 38.36, 34.02],
  ['Bayburt', 40.25, 40.22],
  ['Karaman', 37.17, 33.22],
  ['Kırıkkale', 39.84, 33.51],
  ['Batman', 37.88, 41.12],
  ['Şırnak', 37.51, 42.45],
  ['Bartın', 41.63, 32.33],
  ['Ardahan', 41.11, 42.70],
  ['Iğdır', 39.91, 44.04],
  ['Yalova', 40.65, 29.27],
  ['Karabük', 41.20, 32.62],
  ['Kilis', 36.71, 37.11],
  ['Osmaniye', 37.07, 36.24],
  ['Düzce', 40.84, 31.16],
].map(([name, lat, lng]) => ({ name, lat, lng }));

export const POPULAR_CITIES = ['İstanbul', 'İzmir', 'Ankara', 'Antalya', 'Nevşehir', 'Mardin', 'Trabzon', 'Gaziantep', 'Muğla', 'Bursa'];

// Kartpostal renkleri ve kısa tanım (popüler şehirler için)
export const CITY_CARDS = {
  İstanbul: { a: 'blue', b: 'purple', tagline: 'Boğaz ve tarihi yarımada' },
  İzmir: { a: 'teal', b: 'blue', tagline: 'Kordon ve Ege esintisi' },
  Ankara: { a: 'indigo', b: 'gray', tagline: 'Müzeler ve başkent' },
  Antalya: { a: 'orange', b: 'teal', tagline: 'Kaleiçi ve sahiller' },
  Nevşehir: { a: 'pink', b: 'orange', tagline: 'Kapadokya vadileri' },
  Mardin: { a: 'brown', b: 'orange', tagline: 'Taş evler, Mezopotamya' },
  Trabzon: { a: 'green', b: 'teal', tagline: 'Yaylalar ve Sümela' },
  Gaziantep: { a: 'red', b: 'orange', tagline: 'Gastronomi başkenti' },
  Muğla: { a: 'blue', b: 'green', tagline: 'Koylar ve antik kentler' },
  Bursa: { a: 'green', b: 'indigo', tagline: 'Uludağ ve Osmanlı mirası' },
};

const HUES = ['blue', 'purple', 'teal', 'orange', 'pink', 'green', 'indigo', 'red'];
// Popüler olmayan şehirler için ada göre sabit bir renk çifti
export const cityColors = (name = '') => {
  if (CITY_CARDS[name]) return CITY_CARDS[name];
  const h = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return { a: HUES[h % HUES.length], b: HUES[(h + 3) % HUES.length] };
};

// Durak kategorisi -> ikon ve renk (model serbest metin döndürebilir; anahtar kelimeyle eşleşir)
const CATEGORY_STYLES = [
  { keys: ['tarih', 'müze', 'saray', 'cami', 'kale', 'antik'], icon: Landmark, color: 'brown' },
  { keys: ['doğa', 'park', 'bahçe', 'koru', 'orman'], icon: Trees, color: 'green' },
  { keys: ['deniz', 'sahil', 'plaj', 'boğaz', 'manzara'], icon: Waves, color: 'teal' },
  { keys: ['dağ', 'vadi', 'yayla'], icon: Mountain, color: 'green' },
  { keys: ['kafe', 'kahve', 'tatlı'], icon: Coffee, color: 'brown' },
  { keys: ['gastronomi', 'yemek', 'lezzet', 'restoran', 'kahvaltı'], icon: UtensilsCrossed, color: 'orange' },
  { keys: ['sanat', 'kültür', 'galeri', 'tiyatro'], icon: Palette, color: 'purple' },
  { keys: ['alışveriş', 'çarşı', 'pazar'], icon: ShoppingBag, color: 'pink' },
  { keys: ['gece', 'bar', 'müzik'], icon: Moon, color: 'indigo' },
];

export const categoryStyle = (category = '') => {
  const c = category.toLocaleLowerCase('tr-TR');
  return CATEGORY_STYLES.find((s) => s.keys.some((k) => c.includes(k))) || { icon: Sparkles, color: 'blue' };
};

export const findProvince = (name) => {
  const key = (name || '').toLocaleLowerCase('tr-TR').trim();
  return PROVINCES.find((p) => p.name.toLocaleLowerCase('tr-TR') === key) || null;
};

export const BUDGETS = [
  { id: 'Ekonomik', title: 'Ekonomik', description: 'Ücretsiz aktiviteler, esnaf lokantaları' },
  { id: 'Dengeli', title: 'Dengeli', description: 'Popüler mekânlar, makul harcama' },
  { id: 'Konforlu', title: 'Konforlu', description: 'Şık restoranlar, özel deneyimler' },
];

export const TEMPOS = [
  { id: 'Rahat', title: 'Rahat', description: 'Günde 2–3 durak, bol mola' },
  { id: 'Dengeli', title: 'Dengeli', description: 'Günde 3–4 durak' },
  { id: 'Yoğun', title: 'Yoğun', description: 'Günde 5+ durak, en verimli kullanım' },
];

export const COMPANIONS = ['Yalnız', 'Sevgilimle', 'Arkadaşlarla', 'Ailemle'];

export const TRANSIT_MODES = ['Toplu taşıma', 'Yürüyüş', 'Araç / taksi'];

export const INTERESTS = ['Tarih', 'Doğa', 'Gastronomi', 'Sanat ve kültür', 'Alışveriş', 'Gece hayatı'];

export const FOOD_CATEGORIES = ['Geleneksel Türk', 'Sokak lezzetleri', 'Deniz ürünleri', 'Kafe ve tatlı', 'Lüks restoran', 'Vejetaryen / vegan'];

export const QUICK_PROMPTS = [
  'Daha ekonomik yap',
  'Temposu daha rahat olsun',
  'Daha çok doğa ekle',
  'Yerel tatlıcıları ekle',
];
