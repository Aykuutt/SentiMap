"""
Sözlük tabanlı Türkçe/İngilizce duygu analizi.

Eski sürüm kelimeleri metin içinde alt-dize olarak arıyordu; bu yüzden
"taze" içindeki "az", "kadar" içindeki "dar" olumsuz sayılıyor ve
"iyi değil" gibi olumsuzluklar pozitif çıkıyordu. Bu modül:
  * metni kelimelere ayırır (Türkçe büyük/küçük harf kurallarıyla),
  * uzun kökleri ek almış halleriyle de eşleştirir (lezzetli -> lezzetliydi),
  * kısa kökleri (az, dar, geç, iyi...) yalnızca tam ya da bilinen eklerle eşleştirir,
  * "değil" / "not" gibi olumsuzlukları yakalayıp kutbu ters çevirir,
  * "tavsiye etmiyorum" gibi kalıpları önce ifade olarak ele alır,
  * açıkça olumlu/olumsuz emojilerin duygu kutbunu da skora yansıtır.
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

# Açıkça olumlu / olumsuz duygu taşıyan emojiler (varyasyon seçici \ufe0f olmadan baz kod noktaları)
POSITIVE_EMOJIS = {
    '😍', '🥰', '🤩', '😋', '🤤', '😊', '😁', '😃', '😄', '🥳', '😘', '\u263a',
    '🔥', '\u2764', '💖', '💕', '💗', '🧡', '💛', '💚', '💙', '💜',
    '👍', '👏', '🙌', '👌', '💯', '⭐', '🌟', '✨', '🎉', '🏆',
}

NEGATIVE_EMOJIS = {
    '😡', '😠', '🤬', '😤', '👎', '🤮', '🤢', '💩', '😞', '😔', '😢', '😭',
    '😩', '😫', '😒', '🙄', '\u2639', '🙁', '😣', '😖', '💔',
}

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


def emoji_polarities(text):
    """Metindeki duygu taşıyan emojilerin kutup listesini döner: [1, -1, ...]."""
    if not text:
        return []
    polarities = []
    for ch in text:
        if ch in POSITIVE_EMOJIS:
            polarities.append(1)
        elif ch in NEGATIVE_EMOJIS:
            polarities.append(-1)
    return polarities


def analyze_text(text):
    """
    0-100 arası skor ve 'positive' / 'neutral' / 'negative' etiketi döner.
    """
    terms = sentiment_terms(text)
    emojis = emoji_polarities(text)
    pos = sum(1 for _, p in terms if p > 0) + sum(1 for p in emojis if p > 0)
    neg = sum(1 for _, p in terms if p < 0) + sum(1 for p in emojis if p < 0)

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


# ---------------------------------------------------------------------------
# Konu bazlı analiz: Lezzet, Servis, Fiyat, Temizlik, Ortam
# Yorum cümle parçalarına ayrılır ("ama", "fakat", noktalama); her parçada geçen konu
# kelimeleri o parçanın duygusuyla eşleştirilir.
#   "Kahve lezzetliydi ama garson kabaydı" -> Lezzet olumlu, Servis olumsuz
# ---------------------------------------------------------------------------
ASPECTS = {
    'lezzet': ('Lezzet', [
        'lezzet', 'tat', 'yemek', 'kahve', 'çay', 'tatlı', 'pasta', 'kahvaltı', 'menü', 'taze', 'bayat',
        'çiğ', 'yanık', 'yanmış', 'leziz', 'soğuk', 'soğumuş', 'sıcak', 'pizza', 'burger', 'latte',
        'cheesecake', 'food', 'delicious', 'tasty', 'fresh',
    ]),
    'servis': ('Servis', [
        'servis', 'garson', 'personel', 'çalışan', 'barista', 'kasiyer', 'kaba', 'ilgisiz', 'ilgili',
        'ilgilen', 'nazik', 'güler', 'samimi', 'bekle', 'bekletil', 'geç', 'hızlı', 'yavaş', 'sipariş',
        'saygısız', 'service', 'staff', 'waiter', 'rude', 'friendly', 'slow',
    ]),
    'fiyat': ('Fiyat', [
        'fiyat', 'pahalı', 'ucuz', 'uygun', 'uygunsuz', 'hesap', 'porsiyon', 'az', 'doyurucu',
        'price', 'expensive', 'cheap',
    ]),
    'temizlik': ('Temizlik', [
        'temiz', 'kirli', 'hijyen', 'pis', 'tuvalet', 'masa', 'özensiz', 'clean', 'dirty',
    ]),
    'ortam': ('Ortam', [
        'ortam', 'mekan', 'atmosfer', 'ferah', 'dar', 'gürültü', 'sessiz', 'huzur', 'müzik', 'manzara',
        'dekor', 'ambiyans', 'kalabalık', 'wifi', 'priz', 'cozy', 'noisy',
    ]),
}

_CLAUSE_SPLIT = re.compile(r"[.!?;,\n]+|\s(?:ama|fakat|ancak|lakin|but)\s")


def _clauses(text):
    return [c.strip() for c in _CLAUSE_SPLIT.split(turkish_lower(text or '')) if c and c.strip()]


def aspects_in(clause):
    """Bir cümle parçasında geçen konular (anahtar listesi)."""
    tokens = tokenize(clause)
    found = []
    for key, (_, stems) in ASPECTS.items():
        if any(_matches(tok, stem) for tok in tokens for stem in stems):
            found.append(key)
    return found


def aspect_scores(texts):
    """
    Konu başına olumlu / olumsuz bahsedilme sayısı ve 0-10 arası puan.
    Dönen liste yalnızca en az bir kez bahsedilen konuları içerir, en çok bahsedilen önce.
    """
    stats = {key: {'positive': 0, 'negative': 0, 'mentions': 0} for key in ASPECTS}
    for text in texts:
        for clause in _clauses(text):
            keys = aspects_in(clause)
            if not keys:
                continue
            polarity = sum(p for _, p in sentiment_terms(clause)) + sum(emoji_polarities(clause))
            for key in keys:
                stats[key]['mentions'] += 1
                if polarity > 0:
                    stats[key]['positive'] += 1
                elif polarity < 0:
                    stats[key]['negative'] += 1

    result = []
    for key, s in stats.items():
        if not s['mentions']:
            continue
        rated = s['positive'] + s['negative']
        result.append({
            'key': key,
            'label': ASPECTS[key][0],
            'mentions': s['mentions'],
            'positive': s['positive'],
            'negative': s['negative'],
            'score': round(s['positive'] / rated * 10, 1) if rated else None,
        })
    result.sort(key=lambda a: -a['mentions'])
    return result
