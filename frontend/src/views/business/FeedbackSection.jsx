import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Inbox, QrCode, RotateCw } from 'lucide-react';
import { Button, Card, CardHeader, EmptyState, Skeleton, Stars } from '../../ui/ui';

const nf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const feedbackUrl = (code) => `${window.location.origin}/geri-bildirim/${code}`;

/**
 * QR geri bildirim bölümü: işletmenin QR kodu, bağlantısı ve gelen yorumlar.
 * page: { code, owner_token } | null
 */
export const FeedbackSection = ({ page, entries, status, error, businessName, onCreate, onRefresh }) => {
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(false);
  const url = page ? feedbackUrl(page.code) : '';

  useEffect(() => {
    if (!url) return;
    let alive = true;
    QRCode.toDataURL(url, { width: 640, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d1d1f', light: '#ffffff' } })
      .then((data) => alive && setQr(data));
    return () => {
      alive = false;
    };
  }, [url]);

  if (!page) {
    return (
      <Card>
        <EmptyState
          icon={QrCode}
          color="teal"
          title="Masalardan geri bildirim toplayın"
          action={
            <Button variant="primary" icon={QrCode} onClick={onCreate} disabled={status === 'creating'}>
              {status === 'creating' ? 'Oluşturuluyor…' : 'QR kodumu oluşturun'}
            </Button>
          }
        >
          Müşterileriniz QR kodu okutup 10 saniyede puan ve yorum bırakır. Yorumlar sınırsız sayıda, doğrudan size gelir;
          olumsuz deneyimleri herkese açılmadan önce öğrenirsiniz.
        </EmptyState>
        {error && <p className="px-5 pb-5 text-center text-[14px] text-negative">{error}</p>}
      </Card>
    );
  }

  const rated = entries.filter((e) => e.rating != null);
  const average = rated.length ? rated.reduce((s, e) => s + e.rating, 0) / rated.length : null;
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card className="rise p-5">
          <div className="mx-auto w-full max-w-[16rem] rounded-[18px] bg-white p-3 shadow-[0_2px_14px_rgba(0,0,0,0.08)]">
            {qr ? (
              <img src={qr} alt={`${businessName} geri bildirim QR kodu`} className="aspect-square w-full" />
            ) : (
              <Skeleton className="aspect-square w-full" />
            )}
            <p className="mt-2 text-center text-[13px] font-semibold text-[#1d1d1f]">{businessName}</p>
            <p className="text-center text-[11px] text-[#6e6e73]">Deneyiminizi puanlayın</p>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <a
              href={qr || undefined}
              download={`${businessName}-qr.png`}
              className="press inline-flex h-8 items-center gap-1.5 rounded-full bg-tint px-3 text-[13px] font-medium text-on-tint"
            >
              <Download size={15} aria-hidden="true" /> QR görselini indirin
            </a>
            <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={copy}>{copied ? 'Kopyalandı' : 'Bağlantıyı kopyalayın'}</Button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="press inline-flex h-8 items-center gap-1.5 rounded-full bg-control px-3 text-[13px] font-medium text-tint hover:bg-control-strong"
            >
              <ExternalLink size={15} aria-hidden="true" /> Formu açın
            </a>
          </div>
          <p className="mt-4 text-center text-[12px] leading-relaxed text-label-3">
            Masalara, menüye veya fişe ekleyin.
            {isLocal && ' Bu QR kod şu an yalnızca bu bilgisayarda çalışır; site yayına girince kendiliğinden güncellenir.'}
          </p>
        </Card>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="rise px-5 py-4">
              <p className="text-[13px] text-label-2">Gelen QR geri bildirimi</p>
              <p className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-label">{entries.length}</p>
            </Card>
            <Card className="rise px-5 py-4">
              <p className="text-[13px] text-label-2">Ortalama puan</p>
              <p className="mt-1 flex items-center gap-2 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-label">
                {average != null ? nf.format(average) : '—'}
                {average != null && <Stars value={average} size={13} />}
              </p>
            </Card>
          </div>

          <Card>
            <CardHeader
              icon={Inbox}
              color="teal"
              title="Son QR geri bildirimleri"
              subtitle="Özete ve yapılacaklara kendiliğinden eklenir"
              accessory={<Button variant="plain" size="sm" icon={RotateCw} onClick={onRefresh} disabled={status === 'loading'}>Yenileyin</Button>}
            />
            {status === 'loading' && !entries.length ? (
              <div className="space-y-3 px-5 pb-5">{[0, 1].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : entries.length ? (
              <ul className="max-h-[26rem] overflow-y-auto">
                {entries.map((e) => (
                  <li key={e.id} className="border-t border-separator px-5 py-3.5">
                    <div className="flex items-center gap-2 text-[13px]">
                      <span className="font-medium text-label">{e.author_name}</span>
                      <Stars value={e.rating} size={11} />
                      <span className="ml-auto text-label-3">{e.relative_time_description}</span>
                    </div>
                    {e.text && <p className="mt-1 text-[14px] leading-relaxed text-label-2">{e.text}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 pb-5 text-[14px] text-label-2">Henüz QR geri bildirimi yok. “Formu açın” düğmesiyle kendiniz deneyebilirsiniz.</p>
            )}
            {error && <p className="px-5 pb-4 text-[13px] text-negative">{error}</p>}
          </Card>
        </div>
      </div>
    </div>
  );
};
