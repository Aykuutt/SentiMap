const DAY = 86_400_000;
const WORD_NUMBERS = { bir: 1, iki: 2, 'üç': 3, 'dört': 4, 'beş': 5, 'altı': 6 };
const UNIT_DAYS = { 'gün': 1, hafta: 7, ay: 30, 'yıl': 365 };

/**
 * Yorumun tarihi (ms). Gerçek tarih (QR: created_at, Google: publish_time) varsa onu,
 * yoksa "3 gün önce", "dün", "2 hafta önce", "28.11.2026" gibi metinleri çözer.
 */
export const reviewDate = (review, now = Date.now()) => {
  if (review.date) {
    const d = Date.parse(review.date);
    if (!Number.isNaN(d)) return d;
  }
  const t = (review.time || '').toLocaleLowerCase('tr-TR').trim();
  if (!t) return null;
  if (t === 'bugün' || /(saat|dakika) önce$/.test(t)) return now;
  if (t === 'dün') return now - DAY;
  const rel = t.match(/^(\d+|bir|iki|üç|dört|beş|altı)\s+(gün|hafta|ay|yıl)\s+önce$/);
  if (rel) return now - (WORD_NUMBERS[rel[1]] ?? Number(rel[1])) * UNIT_DAYS[rel[2]] * DAY;
  const abs = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (abs) return new Date(Number(abs[3]), Number(abs[2]) - 1, Number(abs[1])).getTime();
  return null;
};

const stats = (list) => {
  const rated = list.filter((r) => r.rating != null);
  return {
    count: list.length,
    negative: list.filter((r) => r.sentiment_label === 'negative').length,
    positive: list.filter((r) => r.sentiment_label === 'positive').length,
    avgRating: rated.length ? rated.reduce((s, r) => s + r.rating, 0) / rated.length : null,
  };
};

/** Bu hafta / geçen hafta / son 30 gün özetleri ve haftanın en sık şikâyeti. */
export const computeWeekly = (analysis, now = Date.now()) => {
  const dated = (analysis?.analyzed_reviews || [])
    .map((r) => ({ ...r, ts: reviewDate(r, now) }))
    .filter((r) => r.ts != null);
  // Gün sınırları: [now - to, now - from)
  const between = (from, to) => dated.filter((r) => r.ts > now - to * DAY && r.ts <= now - from * DAY);
  const week = between(0, 7);

  const negativeText = week
    .filter((r) => r.sentiment_label === 'negative')
    .map((r) => (r.comment || '').toLocaleLowerCase('tr-TR'))
    .join(' ');
  const complaint = (analysis?.keywords || [])
    .filter((k) => k.type === 'negative')
    .find((k) => {
      const w = k.word.toLocaleLowerCase('tr-TR');
      return negativeText.includes(w.slice(0, Math.max(3, w.length - 2)));
    });

  return {
    hasDates: dated.length > 0,
    week: stats(week),
    prev: stats(between(7, 14)),
    month: stats(between(0, 30)),
    complaint: complaint?.word || null,
    from: now - 7 * DAY,
    now,
  };
};

const df = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
export const weekRange = (w) => `${df.format(w.from)} – ${df.format(w.now)}`;
