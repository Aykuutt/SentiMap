"""
Sözlük tabanlı Türkçe/İngilizce duygu analizi.

Eski sürüm kelimeleri metin içinde alt-dize olarak arıyordu; bu yüzden
"taze" içindeki "az", "kadar" içindeki "dar" olumsuz sayılıyor ve
"iyi değil" gibi olumsuzluklar pozitif çıkıyordu. Bu modül:
  * metni kelimelere ayırır (Türkçe büyük/küçük harf kurallarıyla),
  * uzun kökleri ek almış halleriyle de eşleştirir (lezzetli -> lezzetliydi),
  * kısa kökleri (az, dar, geç, iyi...) yalnızca tam ya da bilinen eklerle eşleştirir,
  * "değil" / "not" gibi olumsuzlukları yakalayıp kutbu ters çevirir,
  * "tavsiye etmiyorum" gibi kalıpları önce ifade olarak ele alır.
"""
import re

POSITIVE_STEMS = {
    'harika', 'lezzetli', 'mükemmel', 'güzel', 'hızlı', 'taze', 'temiz', 'kaliteli',
    'beğendim', 'beğendik', 'sevdim', 'sevdik', 'iyi', 'tavsiye', 'bayıldım', 'efsane',
    'başarılı', 'nazik', 'leziz', 'muazzam', 'şahane', 'huzurlu', 'sessiz', 'samimi',
    'ilgili', 'uygun', 'ferah', 'doyurucu', 'memnun',
    'great', 'delicious', 'perfect', 'good', 'fast', 'fresh', 'clean', 'friendly', 'love',
    'loved', 'excellent', 'amazing', 'nice', 'best', 'awesome', 'tasty',
}

NEGATIVE_STEMS = {
    'kötü', 'yavaş', 'rezalet', 'çiğ', 'geç', 'ıslak', 'soğuk', 'soğumuş', 'kaba',
    'ilgisiz', 'pahalı', 'az', 'küçük', 'beğenmedim', 'beğenmedik', 'lezzetsiz', 'kirli',
    'berbat', 'fena', 'dar', 'bekledik', 'bekletildik', 'tatsız', 'bayat', 'gürültülü', 'saygısız',
    'özensiz', 'pis', 'yanık', 'yanmış', 'uygunsuz', 'memnuniyetsiz', 'ilgilenmedi',
    'bad', 'slow', 'terrible', 'raw', 'late', 'wet', 'cold', 'rude', 'expensive',
    'dirty', 'worst', 'horrible', 'disappointed', 'disappointing', 'poor', 'awful',
}

# Önce ifade olarak ele alınan çok kelimeli kalıplar (kelime -> kutup)
PHRASES = {
    'tavsiye etmiyorum': -1, 'tavsiye etmem': -1, 'tavsiye etmiyoruz': -1,
    'bir daha gelmem': -1, 'bir daha gelmeyiz': -1, 'hayal kırıklığı': -1,
    'geç kaldı': -1, 'geç geldi': -1, 'güler yüzlü': 1, 'tekrar geleceğiz': 1, 'tekrar gelirim': 1,
    'not recommend': -1, 'would not recommend': -1,
}

# Kısa köklerin (<=3 harf) alabileceği ekler; uzun kökler önek olarak eşleşir.
SHORT_SUFFIXES = ('', 'di', 'dı', 'ydi', 'ydı', 'dir', 'dır', 'ce', 'ca', 'cık', 'cik')

NEGATORS_AFTER = ('değil', 'degil')          # "iyi değil", "lezzetli değildi"
NEGATORS_BEFORE = {'not', 'never', 'no', "isn't", "wasn't", "aren't", "weren't", "don't", "didn't"}

_TOKEN_RE = re.compile(r"[a-zçğıöşüâîû']+")


def turkish_lower(text):
    return text.replace('I', 'ı').replace('İ', 'i').lower()


def tokenize(text):
    return _TOKEN_RE.findall(turkish_lower(text or ''))


def _single_stems(stems):
    return [s for s in stems if ' ' not in s]


_POS = _single_stems(POSITIVE_STEMS)
_NEG = _single_stems(NEGATIVE_STEMS)


def _matches(token, stem):
    if len(stem) <= 3:
        return any(token == stem + suf for suf in SHORT_SUFFIXES)
    return token.startswith(stem)


def match_stem(token):
    """Kelimenin eşleştiği sözlük kökü ve kutbu: ('lezzetli', 1), eşleşme yoksa (None, 0)."""
    # Olumsuz kökler önce: "lezzetsiz" pozitif "lezzet..." ile karışmasın
    for stem in _NEG:
        if _matches(token, stem):
            return stem, -1
    for stem in _POS:
        if _matches(token, stem):
            return stem, 1
    return None, 0


def word_polarity(token):
    """Tek bir kelimenin kutbu: 1 pozitif, -1 negatif, 0 nötr."""
    return match_stem(token)[1]


def sentiment_terms(text):
    """
    Metindeki duygu taşıyan ifadeleri döner: [(ifade, kutup), ...]
    Kalıplar ("tavsiye etmiyorum") önce yakalanır; olumsuzlanan kelimeler
    "iyi değil" biçiminde ve ters kutupla döner. Ek almış biçimler köke indirgenir.
    """
    if not text:
        return []
    lowered = turkish_lower(text)
    terms = []

    for phrase, polarity in sorted(PHRASES.items(), key=lambda p: -len(p[0])):
        pattern = r'(?<![a-zçğıöşü])' + re.escape(phrase) + r'(?![a-zçğıöşü])'
        count = len(re.findall(pattern, lowered))
        if count:
            terms.extend([(phrase, polarity)] * count)
            lowered = re.sub(pattern, ' ', lowered)

    tokens = tokenize(lowered)
    for i, tok in enumerate(tokens):
        stem, polarity = match_stem(tok)
        if not polarity:
            continue
        window_after = tokens[i + 1:i + 3]
        window_before = tokens[max(0, i - 2):i]
        if any(t.startswith(NEGATORS_AFTER) for t in window_after):
            terms.append((f'{stem} değil', -polarity))
        elif any(t in NEGATORS_BEFORE for t in window_before):
            terms.append((f'not {stem}', -polarity))
        else:
            terms.append((stem, polarity))
    return terms


def analyze_text(text):
    """
    0-100 arası skor ve 'positive' / 'neutral' / 'negative' etiketi döner.
    """
    terms = sentiment_terms(text)
    pos = sum(1 for _, p in terms if p > 0)
    neg = sum(1 for _, p in terms if p < 0)

    total = pos + neg
    if total == 0:
        return 50, 'neutral'

    score = int(round(pos / total * 100))
    if score > 60:
        label = 'positive'
    elif score < 40:
        label = 'negative'
    else:
        label = 'neutral'
    return score, label
