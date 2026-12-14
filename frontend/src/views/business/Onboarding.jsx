import { useState } from 'react';
import {
  CalendarDays, ChartNoAxesColumn, ClipboardPaste, FileText, MapPin, MessageSquareReply, QrCode, Star, Store, Trophy,
} from 'lucide-react';
import { Badge, Button, IconTile, OptionCard, Sheet } from '../../ui/ui';
import { cx } from '../../ui/cx';

const rf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const STEP_TITLES = ['Hoş geldiniz', 'Yorumlarınızı nereden alalım?', 'Hazırsınız'];

const NEXT = [
  { icon: CalendarDays, color: 'indigo', title: 'Haftalık özet', text: 'Genel bakış bölümünün en üstünde, her hafta neyin değiştiğini gösterir.' },
  { icon: MessageSquareReply, color: 'green', title: 'Yanıt asistanı', text: 'Yorumlar bölümünde her yorumun yanında “Yanıt önerin” düğmesi var.' },
  { icon: Trophy, color: 'yellow', title: 'Rakipler', text: 'Bölgenizdeki benzer işletmelerle sıralamanız.' },
  { icon: FileText, color: 'purple', title: 'PDF rapor', text: 'Analizinizi tek tıkla PDF olarak kaydedip paylaşın.' },
];

/**
 * İlk giriş sihirbazı: işletmeyi onaylat → yorum kaynağını seçtir → sonraki adımları göster.
 * onFinish('paste' | 'qr') seçilen işi başlatır; onSkip sihirbazı kapatır.
 */
export const Onboarding = ({ business, onFinish, onSkip }) => {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState('paste');
  const isGoogle = business.source === 'google';

  const footer = (
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex gap-1.5" role="img" aria-label={`Adım ${step + 1} / 3`}>
        {STEP_TITLES.map((t, i) => (
          <span key={t} className={cx('h-1.5 rounded-full transition-all duration-300', i === step ? 'w-5 bg-[var(--ui-tint)]' : 'w-1.5 bg-control-strong')} />
        ))}
      </div>
      <div className="flex gap-2">
        {step === 0 ? (
          <Button variant="quiet" onClick={onSkip}>Atlayın</Button>
        ) : (
          <Button variant="quiet" onClick={() => setStep((s) => s - 1)}>Geri dönün</Button>
        )}
        {step < 2 ? (
          <Button variant="primary" onClick={() => setStep((s) => s + 1)}>Devam edin</Button>
        ) : (
          <Button variant="primary" icon={choice === 'qr' ? QrCode : ClipboardPaste} onClick={() => onFinish(choice)}>
            {choice === 'qr' ? 'QR kodumu oluşturun' : 'Yorumları ekleyin'}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <Sheet title={STEP_TITLES[step]} onClose={onSkip} footer={footer} labelledBy="onboarding-title">
      {step === 0 && (
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[16px] bg-surface-2 p-4">
            <IconTile icon={Store} color={business.category === 'Kafe' ? 'brown' : 'orange'} size={48} />
            <div className="min-w-0">
              <p className="truncate text-[17px] font-semibold text-label">{business.name}</p>
              <p className="text-[13px] text-label-2">{business.category}</p>
              {business.address && (
                <p className="mt-0.5 flex items-center gap-1 text-[13px] text-label-2">
                  <MapPin size={13} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{business.address}</span>
                </p>
              )}
              {business.rating != null && (
                <p className="mt-0.5 flex items-center gap-1 text-[13px] text-label">
                  <Star size={13} aria-hidden="true" className="text-[var(--ui-star)]" />
                  {rf.format(business.rating)} Google puanı
                </p>
              )}
            </div>
          </div>
          <p className="text-[15px] leading-relaxed text-label-2">
            {isGoogle
              ? 'İşletme bilgileriniz Google’dan geldi. Paneli birkaç adımda kuralım.'
              : 'İşletmenizi elle eklediniz. Google bağlantısı olmadan da tüm analizleri kullanabilirsiniz.'}
          </p>
          <ul className="space-y-3">
            {[
              [ChartNoAxesColumn, 'indigo', 'Yorumlarınızdan memnuniyet puanınızı ve konu puanlarınızı çıkaracağız.'],
              [MessageSquareReply, 'green', 'Her yoruma yanıt taslağı hazırlayacağız.'],
              [QrCode, 'teal', 'Masalarınız için QR geri bildirim kodu oluşturacağız.'],
            ].map(([Icon, color, text]) => (
              <li key={text} className="flex items-center gap-3 text-[14px] text-label">
                <IconTile icon={Icon} color={color} size={28} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 1 && (
        <div role="radiogroup" aria-label="Yorum kaynağı" className="space-y-2.5">
          <p className="mb-3 text-[14px] leading-relaxed text-label-2">İlk analiz için yorum gerekiyor. Diğer yolu sonradan da ekleyebilirsiniz.</p>
          <OptionCard
            selected={choice === 'paste'}
            onClick={() => setChoice('paste')}
            icon={ClipboardPaste}
            title="Mevcut yorumları yapıştırın"
            description="Google Haritalar, Yemeksepeti ya da başka bir yerden kopyaladığınız yorumları ekleyin."
          />
          <OptionCard
            selected={choice === 'qr'}
            onClick={() => setChoice('qr')}
            icon={QrCode}
            title="QR kodla toplayın"
            description="Masalara koyacağınız kodla müşterileriniz uygulama indirmeden doğrudan size yorum bırakır."
          />
          <div className="flex w-full items-start gap-3 rounded-[14px] border border-dashed border-separator p-3.5 opacity-70" aria-disabled="true">
            <Store size={18} className="mt-0.5 shrink-0 text-label-2" aria-hidden="true" />
            <span>
              <span className="flex items-center gap-2 text-[15px] font-medium text-label">
                Google hesabı bağlantısı <Badge tone="tint">Yakında</Badge>
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-label-2">Tüm Google yorumlarınız kendiliğinden gelecek.</span>
            </span>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-[15px] leading-relaxed text-label-2">
            {choice === 'qr'
              ? 'QR kodunuzu oluşturalım. Yazdırıp masalarınıza koyduğunuzda yorumlar burada görünmeye başlar.'
              : 'Yorumlarınızı yapıştırdığınızda ilk analiziniz hemen hazırlanır.'}{' '}
            Panelde sizi bunlar bekliyor:
          </p>
          <ul className="space-y-3">
            {NEXT.map((n) => (
              <li key={n.title} className="flex items-start gap-3">
                <IconTile icon={n.icon} color={n.color} size={30} />
                <span>
                  <span className="block text-[14px] font-semibold text-label">{n.title}</span>
                  <span className="block text-[13px] leading-snug text-label-2">{n.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
};
