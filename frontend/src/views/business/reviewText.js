// "5 | Harika bir yer" -> { rating: 5, text: 'Harika bir yer' }; puan isteğe bağlı
export const parseReviewLines = (raw) =>
  raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const m = line.match(/^([1-5])\s*[|:]\s*(.+)$/);
      return {
        author_name: `Müşteri ${i + 1}`,
        rating: m ? Number(m[1]) : null,
        text: m ? m[2].trim() : line,
        relative_time_description: 'Elle eklendi',
      };
    });

export const reviewsToText = (reviews) =>
  reviews.map((r) => (r.rating != null ? `${r.rating} | ${r.text}` : r.text)).join('\n');
