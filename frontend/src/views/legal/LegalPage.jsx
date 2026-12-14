import { useEffect } from 'react';
import { ArrowLeft, Info, Mail } from 'lucide-react';
import { Button, Card, SegmentedControl } from '../../ui/ui';
import { LEGAL_DRAFT, LEGAL_PAGES } from './legalContent';

// İletişim: proje kökündeki .env içinde VITE_CONTACT_EMAIL tanımlanırsa sayfanın altında görünür
const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();

/** Yasal sayfalar: #gizlilik, #kvkk, #kosullar */
export const LegalPage = ({ page, onBack }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
    const previous = document.title;
    document.title = `${page.title} · Mekanly`;
    return () => {
      document.title = previous;
    };
  }, [page]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <Button variant="plain" size="sm" icon={ArrowLeft} onClick={onBack} className="-ml-3">
        Geri dönün
      </Button>

      <div className="mt-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <SegmentedControl
          size="sm"
          label="Yasal sayfalar"
          value={page.hash}
          onChange={(hash) => {
            window.location.hash = hash;
          }}
          options={LEGAL_PAGES.map((p) => ({ value: p.hash, label: p.short }))}
        />
      </div>

      <Card as="article" className="mt-4 p-6 sm:p-8" aria-labelledby="legal-title">
        <h1 id="legal-title" className="title-large text-label">
          {page.title}
        </h1>
        <p className="mt-1 text-[13px] text-label-3">Son güncelleme: {page.updated}</p>

        {LEGAL_DRAFT && (
          <p className="mt-5 flex gap-2 rounded-xl bg-control px-4 py-3 text-[14px] leading-relaxed text-label-2">
            <Info size={17} className="mt-0.5 shrink-0 text-tint" aria-hidden="true" />
            Bu metin taslaktır. Hukuki incelemeden geçmiş son hâli yakında burada yayınlanacak.
          </p>
        )}

        <p className="mt-5 text-[16px] leading-relaxed text-label">{page.intro}</p>

        {page.sections.map((s) => (
          <section key={s.heading} className="mt-7">
            <h2 className="headline text-label">{s.heading}</h2>
            {s.paragraphs?.map((t) => (
              <p key={t} className="mt-2 text-[15px] leading-relaxed text-label-2">
                {t}
              </p>
            ))}
            {s.items && (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-label-2 marker:text-label-3">
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {CONTACT_EMAIL && (
          <p className="mt-8 flex flex-wrap items-center gap-2 border-t border-separator pt-5 text-[15px] text-label-2">
            <Mail size={16} aria-hidden="true" /> Sorularınız için:
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-tint hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
      </Card>
    </div>
  );
};

export default LegalPage;
