import { CalendarDays, FileText, MessageSquareWarning, QrCode, TrendingDown, TrendingUp } from 'lucide-react';
import { Button, Card, CardHeader } from '../../ui/ui';
import { cx } from '../../ui/cx';
import { weekRange } from './weekly';


const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Değişim etiketi: "iyi" yön yeşil, "kötü" yön kırmızı; renk tek başına anlam taşımaz (ok + metin)
const Delta = ({ value, goodWhenUp = true, format = (v) => v }) => {
  if (value == null || value === 0) return <span className="text-[12px] text-label-3">geçen haftayla aynı</span>;
  const up = value > 0;
  const good = up === goodWhenUp;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={cx('inline-flex items-center gap-1 text-[12px] font-medium', good ? 'text-positive' : 'text-negative')}>
      <Icon size={13} aria-hidden="true" />
      geçen haftaya göre {up ? '+' : '−'}
      {format(Math.abs(value))}
    </span>
  );
};

const Metric = ({ label, value, children }) => (
  <div className="min-w-0">
    <p className="text-[13px] text-label-2">{label}</p>
    <p className="mt-0.5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-label tnum">{value}</p>
    <div className="mt-0.5">{children}</div>
  </div>
);

export const WeeklySummary = ({ weekly, onNavigate, onReport }) => {
  const { week, prev } = weekly;
  const share = week.count ? Math.round((week.positive / week.count) * 100) : null;

  let insight;
  if (!weekly.hasDates) {
    insight = 'Yorumlarınızda tarih bilgisi olmadığı için haftalık karşılaştırma yapılamıyor. QR kodla gelen yorumlar tarihleriyle kaydedilir.';
  } else if (!week.count) {
    insight = 'Bu hafta yeni yorum gelmedi. Masalardaki QR kodu müşterilerinize hatırlatmak iyi bir başlangıç olabilir.';
  } else if (week.negative) {
    insight = `Bu hafta ${week.negative} olumsuz yorum geldi${weekly.complaint ? `; en sık şikâyet: “${weekly.complaint}”` : ''}. Yanıtlanmayan şikâyetler puanınızı düşürebilir.`;
  } else {
    insight = 'Bu hafta hiç olumsuz yorum gelmedi. Böyle devam edin!';
  }

  return (
    <Card className="rise">
      <CardHeader
        icon={CalendarDays}
        color="indigo"
        title="Bu hafta"
        subtitle={weekly.hasDates ? weekRange(weekly) : 'Haftalık özet'}
        accessory={
          <Button variant="secondary" size="sm" icon={FileText} onClick={onReport} title="Raporu PDF olarak kaydedin">
            Raporu yazdır / PDF kaydet
          </Button>
        }
      />
      {weekly.hasDates && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-5 pb-2 sm:grid-cols-4">
          <Metric label="Yeni yorum" value={week.count}>
            <Delta value={week.count - prev.count} />
          </Metric>
          <Metric label="Ortalama puan" value={week.avgRating != null ? rf.format(week.avgRating) : '—'}>
            {week.avgRating != null && prev.avgRating != null ? (
              <Delta value={Math.round((week.avgRating - prev.avgRating) * 10) / 10} format={(v) => rf.format(v)} />
            ) : (
              <span className="text-[12px] text-label-3">karşılaştırma yok</span>
            )}
          </Metric>
          <Metric label="Olumsuz yorum" value={week.negative}>
            <Delta value={week.negative - prev.negative} goodWhenUp={false} />
          </Metric>
          <Metric label="Olumlu yorum oranı" value={share != null ? `%${share}` : '—'}>
            <span className="text-[12px] text-label-3">bu haftanın yorumları</span>
          </Metric>
        </div>
      )}
      <div className="m-5 mt-4 flex flex-col gap-3 rounded-[14px] bg-surface-2 p-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-[14px] leading-relaxed text-label">{insight}</p>
        {weekly.hasDates && week.negative > 0 && (
          <Button variant="primary" size="sm" icon={MessageSquareWarning} onClick={() => onNavigate('reviews', 'negative')}>
            Olumsuz yorumları görün
          </Button>
        )}
        {(!weekly.hasDates || !week.count) && (
          <Button variant="secondary" size="sm" icon={QrCode} onClick={() => onNavigate('feedback')}>
            QR kodunuzu açın
          </Button>
        )}
      </div>
    </Card>
  );
};
