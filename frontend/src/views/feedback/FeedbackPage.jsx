import { useEffect, useState } from 'react';
import { Check, Lock, MessageSquareHeart, SearchX } from 'lucide-react';
import { api } from '../../services/api';
import { Button, Card, EmptyState, IconTile, Skeleton, TextField } from '../../ui/ui';
import { cx } from '../../ui/cx';

const LABELS = ['', 'Çok kötü', 'Kötü', 'İdare eder', 'İyi', 'Harika'];

const StarPicker = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Puanınız" className="flex justify-center gap-1.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        role="radio"
        aria-checked={value === n}
        aria-label={`${n} yıldız: ${LABELS[n]}`}
        onClick={() => onChange(n)}
        className="press rounded-full p-1"
      >
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
            fill={n <= value ? 'var(--ui-star)' : 'var(--ui-control-strong)'}
            style={{ transition: 'fill 150ms ease' }}
          />
        </svg>
      </button>
    ))}
  </div>
);

/** QR kodla açılan herkese açık geri bildirim formu: /geri-bildirim/<kod> */
export const FeedbackPage = ({ code }) => {
  const [page, setPage] = useState({ loading: true });
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState('form'); // form | sending | done
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .feedbackPageInfo(code)
      .then((info) => alive && setPage({ loading: false, info }))
      .catch(() => alive && setPage({ loading: false, missing: true }));
    return () => {
      alive = false;
    };
  }, [code]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return;
    setStatus('sending');
    setError('');
    try {
      await api.submitFeedback(code, { rating, text, author_name: name, website: trap });
      setStatus('done');
    } catch (err) {
      setError(api.errorMessage(err, 'Yorumunuz gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'));
      setStatus('form');
    }
  };

  return (
    <div className="ambient flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
      <Card className="rise w-full max-w-md p-6 sm:p-8">
        {page.loading ? (
          <div className="space-y-4">
            <Skeleton className="mx-auto h-14 w-14 rounded-[16px]" />
            <Skeleton className="mx-auto h-6 w-48" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : page.missing ? (
          <EmptyState icon={SearchX} color="gray" title="Bu geri bildirim bağlantısı geçersiz">
            QR kod eski olabilir. Lütfen işletmeden yeni bir kod isteyin.
          </EmptyState>
        ) : status === 'done' ? (
          <div className="py-6 text-center">
            <IconTile icon={Check} color="green" size={56} className="mx-auto" />
            <h1 className="title-2 mt-4 text-label">Teşekkürler!</h1>
            <p className="mx-auto mt-2 max-w-[32ch] text-[15px] leading-relaxed text-label-2">
              Yorumunuz {page.info.name} ekibine iletildi. Deneyiminizi iyileştirmek için kullanılacak.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            <div className="text-center">
              <IconTile icon={MessageSquareHeart} color={page.info.category === 'Kafe' ? 'brown' : 'orange'} size={56} className="mx-auto" />
              <p className="mt-4 text-[14px] text-label-2">{page.info.name}</p>
              <h1 className="title-2 mt-1 text-label">Deneyiminiz nasıldı?</h1>
            </div>

            <div>
              <StarPicker value={rating} onChange={setRating} />
              <p className={cx('mt-2 h-5 text-center text-[14px] font-medium', rating ? 'text-label' : 'text-label-3')} aria-live="polite">
                {rating ? LABELS[rating] : 'Bir puan seçin'}
              </p>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-label-2">
                {rating && rating <= 3 ? 'Neyi daha iyi yapabilirdik?' : 'Neler hoşunuza gitti?'} (isteğe bağlı)
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="Örn. Kahveler çok güzeldi ama servis biraz yavaştı."
                className="w-full resize-none rounded-xl border border-separator bg-surface-2 px-3.5 py-3 text-[15px] leading-relaxed text-label placeholder:text-label-3 focus:border-tint focus:outline-none"
              />
            </label>

            <TextField id="fb-name" label="Adınız (isteğe bağlı)" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="given-name" />

            {/* Botlar için görünmez alan */}
            <input type="text" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />

            {error && <p className="text-center text-[14px] text-negative">{error}</p>}

            <Button variant="primary" type="submit" className="h-12 w-full text-[16px]" disabled={!rating || status === 'sending'}>
              {status === 'sending' ? 'Gönderiliyor…' : 'Gönderin'}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-label-3">
              <Lock size={12} aria-hidden="true" /> Yorumunuz yalnızca işletmeyle paylaşılır, herkese açık yayınlanmaz.
            </p>
            <p className="-mt-4 text-center text-[12px] text-label-3">
              Bilgilerinizin nasıl işlendiği:{' '}
              <a href="/#kvkk" target="_blank" rel="noopener" className="text-tint underline-offset-2 hover:underline">
                KVKK aydınlatma metni
              </a>
            </p>
          </form>
        )}
      </Card>
    </div>
  );
};
