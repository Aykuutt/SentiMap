import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../ui/ui';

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

const SAMPLE = [
  '5 | Kahveler çok taze, çalışanlar güler yüzlü. Kesinlikle tekrar geleceğiz.',
  '4 | Tatlılar lezzetliydi ama hafta sonu biraz bekledik.',
  '2 | Sipariş geç geldi, çay soğuktu. Garson ilgisizdi.',
  '5 | Mekân ferah ve temiz, fiyatlar uygun.',
  '3 | Fena değil ama porsiyonlar az.',
  '1 | Hiç iyi değil, tavsiye etmiyorum.',
].join('\n');

// Yalnızca açıkken render edilir (kapsayıcı koşullu çizer), bu yüzden durum her açılışta tazedir
export const AddReviewsSheet = ({ initialText = '', onClose, onSubmit }) => {
  const [text, setText] = useState(initialText);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const count = parseReviewLines(text).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="scrim absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-reviews-title"
        className="sheet card relative m-0 flex max-h-[90vh] w-full max-w-xl flex-col rounded-b-none sm:m-4 sm:rounded-[18px]"
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 id="add-reviews-title" className="title-2 text-label">Yorumları ekleyin</h2>
          <button
            type="button"
            onClick={onClose}
            className="press flex h-8 w-8 items-center justify-center rounded-full bg-control text-label-2 hover:text-label"
            aria-label="Kapat"
          >
            <X size={16} strokeWidth={2.25} />
          </button>
        </div>
        <p className="px-5 pt-1 text-[14px] leading-relaxed text-label-2">
          Her satıra bir müşteri yorumu yazın. İsterseniz başına yıldız puanı ekleyin, örneğin{' '}
          <code className="rounded bg-control px-1 py-0.5 text-[13px] text-label">5 | Harika bir yer</code>.
        </p>
        <form
          className="flex min-h-0 flex-1 flex-col px-5 pb-5 pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (count) onSubmit(text);
          }}
        >
          <label htmlFor="reviews-input" className="sr-only">Yorumlar</label>
          <textarea
            id="reviews-input"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder={'5 | Kahveler çok taze\n2 | Servis çok yavaştı'}
            className="min-h-[12rem] w-full flex-1 resize-y rounded-xl border border-separator bg-surface-2 px-3.5 py-3 text-[14px] leading-relaxed text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between text-[12px] text-label-3">
            <span className="tnum">{count} yorum</span>
            <button type="button" className="font-medium text-tint hover:underline" onClick={() => setText(SAMPLE)}>
              Örnek yorumlarla doldurun
            </button>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="quiet" onClick={onClose}>Vazgeçin</Button>
            <Button variant="primary" type="submit" disabled={!count}>
              Yorumları inceleyin
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
