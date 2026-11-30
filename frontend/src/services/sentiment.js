// Backend'deki app/services/sentiment.py ile aynı mantık (backend kapalıyken yedek olarak kullanılır).

const POSITIVE_STEMS = [
  'harika', 'lezzetli', 'mükemmel', 'güzel', 'hızlı', 'taze', 'temiz', 'kaliteli',
  'beğendim', 'beğendik', 'sevdim', 'sevdik', 'iyi', 'tavsiye', 'bayıldım', 'efsane',
  'başarılı', 'nazik', 'leziz', 'muazzam', 'şahane', 'huzurlu', 'sessiz', 'samimi',
  'ilgili', 'uygun', 'ferah', 'doyurucu', 'memnun',
  'great', 'delicious', 'perfect', 'good', 'fast', 'fresh', 'clean', 'friendly', 'love',
  'loved', 'excellent', 'amazing', 'nice', 'best', 'awesome', 'tasty',
];

const NEGATIVE_STEMS = [
  'kötü', 'yavaş', 'rezalet', 'çiğ', 'geç', 'ıslak', 'soğuk', 'soğumuş', 'kaba',
  'ilgisiz', 'pahalı', 'az', 'küçük', 'beğenmedim', 'beğenmedik', 'lezzetsiz', 'kirli',
  'berbat', 'fena', 'dar', 'bekledik', 'bekletildik', 'tatsız', 'bayat', 'gürültülü', 'saygısız',
  'özensiz', 'pis', 'yanık', 'yanmış', 'uygunsuz', 'memnuniyetsiz', 'ilgilenmedi',
  'bad', 'slow', 'terrible', 'raw', 'late', 'wet', 'cold', 'rude', 'expensive',
  'dirty', 'worst', 'horrible', 'disappointed', 'disappointing', 'poor', 'awful',
];

const PHRASES = {
  'tavsiye etmiyorum': -1, 'tavsiye etmem': -1, 'tavsiye etmiyoruz': -1,
  'bir daha gelmem': -1, 'bir daha gelmeyiz': -1, 'hayal kırıklığı': -1,
  'geç kaldı': -1, 'geç geldi': -1, 'güler yüzlü': 1, 'tekrar geleceğiz': 1,
  'tekrar gelirim': 1, 'not recommend': -1, 'would not recommend': -1,
};

const SHORT_SUFFIXES = ['', 'di', 'dı', 'ydi', 'ydı', 'dir', 'dır', 'ce', 'ca', 'cık', 'cik'];
const NEGATORS_AFTER = ['değil', 'degil'];
const NEGATORS_BEFORE = new Set(['not', 'never', 'no', "isn't", "wasn't", "aren't", "weren't", "don't", "didn't"]);

export const turkishLower = (text) => (text || '').replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
export const tokenize = (text) => turkishLower(text).match(/[a-zçğıöşüâîû']+/g) || [];

const matches = (token, stem) =>
  stem.length <= 3 ? SHORT_SUFFIXES.some((s) => token === stem + s) : token.startsWith(stem);

export const wordPolarity = (token) => {
  if (NEGATIVE_STEMS.some((s) => matches(token, s))) return -1;
  if (POSITIVE_STEMS.some((s) => matches(token, s))) return 1;
  return 0;
};

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const analyzeText = (text) => {
  if (!text || !text.trim()) return { score: 50, label: 'neutral' };
  let lowered = turkishLower(text);
  let pos = 0;
  let neg = 0;

  Object.entries(PHRASES)
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([phrase, polarity]) => {
      const re = new RegExp(`(?<![a-zçğıöşü])${escapeRe(phrase)}(?![a-zçğıöşü])`, 'g');
      const count = (lowered.match(re) || []).length;
      if (count) {
        if (polarity > 0) pos += count; else neg += count;
        lowered = lowered.replace(re, ' ');
      }
    });

  const tokens = tokenize(lowered);
  tokens.forEach((tok, i) => {
    let polarity = wordPolarity(tok);
    if (!polarity) return;
    const after = tokens.slice(i + 1, i + 3);
    const before = tokens.slice(Math.max(0, i - 2), i);
    if (after.some((t) => NEGATORS_AFTER.some((n) => t.startsWith(n))) || before.some((t) => NEGATORS_BEFORE.has(t))) {
      polarity = -polarity;
    }
    if (polarity > 0) pos++; else neg++;
  });

  if (pos + neg === 0) return { score: 50, label: 'neutral' };
  const score = Math.round((pos / (pos + neg)) * 100);
  return { score, label: score > 60 ? 'positive' : score < 40 ? 'negative' : 'neutral' };
};
